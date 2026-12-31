import { beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { availability, barberFree, bookableBarbers, restrictedOnline } from "@/mocks/booking/logic";
import { dateKey } from "@/mocks/calendar/seed";
import type { CalendarCatalog } from "@/features/calendar/types";
import { serviceColor } from "@/features/calendar/calendarModel";
import { ServiceProfilePage } from "./ServiceProfilePage";
import { hitsRestriction, nextRestriction, sortRestrictions, type BookingRestriction } from "./bookingRestrictions";
import { SERVICE_COLORS } from "./serviceColors";
import { inputFromService, serviceInputSchema, type ServiceDetail } from "./types";
import type { ScreenActionsProps } from "@/components/app-shell";

/* jsdom no tiene canvas. */
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div /> }));
vi.mock("@/components/app-shell", async (load) => ({
  ...(await load<typeof import("@/components/app-shell")>()),
  ScreenActions: ({ actions }: ScreenActionsProps) => actions.map((action) => <button key={action.id} type="button" onClick={() => action.onSelect?.()}>{action.label}</button>),
}));

const TOKEN = "mock-acc_admin-test";
const BRANCH = "ma";
const call = (path: string, method = "GET", body?: unknown) =>
  fetch(`http://localhost:3000/api${path}`, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

/** Los que guarda el servidor de hoy. */
const STORED = [
  "7CB688 D2E79A A6D5AE 84C9B0 84A679",
  "F9DD8F F1D072 FAD95D E2B14B 888034",
  "92DEEC B2DAFA 8ABEFA 4CA6CA 759BCB",
  "EE815E F08A34 FFBB9C F3A247 EA5B29",
  "DFC0E9 B29CF8 8E81AF C4A9E6 B393C3",
  "F3AECE ED6B9D CE3496 EC64B7 E170A9",
].flatMap((row) => row.split(" ").map((hex) => `#${hex}`));

function renderApp(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/servicios/:id" element={<ServiceProfilePage />} />
    </Routes>,
    { route, token: TOKEN }
  );
}

/** El primer día de los próximos diez en que el servicio tiene horas en línea. */
function openDay(serviceId: string): string {
  for (let offset = 2; offset < 12; offset += 1) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    if (availability(BRANCH, dateKey(date), [serviceId], null).length > 0) return dateKey(date);
  }
  throw new Error("Sin horas en los próximos días");
}

const weekdayOf = (day: string) => new Date(`${day}T12:00:00`).getDay();
const restrict = (serviceId: string, list: BookingRestriction[]) => {
  db.services = { ...db.services, items: db.services.items.map((item) => (item.id === serviceId ? { ...item, branchRestrictions: { [BRANCH]: list } } : item)) };
};

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});

describe("la paleta y las franjas", () => {
  test("los 30 colores son, uno a uno, los que guarda el servidor", () => {
    expect(SERVICE_COLORS.map((color) => color.hex)).toEqual(STORED);
  });

  test("una franja choca con lo que la pisa, no con lo que termina justo al empezar", () => {
    const list: BookingRestriction[] = [{ day: 1, start: "12:00", end: "14:00" }];
    expect(hitsRestriction(list, 1, 11 * 60 + 30, 30)).toBe(false);
    expect(hitsRestriction(list, 1, 11 * 60 + 45, 30)).toBe(true);
    expect(hitsRestriction(list, 1, 14 * 60, 30)).toBe(false);
    expect(hitsRestriction(list, 2, 12 * 60, 30)).toBe(false);
  });

  test("se ordenan de lunes a domingo, sin repetidas, y la nueva propone el día siguiente", () => {
    const sunday = { day: 0, start: "09:00", end: "10:00" };
    const monday = { day: 1, start: "09:00", end: "10:00" };
    expect(sortRestrictions([sunday, monday, sunday])).toEqual([monday, sunday]);
    expect(nextRestriction([{ day: 6, start: "09:00", end: "10:00" }])).toEqual(sunday);
  });

  test("el color propio manda; sin él, el de su sitio en el catálogo", () => {
    const base = { category: "", durationMin: 30, price: 1 };
    const catalog = { services: [{ ...base, id: "a", name: "A", color: "#CE3496" }, { ...base, id: "b", name: "B", color: null }] } as unknown as CalendarCatalog;
    expect(serviceColor(catalog, "a")).toBe("#CE3496");
    expect(serviceColor(catalog, "b")).toBe(2);
  });
});

describe("la reserva en línea", () => {
  test("no ofrece las horas de la franja y el equipo sigue libre en ellas", () => {
    const day = openDay("svc_corte");
    const before = availability(BRANCH, day, ["svc_corte"], null);
    const hour = Number(before[0].time.slice(0, 2));
    const blocked = { day: weekdayOf(day), start: `${String(hour).padStart(2, "0")}:00`, end: `${String(hour + 1).padStart(2, "0")}:00` };
    restrict("svc_corte", [blocked]);

    const after = availability(BRANCH, day, ["svc_corte"], null);
    expect(after.some((slot) => slot.time.startsWith(blocked.start.slice(0, 2)))).toBe(false);
    expect(after.length).toBeGreaterThan(0);
    // Otro servicio a la misma hora no cambia, y la agenda interna tampoco.
    expect(availability(BRANCH, day, ["svc_barba"], null).length).toBeGreaterThan(0);
    const minute = hour * 60 + Number(before[0].time.slice(3, 5));
    expect(bookableBarbers(BRANCH).some((barber) => barberFree(BRANCH, barber.id, day, minute, 30))).toBe(true);
  });

  test("con varios servicios, cada uno se mide en su tramo", () => {
    const day = openDay("svc_barba");
    const corte = db.services.items.find((item) => item.id === "svc_corte")?.durationMin ?? 0;
    restrict("svc_barba", [{ day: weekdayOf(day), start: "12:00", end: "13:00" }]);
    // El corte llega hasta las 12 y la barba empieza a las 12: choca. Al revés, la barba acaba antes.
    expect(restrictedOnline(BRANCH, day, ["svc_corte", "svc_barba"], 12 * 60 - corte)).toBe(true);
    expect(restrictedOnline(BRANCH, day, ["svc_barba", "svc_corte"], 11 * 60)).toBe(false);
  });
});

describe("el servidor", () => {
  test("guarda color y franjas solo en la sucursal que se edita, y rechaza lo que no vale", async () => {
    const current = (await (await call("/services/svc_corte?branchId=ma")).json()) as ServiceDetail;
    expect(current.color).toBeNull();
    const input = { ...inputFromService(current), color: "#ce3496", bookingRestrictions: [{ day: 6, start: "09:00", end: "12:00" }] };

    const saved = (await (await call("/services/svc_corte?branchId=ma", "PATCH", input)).json()) as ServiceDetail;
    expect(saved.color).toBe("#CE3496");
    expect(saved.bookingRestrictions).toEqual(input.bookingRestrictions);
    const elsewhere = (await (await call("/services/svc_corte?branchId=nc")).json()) as ServiceDetail;
    expect(elsewhere.color).toBe("#CE3496");
    expect(elsewhere.bookingRestrictions).toEqual([]);

    expect((await call("/services/svc_corte?branchId=ma", "PATCH", { ...input, color: "#123456" })).status).toBe(422);
    expect((await call("/services/svc_corte?branchId=ma", "PATCH", { ...input, bookingRestrictions: [{ day: 6, start: "12:00", end: "09:00" }] })).status).toBe(422);
    expect(serviceInputSchema.safeParse({ ...input, bookingRestrictions: [{ day: 6, start: "09:30", end: "12:00" }] }).success).toBe(false);
  });
});

describe("en pantalla", () => {
  test("se elige el color y las horas al editar y la ficha los cuenta", async () => {
    const user = userEvent.setup();
    restrict("svc_combo", [{ day: 1, start: "09:00", end: "12:00" }]);
    renderApp("/servicios/svc_combo");
    expect(await screen.findByTestId("service-restrictions-list")).toHaveTextContent(/Lunes, 9:00/);
    expect(screen.getByTestId("service-color")).toHaveTextContent("Automático");

    await user.click(screen.getByRole("button", { name: /Editar/ }));
    const drawer = await screen.findByTestId("service-form");
    expect(within(drawer).getByTestId("service-form-color-auto")).toHaveAttribute("aria-pressed", "true");
    await user.click(within(drawer).getByRole("button", { name: "Rosa 3" }));
    expect(within(drawer).getByRole("button", { name: "Rosa 3" })).toHaveAttribute("aria-pressed", "true");

    // Ya tiene franjas: lo opcional se abre solo. Se quita la que había y se añade otra.
    await user.click(within(drawer).getByRole("button", { name: "Quitar las horas de Lunes" }));
    expect(within(drawer).queryAllByTestId("service-restriction")).toHaveLength(0);
    await user.click(within(drawer).getByTestId("service-restrictions-add"));
    await user.click(within(drawer).getByTestId("service-restrictions-add"));
    expect(within(drawer).getAllByTestId("service-restriction")).toHaveLength(2);
    await user.click(screen.getByTestId("service-form-submit"));

    await waitFor(() => expect(screen.getByTestId("service-color")).toHaveTextContent("Rosa 3"));
    expect(screen.getByTestId("service-restrictions-list")).toHaveTextContent(/Lunes.*Martes/);
  });
});
