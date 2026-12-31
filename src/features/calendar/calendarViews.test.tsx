import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { toast } from "sonner";
import { Route, Routes, useLocation } from "react-router";
import { renderWithProviders, screen, waitFor, within, userEvent } from "@/test/render";
import { db } from "@/mocks/db";
import { server } from "@/mocks/server";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { RequireAuth } from "@/features/auth";
import { CalendarPage } from "./CalendarPage";
import { teamOnDay } from "./calendarModel";
import type { Appointment, Barber } from "./types";

/** Lo que cada vista suma a la agenda: la lista sigue con los días siguientes, el mes avisa y el equipo no esconde citas. */

const NOW = new Date(2026, 8, 24, 8, 0);
const NOW_IN_BRANCH = new Date("2026-09-24T08:00:00-04:00");
const TODAY = "2026-09-24";
const TOMORROW = "2026-09-25";

/** El final de la lista está a la vista las veces que diga la prueba. */
let reachEnd: (() => void)[] = [];
class ManualObserver {
  private readonly notify: (entries: { isIntersecting: boolean }[]) => void;
  constructor(notify: (entries: { isIntersecting: boolean }[]) => void) {
    this.notify = notify;
  }
  observe = () => void reachEnd.push(() => this.notify([{ isIntersecting: true }]));
  unobserve = () => undefined;
  disconnect = () => undefined;
  takeRecords = () => [];
}

function Where() {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{`${pathname}${search}`}</output>;
}

function mount(route: string) {
  db.sessions.set("mock-acc_admin-test", "acc_admin");
  return renderWithProviders(
    <>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/calendario" element={<CalendarPage now={NOW} />} />
        </Route>
        <Route path="*" element={null} />
      </Routes>
      <Where />
    </>,
    { route, token: "mock-acc_admin-test" }
  );
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW_IN_BRANCH);
  vi.stubGlobal("IntersectionObserver", ManualObserver);
  reachEnd = [];
  window.localStorage.removeItem("thema.calendar.occupancyNotice.v1");
  db.reset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Agenda", () => {
  test("empieza en el día elegido y suma los siguientes al bajar", async () => {
    mount("/calendario?vista=agenda");
    await screen.findByTestId(`calendar-agenda-day-${TODAY}`);
    expect(screen.queryByTestId(`calendar-agenda-day-${TOMORROW}`)).toBeNull();
    await waitFor(() => expect(reachEnd.length).toBeGreaterThan(0));
    reachEnd.at(-1)?.();
    expect(await screen.findByTestId(`calendar-agenda-day-${TOMORROW}`)).toBeInTheDocument();
  });

  test("abrir una cita de otro día no reinicia la lista", async () => {
    const user = userEvent.setup();
    mount("/calendario?vista=agenda");
    await screen.findByTestId(`calendar-agenda-day-${TODAY}`);
    await waitFor(() => expect(reachEnd.length).toBeGreaterThan(0));
    reachEnd.at(-1)?.();
    const next = await screen.findByTestId(`calendar-agenda-day-${TOMORROW}`);
    await user.click(within(next).getAllByText(/ · .*US\$/)[0]);
    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent(TOMORROW));
    expect(await screen.findByTestId("appointment-drawer")).toBeInTheDocument();
    expect(screen.getByTestId(`calendar-agenda-day-${TODAY}`)).toBeInTheDocument();
  });

  test("lista los bloqueos en su hora, y con un filtro puesto solo citas", async () => {
    const barberId = appointmentsOn("ma", TODAY)[0].barberId;
    db.calendar.blocks = [...db.calendar.blocks, { ...db.calendar.blocks[0], id: "blk_test", barberId, branchId: "ma", startDate: TODAY, endDate: TODAY, startTime: "13:00", endTime: "13:30" }];
    const { unmount } = mount("/calendario?vista=agenda");
    expect(await screen.findByTestId("calendar-agenda-block-blk_test")).toBeInTheDocument();
    unmount();
    mount("/calendario?vista=agenda&foco=paid");
    await screen.findByTestId(`calendar-agenda-day-${TODAY}`);
    expect(screen.queryByTestId("calendar-agenda-block-blk_test")).toBeNull();
  });
});

describe("Mes", () => {
  test("marca los días en alerta y ofrece las opciones del barbero elegido", async () => {
    const user = userEvent.setup();
    server.use(http.get("*/api/calendar/month", () => HttpResponse.json({ month: "2026-09", days: [{ date: TODAY, occupancy: 0.95, count: 12, alert: true }, { date: TOMORROW, occupancy: 0.4, count: 5, alert: false }] })));
    mount("/calendario?vista=month&equipo=team-04");
    expect(await screen.findByRole("button", { name: /95%.*ocupación en alerta/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /40%/ })).not.toHaveAccessibleName(/alerta/);
    await user.click(screen.getByTestId("calendar-month-barber-menu"));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent?.trim())).toEqual(["Ver barbero", "Editar perfil de barbero", "Crear bloque de tiempo"]);
    await user.click(screen.getByRole("menuitem", { name: "Editar perfil de barbero" }));
    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/usuarios/miembros/team-04?editar=1"));
  });
});

test("Semana de un barbero: tocar la cabecera abre ese día", async () => {
  const user = userEvent.setup();
  mount("/calendario?vista=week&equipo=team-04");
  await screen.findByRole("region", { name: "Agenda del día por barbero" });
  await user.click(await screen.findByRole("button", { name: /^viernes, 25 de septiembre, \d+ citas$/i }));
  expect(await screen.findByTestId("day-panel")).toBeInTheDocument();
});

describe("Ocupación alta", () => {
  test("avisa una sola vez por fecha", async () => {
    db.settings.sections = { ...db.settings.sections, booking: { ...(db.settings.sections.booking as object), surge: { enabled: true, occupancy: 1, increase: 10, increaseType: "percent" } } };
    const notice = vi.spyOn(toast, "info");
    const first = mount("/calendario");
    await waitFor(() => expect(notice).toHaveBeenCalledWith(expect.stringMatching(/^Ocupación del día: \d+ %$/), expect.objectContaining({ description: expect.stringContaining("Pasa del 1 %") })));
    first.unmount();
    mount("/calendario");
    await screen.findByRole("region", { name: "Agenda del día por barbero" });
    expect(notice).toHaveBeenCalledTimes(1);
    notice.mockRestore();
  });
});

describe("teamOnDay", () => {
  const day = new Date(2026, 8, 27);
  const barbers = [{ id: "a", workingHours: {} }] as unknown as Barber[];
  const booked = (status: Appointment["status"]) => [{ barberId: "a", status }] as Appointment[];

  test("«Trabajando» sin nadie pasa a todos solo si hay citas vivas", () => {
    expect(teamOnDay(barbers, "working", day, booked("scheduled"))).toBe("all");
    expect(teamOnDay(barbers, "working", day, booked("cancelled"))).toBe("working");
    expect(teamOnDay(barbers, "working", day, [])).toBe("working");
    expect(teamOnDay(barbers, "a", day, booked("scheduled"))).toBe("a");
  });
});

describe("los filtros en la semana y el mes", () => {
  test("filtrar por estado cambia la cifra de cada celda de la semana", async () => {
    mount("/calendario?vista=week&foco=paid");
    const week = await screen.findByRole("table", { name: "Ocupación de la semana por barbero" }, { timeout: 5000 });
    expect(await within(week).findAllByRole("button", { name: /: \d+ de \d+ citas$/ })).not.toHaveLength(0);
    expect(within(week).queryByRole("button", { name: /ocupado/ })).toBeNull();
  });

  test("el mes cuenta las citas que cumplen, y «Solo huecos» no ofrece los días que ya pasaron", async () => {
    const { unmount } = mount("/calendario?vista=month&foco=paid");
    expect(await screen.findByTestId("calendar-month-line", {}, { timeout: 5000 })).toHaveTextContent(/^\d+ de \d+ citas/);
    unmount();
    mount("/calendario?vista=month&huecos=1");
    expect(await screen.findByTestId("calendar-month-line", {}, { timeout: 5000 })).toHaveTextContent(/% libre/);
    expect(screen.getByRole("button", { name: /^Martes 22 de septiembre, Ya pasó/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Viernes 25 de septiembre, \d+ % libre/ })).toBeInTheDocument();
  });

  test("la agenda en lista con «Solo huecos» enseña los ratos libres", async () => {
    mount("/calendario?vista=agenda&huecos=1");
    expect((await screen.findAllByText(/^Libre · /, {}, { timeout: 5000 })).length).toBeGreaterThan(0);
  });
});
