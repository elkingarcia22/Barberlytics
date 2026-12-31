import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import type { ModelContext } from "./calendarModel";
import { attendeeName, guestToRepeat, toEvent, visitContinuations } from "./calendarModel";
import { CreateAppointmentDrawer } from "./CreateAppointmentDrawer";
import { calendarApi } from "./api";
import { buildSearchIndex } from "./searchModel";
import { es } from "date-fns/locale";
import type { Appointment, CalendarCatalog, Client } from "./types";

const base = { phone: "+57 300", type: "retained", visits: 3, cancellations: 0, noShows: 0, lastVisitAt: null, preferredBarberId: null, visitEveryDays: null, notes: [] } as const;
const marcela: Client = { ...base, notes: [], id: "cli_001", name: "Marcela Gómez", guests: [{ id: "g1", name: "Tomás", relation: "Hijo" }] };
const pedro: Client = { ...base, notes: [], id: "cli_002", name: "Pedro Ruiz", guests: [] };
const catalog: CalendarCatalog = {
  barbers: [{ id: "b1", name: "Andrés Uno", branchId: "ma", avatarUrl: null, level: null, workingHours: { "5": [{ start: "09:00", end: "19:00" }] }, acceptsWalkIns: true }],
  clients: [marcela, pedro],
  products: [],
  services: [{ id: "corte", name: "Corte", category: "Cortes", durationMin: 30, price: 30 }],
};
const ctx: ModelContext = { t: (key, params) => (params?.name ? `${key}:${params.name}` : key), intl: "es-CO", formatMoney: (value) => `$${value}`, catalog };
const APPOINTMENT = { id: "a1", branchId: "ma", clientId: "cli_001", guestId: "g1", guestName: "Tomás", barberId: "b1", requestedBarberId: "b1", serviceIds: ["corte"], products: [], start: "2026-09-25T15:00:00", durationMin: 30, status: "scheduled", source: "internal", repeat: "none", createdAt: "", createdBy: "", history: [], payment: null } as unknown as Appointment;

describe("la cita de un invitado en la agenda", () => {
  test("manda su nombre y al lado dice de quién es invitado", () => {
    expect(attendeeName(catalog, APPOINTMENT)).toBe("Tomás");
    expect(toEvent(APPOINTMENT, ctx)).toMatchObject({ title: "Tomás", detail: "calendar.guest.of:Marcela Gómez" });
    expect(toEvent({ ...APPOINTMENT, guestId: null, guestName: null }, ctx).title).toBe("Marcela Gómez");
  });

  test("se encuentra por su nombre y por el del cliente", () => {
    const [entry] = buildSearchIndex({ appointments: [APPOINTMENT], ctx, t: ctx.t, dateLocale: es });
    expect(entry.text).toContain("tomas");
    expect(entry.text).toContain("marcela");
  });

  test("al repetir la cita va el mismo invitado, si sigue ahí", () => {
    expect(guestToRepeat(marcela, APPOINTMENT)).toBe("g1");
    expect(guestToRepeat(pedro, APPOINTMENT)).toBeNull();
  });

  test("padre e hijo seguidos son dos visitas: cada uno se ingresa", () => {
    const linked = { ...APPOINTMENT, linkId: "l1" };
    const next = { ...linked, id: "a2", start: "2026-09-25T15:30:00" };
    expect(visitContinuations([linked, next]).has("a2")).toBe(true);
    expect(visitContinuations([linked, { ...next, guestId: null, guestName: null }]).has("a2")).toBe(false);
  });
});

describe("para quién es, al crear la cita", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set("mock-acc_admin-test", "acc_admin");
  });
  const open = () =>
    renderWithProviders(<CreateAppointmentDrawer open onOpenChange={() => {}} ctx={ctx} branchId="ma" now={new Date(2026, 8, 25, 8)} initial={{ clientId: "cli_001", barberId: "b1", serviceIds: ["corte"], start: new Date(2026, 8, 25, 15) }} onCreated={() => {}} />, { token: "mock-acc_admin-test" });

  test("arranca en el cliente y se guarda con el invitado elegido", async () => {
    const user = userEvent.setup();
    const send = vi.spyOn(calendarApi, "createAppointment").mockResolvedValue(APPOINTMENT);
    open();
    const field = await screen.findByTestId("field-guest");
    expect(field).toHaveTextContent("Para el cliente");
    await user.click(field);
    await user.click(screen.getByRole("radio", { name: "Tomás" }));
    expect(screen.getByTestId("field-guest")).toHaveTextContent("Invitado de Marcela Gómez");
    await user.click(screen.getByTestId("create-appointment-submit"));
    await waitFor(() => expect(send).toHaveBeenCalled());
    expect(send.mock.calls[0][0]).toMatchObject({ clientId: "cli_001", guestId: "g1" });
    send.mockRestore();
  });

  test("agregar un invitado es una página del panel, y al guardar queda en su ficha", async () => {
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByTestId("field-guest"));
    await user.click(screen.getByTestId("guest-add"));
    await user.type(await screen.findByTestId("customer-guest-name"), "Emilia{Enter}");
    await waitFor(() => expect(db.customers.profiles.cli_001?.guests.some((guest) => guest.name === "Emilia")).toBe(true));
    expect(await screen.findByTestId("create-appointment")).toBeInTheDocument();
  });
});
