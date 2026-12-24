import * as React from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { fireEvent, render, waitFor, within } from "@testing-library/react";
import { renderWithProviders, screen, userEvent } from "@/test/render";
import { CurrentScreenMenu } from "@/components/action-rail/ScreenMenu";
import { ShellRailSlotProvider } from "@/components/app-shell/shellRailSlot";
import { RequireAuth } from "@/features/auth";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { openDayFrom } from "@/mocks/calendar/openDay";
import { db } from "@/mocks/db";
import { CalendarPage } from "../CalendarPage";
import { useDaySwipe } from "./useDaySwipe";

/** Viernes 25 de septiembre de 2026, a media mañana. */
const NOW = new Date(2026, 8, 25, 10, 20);

/** Un teléfono de 375 px: cumple los `max-width` y no los `min-width`. */
function mockPhone() {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width"),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

/** El ancla de la barra que pone el marco: sin ella no hay botón redondo ni «⋯». */
function WithRailHost({ children }: { children: React.ReactNode }) {
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  return (
    <ShellRailSlotProvider value={host}>
      {children}
      <div ref={setHost} />
    </ShellRailSlotProvider>
  );
}

function mount(route = "/calendario", role: TeamRole = "admin") {
  db.sessions.set("mock-acc_admin-test", "acc_admin");
  return renderWithProviders(
    <Routes>
      <Route element={<RequireAuth />}>
        <Route
          path="/calendario"
          element={
            <AccessProvider value={buildAccess({ role })}>
              <CurrentScreenMenu />
              <WithRailHost>
                <CalendarPage now={NOW} />
              </WithRailHost>
            </AccessProvider>
          }
        />
      </Route>
    </Routes>,
    { route, token: "mock-acc_admin-test" },
  );
}

const strip = () => screen.findByTestId("calendar-barber-strip", undefined, { timeout: 5000 });

describe("la agenda en el teléfono", () => {
  beforeEach(mockPhone);
  afterEach(() => vi.restoreAllMocks());

  test("una sola persona en la rejilla: la primera que trabaja, y la tira la cambia", async () => {
    const user = userEvent.setup();
    mount();
    const chips = within(await strip()).getAllByRole("button");
    expect(within(await strip()).queryByRole("button", { name: "Todo el equipo" })).toBeNull();
    expect(chips[0]).toHaveAttribute("aria-pressed", "true");
    await user.click(chips[1]);
    expect(chips[1]).toHaveAttribute("aria-pressed", "true");
    expect(chips[0]).toHaveAttribute("aria-pressed", "false");
  });

  test("la barra de escritorio no sale; la vista, los filtros y el buscador están en el «⋯»", async () => {
    const user = userEvent.setup();
    mount();
    await strip();
    expect(screen.queryByTestId("calendar-search-open")).toBeNull();
    expect(screen.queryByTestId("calendar-view-options")).toBeNull();
    await user.click(await screen.findByTestId("screen-menu"));
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByRole("button", { name: "Día" })).toHaveAttribute("aria-pressed", "true");
    for (const name of ["Lista del día", "Semana", "Mes", "Filtros", "Buscar citas", "Asistente del día", "Crear bloqueo", "Ajustes de la vista"]) {
      expect(within(sheet).getByRole("button", { name: new RegExp(`^${name}`) })).toBeInTheDocument();
    }
  });

  test("«Asistente del día» se abre desde el «⋯»", async () => {
    const user = userEvent.setup();
    mount();
    await strip();
    await user.click(await screen.findByTestId("screen-menu"));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Asistente del día" }));
    expect(await screen.findByRole("dialog", { name: "Asistente del día" }, { timeout: 5000 })).toBeInTheDocument();
  });

  test("un filtro puesto se ve delante de la tira y se quita desde ahí", async () => {
    const user = userEvent.setup();
    mount("/calendario?confirmar=1");
    const applied = await screen.findByTestId("calendar-applied-filters", undefined, { timeout: 5000 });
    expect(applied).toHaveTextContent("1 filtro");
    await user.click(within(applied).getByRole("button", { name: /1 filtro/ }));
    expect(screen.queryByTestId("calendar-applied-filters")).toBeNull();
  });
});

describe("las ventanas de la agenda en el teléfono", () => {
  beforeEach(mockPhone);
  afterEach(() => vi.restoreAllMocks());

  const wait = { timeout: 5000 };
  const bar = () => screen.findByRole("dialog", undefined, wait);

  test("cancelar un cobro vuelve a la lista de cobros, y «Atrás» a la agenda", async () => {
    const user = userEvent.setup();
    // Un día que aún no llega: los que ya pasaron están cobrados.
    mount(`/calendario?fecha=${openDayFrom(2)}`);
    await strip();
    await user.click(screen.getByTestId("screen-menu"));
    await user.click(await screen.findByText("Lista de cobros"));
    const list = await screen.findByTestId("collections-drawer", undefined, wait);
    await user.click((await within(list).findAllByTestId(/^collections-pay-/, undefined, wait))[0]);

    expect(await screen.findByTestId("checkout-drawer", undefined, wait)).toBeInTheDocument();
    await user.click(within(await bar()).getByRole("button", { name: "Cancelar" }));

    expect(await screen.findByTestId("collections-drawer", undefined, wait)).toBeInTheDocument();
    await user.click(within(await bar()).getAllByRole("button", { name: /Volver|Atrás/ })[0]);
    await waitFor(() => expect(screen.queryByTestId("collections-drawer")).not.toBeInTheDocument());
  });

  test("una página de la ventana pone su título en la barra y «Atrás» vuelve un nivel", async () => {
    const user = userEvent.setup();
    mount();
    await strip();
    await user.click(screen.getByTestId("screen-menu"));
    await user.click(await screen.findByText(/^Ausencias/));
    await user.click(await screen.findByTestId("time-off-add", undefined, wait));

    expect(within(await bar()).getByRole("heading", { name: "Agregar" })).toBeInTheDocument();
    await user.click(within(await bar()).getByRole("button", { name: "Volver" }));
    expect(await screen.findByTestId("time-off", undefined, wait)).toBeInTheDocument();
  });

  test("la lista de espera apunta a alguien en su página, y el siguiente empieza en blanco", async () => {
    const user = userEvent.setup();
    mount();
    await strip();
    await user.click(screen.getByTestId("screen-menu"));
    await user.click(await screen.findByText(/^Huecos/));
    await user.click(await screen.findByTestId("calendar-gaps-waitlist", undefined, wait));
    const pick = async (placeholder: string) => {
      await user.click(await screen.findByText(placeholder));
      await user.click((await screen.findAllByRole("option"))[0]);
    };

    await user.click(await screen.findByTestId("waitlist-add", undefined, wait));
    expect(await screen.findByRole("heading", { name: "Añadir cliente" })).toBeInTheDocument();
    await pick("Elige el cliente");
    await pick("Elige el servicio");
    await user.click(screen.getByTestId("waitlist-confirm"));

    await user.click(await screen.findByTestId("waitlist-add", undefined, wait));
    expect(await screen.findByText("Elige el cliente")).toBeInTheDocument();
    expect(screen.getByTestId("waitlist-confirm")).toBeDisabled();
  });

  test("con algo elegido, cancelar «Crear bloqueo» pregunta; sin tocar nada, cierra", async () => {
    const user = userEvent.setup();
    mount();
    await strip();
    const openBlock = async () => {
      await user.click(screen.getByTestId("screen-menu"));
      await user.click(await screen.findByText("Crear bloqueo"));
      await screen.findByTestId("block-submit", undefined, wait);
    };
    await openBlock();
    await user.click(within(await bar()).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByTestId("block-submit")).not.toBeInTheDocument());

    await openBlock();
    await user.type(within(await bar()).getByLabelText(/Descripción/), "Dentista");
    await user.click(within(await bar()).getByRole("button", { name: "Cancelar" }));
    expect(await screen.findByText("¿Descartar los cambios?", undefined, wait)).toBeInTheDocument();
  });
});

describe("deslizar para pasar de día", () => {
  function Surface({ enabled = true, onStep }: { enabled?: boolean; onStep: (direction: 1 | -1) => void }) {
    return <div data-testid="surface" {...useDaySwipe(enabled, onStep)} />;
  }
  const swipe = (dx: number, dy = 0) => {
    const surface = screen.getByTestId("surface");
    fireEvent.touchStart(surface, { touches: [{ clientX: 200, clientY: 200 }] });
    fireEvent.touchEnd(surface, { changedTouches: [{ clientX: 200 + dx, clientY: 200 + dy }] });
  };

  test("a la izquierda avanza, a la derecha retrocede", () => {
    const onStep = vi.fn();
    render(<Surface onStep={onStep} />);
    swipe(-120);
    swipe(120);
    expect(onStep.mock.calls).toEqual([[1], [-1]]);
  });

  test("ni un roce, ni desplazarse hacia abajo, ni apagado cambian el día", () => {
    const onStep = vi.fn();
    const { rerender } = render(<Surface onStep={onStep} />);
    swipe(-30);
    swipe(-90, 200);
    rerender(<Surface enabled={false} onStep={onStep} />);
    swipe(-120);
    expect(onStep).not.toHaveBeenCalled();
  });
});
