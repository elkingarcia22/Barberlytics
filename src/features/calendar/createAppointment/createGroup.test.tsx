import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { act, renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import type { ModelContext } from "../calendarModel";
import { calendarApi } from "../api";
import type { Appointment, CalendarCatalog, CalendarDay, Client } from "../types";
import { CreateCardsBody } from "./CreateCardsBody";
import { useCreateDraft, type CreateAppointmentInitial, type CreateDraft } from "./useCreateDraft";

/** «Agregar otra persona» en Crear cita: se arma una a la vez y se guardan juntas. */

const NOW = new Date(2026, 8, 25, 8);
const DAY = new Date(2026, 8, 25);
const EMPTY_DAY = { appointments: [], blocks: [] } as unknown as CalendarDay;
const at = (hour: number) => new Date(2026, 8, 25, hour);
const barber = { branchId: "ma", avatarUrl: null, level: null, workingHours: { "5": [{ start: "09:00", end: "19:00" }] }, acceptsWalkIns: true };
const client = (id: string, name: string): Client => ({ id, name, phone: "+57 300", type: "retained", visits: 3, cancellations: 0, noShows: 0, lastVisitAt: null, preferredBarberId: null, visitEveryDays: null, notes: [] });
const catalog: CalendarCatalog = {
  barbers: [
    { ...barber, id: "b1", name: "Andrés Uno" },
    { ...barber, id: "b2", name: "Bruno Dos" },
  ],
  clients: [client("c1", "Marcos Padre"), client("c2", "Tomás Hijo")],
  products: [],
  services: [{ id: "corte", name: "Corte", category: "Cortes", durationMin: 30, price: 30 }],
};
const ctx: ModelContext = { t: (key) => key, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog };
const FATHER: CreateAppointmentInitial = { clientId: "c1", barberId: "b1", serviceIds: ["corte"], start: at(15) };

function setup(initial: CreateAppointmentInitial = FATHER) {
  const draft = {} as { current: CreateDraft };
  const onCreated = vi.fn();
  function Probe() {
    draft.current = useCreateDraft({ open: true, ctx, initial, now: NOW, viewDate: DAY, day: EMPTY_DAY, branchId: "ma", onCreated, onClose: () => {} });
    return <CreateCardsBody draft={draft.current} branchId="ma" onCreateClient={() => {}} canCharge />;
  }
  renderWithProviders(<Probe />);
  return { draft, onCreated };
}

/** El hijo, con otro barbero a la misma hora. */
const fillSon = (draft: { current: CreateDraft }, barberId = "b2") => {
  act(() => draft.current.setClientId("c2"));
  act(() => draft.current.setServiceIds(["corte"]));
  act(() => draft.current.place(barberId, at(15)));
};

describe("varias personas de una vez", () => {
  beforeEach(() => void vi.spyOn(toast, "success"));
  afterEach(() => vi.restoreAllMocks());

  test("se suma otra, se ve la primera y se guardan las dos", async () => {
    const user = userEvent.setup();
    const saved = [{ id: "a1", branchId: "ma", start: "2026-09-25T15:00:00" }, { id: "a2", branchId: "ma", start: "2026-09-25T15:00:00" }] as Appointment[];
    const send = vi.spyOn(calendarApi, "createAppointmentGroup").mockResolvedValue({ items: saved });
    const { draft, onCreated } = setup();
    await user.click(screen.getByTestId("create-add-person"));
    expect(screen.getByTestId("create-group")).toHaveTextContent("Marcos Padre");
    expect(draft.current).toMatchObject({ clientId: "", barberId: "", start: null });
    // A medias no se puede sumar una tercera ni guardar.
    expect(screen.queryByTestId("create-add-person")).toBeNull();
    expect(screen.getByTestId("create-appointment-submit")).toBeDisabled();

    fillSon(draft);
    expect(draft.current.groupPrice).toBe(60);
    expect(screen.getByTestId("create-appointment-submit")).toHaveTextContent("Agendar 2 citas");
    await user.click(screen.getByTestId("create-appointment-charge"));
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(saved[0], { charge: true }));
    expect(send.mock.calls[0][0].map((item) => [item.clientId, item.barberId, item.start.slice(11, 16)])).toEqual([["c1", "b1", "15:00"], ["c2", "b2", "15:00"]]);
  });

  test("la hora de la primera ya no está libre para la segunda con el mismo barbero", async () => {
    const user = userEvent.setup();
    const send = vi.spyOn(calendarApi, "createAppointmentGroup");
    const { draft } = setup();
    await user.click(screen.getByTestId("create-add-person"));
    fillSon(draft, "b1");
    expect(draft.current.suggestions.some((slot) => slot.barber.id === "b1" && slot.start.getTime() === at(15).getTime())).toBe(false);
    await user.click(screen.getByTestId("create-appointment-submit"));
    expect(draft.current.errors.start).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
  });

  test("tocar una la abre para cambiarla, y la que quedó a medias no deja guardar", async () => {
    const user = userEvent.setup();
    const { draft } = setup();
    await user.click(screen.getByTestId("create-add-person"));
    await user.click(screen.getByRole("button", { name: /Marcos Padre.*Corte/ }));
    expect(draft.current.clientId).toBe("c1");
    expect(screen.getByTestId("create-group")).toHaveTextContent("Sin cliente todavía");
    expect(screen.getByTestId("create-appointment-submit")).toBeDisabled();
    expect(screen.getByTestId("create-appointment-submit")).toHaveTextContent("Falta completar otra cita");
    // Se quita y vuelve a ser una cita sola.
    await user.click(screen.getByRole("button", { name: "Quitar a Sin cliente todavía" }));
    expect(screen.queryByTestId("create-group")).toBeNull();
    expect(screen.getByTestId("create-appointment-submit")).toBeEnabled();
  });

  test("quitar la que se arma vuelve a la anterior", async () => {
    const user = userEvent.setup();
    const { draft } = setup();
    await user.click(screen.getByTestId("create-add-person"));
    await user.click(screen.getByTestId("create-remove-person"));
    expect(draft.current).toMatchObject({ clientId: "c1", barberId: "b1", others: [] });
  });

  test("si el servidor rechaza a otra del grupo, se abre esa con su motivo", async () => {
    const user = userEvent.setup();
    vi.spyOn(calendarApi, "createAppointmentGroup").mockRejectedValue(new ApiError({ status: 409, code: "conflict", message: "Se pisa", details: { index: 0, fields: { start: ["Se pisa con otra cita."] } } }));
    const { draft } = setup();
    await user.click(screen.getByTestId("create-add-person"));
    fillSon(draft);
    await user.click(screen.getByTestId("create-appointment-submit"));
    await waitFor(() => expect(draft.current.clientId).toBe("c1"));
    expect(draft.current.errors.start).toBe("Se pisa con otra cita.");
    expect(draft.current.others.map((person) => person.clientId)).toEqual(["c2"]);
  });

  test("al retomar desde un hueco de la agenda, las demás siguen ahí", () => {
    const { draft } = setup({ clientId: "c2", serviceIds: ["corte"], barberId: "b2", start: at(16), others: [{ clientId: "c1", guestId: null, serviceIds: ["corte"], barberId: "b1", start: at(15), walkIn: false, repeat: "none", repeatUntil: null, notes: "" }] });
    expect(draft.current.others).toHaveLength(1);
    expect(screen.getByTestId("create-group")).toHaveTextContent("Marcos Padre");
  });
});
