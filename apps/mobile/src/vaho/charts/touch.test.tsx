import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { createGestureController } from "react-native-gesture-handler/jest-utils";

import { renderVaho } from "~/test/render";
import { ProgressRing } from "~/vaho/data-display";
import { Progress } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";

import { BarList, CartesianChart, CompositionDonut, DistributionBar, HeatmapChart, MetricCard, SparklineChart, WaffleChart } from ".";
import { shareAt } from "./geometry";

const mockReduced = jest.fn(() => false);
jest.mock("react-native-reanimated", () => {
  const actual = jest.requireActual("react-native-reanimated");
  return new Proxy(actual, { get: (target, key) => (key === "useReducedMotion" ? mockReduced : target[key]) });
});
jest.mock("~/vaho/haptics/haptics", () => ({ haptic: jest.fn() }));

const HIDDEN = { includeHiddenElements: true };
const WEEK = [{ label: "Lun", value: 12 }, { label: "Mar", value: 14 }, { label: "Mié", value: 21 }];
const step = (name: string) => ({ nativeEvent: { actionName: name } });
const measure = (testID: string, width: number) => fireEvent(screen.getByTestId(testID, HIDDEN), "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: 40 } } });
/** Un toque en un punto del dibujo. */
const tapAt = (x: number, y = 1) =>
  act(async () => {
    const tap = createGestureController("chart-tap");
    tap.begin({ x, y });
    tap.activate({ x, y });
    tap.end({ x, y });
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
const painted = () => JSON.stringify(screen.toJSON());

beforeEach(() => {
  jest.clearAllMocks();
  mockReduced.mockReturnValue(false);
});

test("shareAt: el tramo sale de lo que mide cada uno, y fuera de la barra se queda en la orilla", () => {
  expect(shareAt(10, 100, [20, 80])).toBe(0);
  expect(shareAt(21, 100, [20, 80])).toBe(1);
  expect(shareAt(140, 100, [20, 80])).toBe(1);
  expect(shareAt(-5, 100, [20, 80])).toBe(0);
  expect(shareAt(10, 0, [20, 80])).toBe(-1);
});

describe("SparklineChart", () => {
  test("suelta, tocar un punto lo dice y tocarlo otra vez lo suelta", async () => {
    const onPointChange = jest.fn();
    await renderVaho(<SparklineChart data={WEEK} width={90} label="Citas" onPointChange={onPointChange} />);
    await tapAt(80);
    expect(onPointChange).toHaveBeenLastCalledWith(WEEK[2]);
    expect(haptic).toHaveBeenCalledWith("selection");
    await tapAt(80);
    expect(onPointChange).toHaveBeenLastCalledWith(null);
  });
  test("con el lector se recorre punto por punto", async () => {
    await renderVaho(<SparklineChart data={WEEK} width={90} label="Citas" onPointChange={jest.fn()} />);
    const line = screen.getByLabelText("Citas");
    expect(line.props.accessibilityValue).toEqual({ text: "3 puntos" });
    await fireEvent(line, "accessibilityAction", step("increment"));
    expect(screen.getByLabelText("Citas").props.accessibilityValue).toEqual({ text: "Lun, 12" });
  });
  test("sin quien escriba el dato, no se toca", async () => {
    await renderVaho(<SparklineChart data={WEEK} width={90} />);
    expect(() => createGestureController("chart-tap").begin()).toThrow();
  });
});

describe("la gráfica pequeña de MetricCard", () => {
  const chart = <SparklineChart data={WEEK} width={90} formatValue={(value) => `${value} citas`} />;
  test("tocarla escribe el dato en la cifra y su día debajo; el pie guarda su sitio", async () => {
    await renderVaho(<MetricCard label="Citas" value={47} caption="esta semana" chart={chart} />);
    await tapAt(80);
    expect(screen.getByText("21 citas")).toBeTruthy();
    expect(screen.getByText("Mié")).toBeTruthy();
    expect(screen.getByText("esta semana")).toBeTruthy();
    expect(screen.queryByText("47")).toBeNull();
    await tapAt(80);
    expect(screen.getByText("47")).toBeTruthy();
  });
  test("sin pie ni variación, el día va con la cifra", async () => {
    await renderVaho(<MetricCard label="Citas" value={47} chart={chart} />);
    await tapAt(5);
    expect(screen.getByText("Lun: 12 citas")).toBeTruthy();
  });
  test("con el lector, la tarjeta recorre los puntos", async () => {
    await renderVaho(<MetricCard label="Citas" value={47} chart={chart} />);
    await fireEvent(screen.getByLabelText("Citas, 47"), "accessibilityAction", step("decrement"));
    expect(screen.getByLabelText("Citas, 47").props.accessibilityValue).toEqual({ text: "Mié, 21 citas" });
  });
  test("si la tarjeta se abre, el toque es de la tarjeta", async () => {
    const onOpen = jest.fn();
    await renderVaho(<MetricCard label="Citas" value={47} chart={chart} onOpen={onOpen} />);
    expect(() => createGestureController("chart-tap").begin()).toThrow();
    await fireEvent.press(screen.getByLabelText("Citas, 47"));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

test("DistributionBar: tocar un tramo destaca su fila", async () => {
  await renderVaho(<DistributionBar unit="citas" segments={[{ id: "a", label: "Mañana", value: 20 }, { id: "z", label: "Nada", value: 0 }, { id: "b", label: "Tarde", value: 80 }]} />);
  await measure("distribution", 100);
  await tapAt(60);
  expect(screen.getByRole("button", { name: "Tarde, 80 citas, 80 %", selected: true })).toBeTruthy();
  await tapAt(60);
  expect(screen.queryByRole("button", { selected: true })).toBeNull();
});

test("CompositionDonut: tocar la porción pone su cifra en el centro", async () => {
  await renderVaho(<CompositionDonut title="Cómo pagan" slices={[{ id: "a", label: "Tarjeta", value: 75 }, { id: "b", label: "Efectivo", value: 25 }]} />);
  await tapAt(110, 60);
  expect(screen.getByText("75 %")).toBeTruthy();
});

test("WaffleChart: cada celda es de su parte, también con las filas por separado", async () => {
  const onFocusChange = jest.fn();
  await renderVaho(<WaffleChart size={100} segments={[{ id: "a", value: 50, color: "#000000" }, { id: "b", value: 50, color: "#111111" }]} onFocusChange={onFocusChange} />);
  await tapAt(50, 95);
  expect(onFocusChange).toHaveBeenCalledWith("b");
});

test("HeatmapChart: tocar una casilla escribe su valor", async () => {
  await renderVaho(<HeatmapChart title="Agenda" seriesName="Citas" summary="Lunes lleno" xLabels={["Lun", "Mar"]} yLabels={["8–10", "10–12"]} data={[{ x: "Lun", y: "8–10", value: 1 }, { x: "Mar", y: "10–12", value: 3 }]} />);
  await fireEvent(screen.getByText("Lun"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 256, height: 24 } } });
  await tapAt(150, 50);
  expect(screen.getByText("Mar, 10–12 · Citas: 3")).toBeTruthy();
});

describe("BarList", () => {
  const items = [{ id: "a", label: "Andrés", value: 2 }, { id: "b", label: "Mateo", value: 9 }];
  test("sin detalle que abrir, tocar una fila la destaca y tocarla otra vez la suelta", async () => {
    await renderVaho(<BarList items={items} />);
    await fireEvent.press(screen.getByLabelText("Mateo, 9, 1.º de 2"));
    expect(screen.getByRole("button", { name: /Mateo/, selected: true })).toBeTruthy();
    expect(haptic).toHaveBeenCalledWith("selection");
    await fireEvent.press(screen.getByLabelText("Mateo, 9, 1.º de 2"));
    expect(screen.queryByRole("button", { selected: true })).toBeNull();
  });
  test("con detalle, el toque lo abre", async () => {
    const onItemClick = jest.fn();
    await renderVaho(<BarList items={items} onItemClick={onItemClick} />);
    await fireEvent.press(screen.getByLabelText("Mateo, 9, 1.º de 2"));
    expect(onItemClick).toHaveBeenCalledWith("b");
  });
});

describe("la entrada", () => {
  const all = (
    <>
      <ProgressRing value={5} max={10} label="Visitas" />
      <Progress value={40} label="Meta" />
      <CompositionDonut title="Pagos" slices={[{ id: "a", label: "Tarjeta", value: 1 }]} />
    </>
  );
  test("el anillo y la barra arrancan vacíos", async () => {
    await renderVaho(all);
    expect(painted()).toContain('"scaleX":0');
  });
  test("con «Reducir movimiento» salen ya en su sitio", async () => {
    mockReduced.mockReturnValue(true);
    await renderVaho(all);
    expect(painted()).toContain('"scaleX":1');
    expect(painted()).not.toContain('"scaleX":0');
  });
  test("las barras y la línea entran por separado en una gráfica mixta", async () => {
    mockReduced.mockReturnValue(true);
    await renderVaho(<CartesianChart spec={{ categories: ["Lun", "Mar"], summary: "Sube", series: [{ id: "a", label: "Citas", kind: "bar", values: [1, 2] }, { id: "b", label: "Meta", kind: "line", values: [2, 2] }] }} />);
    await fireEvent(screen.getByText("0"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 200 } } });
    expect(painted()).toContain('"scaleY":1');
    expect(painted()).toContain('"translateX":0');
  });
});
