import { act, fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Platform } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { renderVaho } from "~/test/render";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

import { BarberGlyph, BorderBeam, Enter, Grain, HairBurst, Halo, LogoMotion, MovingBorderBeam, useHeaderGlowColor, Vapor, Vignette } from ".";
import { perimeterOf } from "./BeamRing";
import { createStrands, FALL_MS, strandAt } from "./hairFall";

jest.mock("react-native-reanimated", () => {
  const actual = jest.requireActual("react-native-reanimated");
  return new Proxy(actual, { get: (target, key) => (key === "useReducedMotion" ? mockReduced : target[key]) });
});
jest.mock("~/vaho/haptics/haptics", () => ({ haptic: jest.fn() }));

const mockReduced = jest.fn(() => false);

const HIDDEN = { includeHiddenElements: true };
const LAYOUT = { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 80 } } };
const reduceMotion = (on: boolean) => mockReduced.mockReturnValue(on);

beforeEach(() => {
  jest.clearAllMocks();
  reduceMotion(false);
});
afterEach(() => jest.restoreAllMocks());

/** La capa interior, la que mide. */
const measured = (id: string) => screen.getByTestId(id, HIDDEN).children[0] as never;

describe("los fondos", () => {
  const all = (
    <>
      <Halo placement="header" />
      <Vignette />
      <Grain />
      <Vapor veil="soft" fade="bottom" />
    </>
  );
  const ids = ["halo", "vignette", "grain", "vapor"];

  test("no reciben toques y el lector los salta", async () => {
    await renderVaho(
      <>
        {all}
        <BarberGlyph kind="comb" />
      </>,
    );
    for (const id of [...ids, "barber-glyph"]) {
      expect(screen.queryByTestId(id)).toBeNull();
      expect(screen.getByTestId(id, HIDDEN).props.pointerEvents).toBe("none");
    }
  });

  test("se apagan si el teléfono pide más contraste", async () => {
    const setting = Platform.OS === "ios" ? "isDarkerSystemColorsEnabled" : "isHighTextContrastEnabled";
    jest.spyOn(AccessibilityInfo, setting).mockResolvedValue(true);
    await renderVaho(all);
    await act(async () => undefined);
    for (const id of ids) expect(screen.queryByTestId(id, HIDDEN)).toBeNull();
  });
});

describe("el tono de la cabecera", () => {
  const setting = Platform.OS === "ios" ? "isDarkerSystemColorsEnabled" : "isHighTextContrastEnabled";
  function Probe() {
    const { theme } = useVahoTheme();
    return <Text>{useHeaderGlowColor() === theme.colors.background ? "liso" : "con luz"}</Text>;
  }

  test("sigue al degradado, para que no se vea un corte bajo el título", async () => {
    jest.spyOn(AccessibilityInfo, setting).mockResolvedValue(false);
    await renderVaho(<Probe />);
    await act(async () => undefined);
    expect(screen.getByText("con luz")).toBeTruthy();
  });

  test("vuelve al fondo liso cuando el degradado se apaga", async () => {
    jest.spyOn(AccessibilityInfo, setting).mockResolvedValue(true);
    await renderVaho(<Probe />);
    await act(async () => undefined);
    expect(screen.getByText("liso")).toBeTruthy();
  });
});

test("lo que entra ya está para el lector desde el primer cuadro", async () => {
  await renderVaho(
    <Enter delay={80}>
      <Text>Hola de nuevo</Text>
    </Enter>,
  );
  expect(screen.getByText("Hola de nuevo")).toBeTruthy();
});

describe("el logo que late", () => {
  test("dice qué se espera y lo anuncia una vez", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const view = await renderVaho(<LogoMotion label="Entrando" />);
    await view.rerender(<LogoMotion label="Entrando" />);
    expect(screen.getByRole("progressbar", { name: "Entrando" })).toBeTruthy();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  test("con «Reducir movimiento» sale el indicador del sistema", async () => {
    reduceMotion(true);
    await renderVaho(<LogoMotion label="Entrando" />);
    expect(screen.getAllByLabelText("Entrando").length).toBe(2);
  });
});

describe("los haces", () => {
  const dashes = () => JSON.stringify(screen.toJSON()).match(/strokeDasharray/g)?.length ?? 0;

  test("el de IA solo corre mientras piensa", async () => {
    const view = await renderVaho(<MovingBorderBeam radius={22} />);
    await fireEvent(measured("moving-border-beam"), "layout", LAYOUT);
    expect(dashes()).toBe(0);
    await view.rerender(<MovingBorderBeam radius={22} active />);
    expect(dashes()).toBeGreaterThan(0);
  });

  test("con «Reducir movimiento» queda el borde quieto", async () => {
    reduceMotion(true);
    await renderVaho(<BorderBeam radius={16} />);
    await fireEvent(measured("border-beam"), "layout", LAYOUT);
    expect(dashes()).toBe(0);
  });

  test("el contorno cuenta las esquinas, también si el radio no cabe", () => {
    expect(perimeterOf(100, 50, 0)).toBe(300);
    expect(perimeterOf(100, 100, 999)).toBeCloseTo(Math.PI * 100);
  });
});

describe("el pelo que cae", () => {
  test("vibra una vez, avisa al terminar y se quita", async () => {
    jest.useFakeTimers();
    const onDone = jest.fn();
    await renderVaho(<HairBurst count={60} onDone={onDone} />);
    await fireEvent(measured("hair-burst"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 375, height: 800 } } });
    expect((screen.getByTestId("hair-burst", HIDDEN).children[0] as { children: unknown[] }).children).toHaveLength(40);
    expect(onDone).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(FALL_MS));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("hair-burst", HIDDEN)).toBeNull();
    expect(haptic).toHaveBeenCalledTimes(1);
    expect(haptic).toHaveBeenCalledWith("success");
    jest.useRealTimers();
  });

  test("con «Reducir movimiento» no cae nada, pero vibra y avisa", async () => {
    reduceMotion(true);
    const onDone = jest.fn();
    await renderVaho(<HairBurst onDone={onDone} />);
    expect(screen.queryByTestId("hair-burst", HIDDEN)).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(haptic).toHaveBeenCalledWith("success");
  });

  test("cada pelo nace arriba, siempre baja y acaba apagado", () => {
    for (const strand of createStrands(40, { width: 375, height: 800 }, "light")) {
      expect(strandAt(strand, 0)).toMatchObject({ opacity: 0 });
      expect(strandAt(strand, 0).y).toBeLessThan(0);
      const heights = [1500, 2000, 3000, 4000].map((clock) => strandAt(strand, clock).y);
      expect([...heights].sort((a, b) => a - b)).toEqual(heights);
      expect(strandAt(strand, FALL_MS).opacity).toBe(0);
    }
  });
});
