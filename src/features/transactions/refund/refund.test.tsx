import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { openDayFrom } from "@/mocks/calendar/openDay";
import { transactionsApi } from "../api";
import { transactionsResponseSchema, type Account } from "../types";
import { RefundDialog } from "../RefundDialog";

const OWNER = "mock-acc_admin-refund";
const API = "http://localhost/api";
const call = (path: string, init: RequestInit = {}, token = OWNER) => fetch(`${API}${path}`, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

/** Una cita cobrada en efectivo, sin devoluciones. */
function paidId(): string {
  const { id } = appointmentsOn("ma", openDayFrom(3)).find((item) => item.clientId)!;
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === id ? { ...item, status: "paid", serviceIds: ["svc_corte"], servicePrices: [40], products: [], online: null, refunds: [], payment: { method: "cash", tip: 5, tax: 0, total: 45, paidAt: new Date().toISOString() } } : item));
  return id;
}

describe("devolver con motivo, quién devuelve y referencia", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("guarda el motivo elegido, quién devolvió, quién la registró y una referencia por devolución", async () => {
    const id = paidId();
    const params = await (await call(`/appointments/${id}/refund-params`)).json();
    expect(params.defaultGiverId).toBe("team-01");
    const giver = params.givers.find((item: { id: string }) => item.id !== "team-01");
    const first = await (await call(`/appointments/${id}/refund`, post({ amount: 5, reason: "Cobro duplicado", reasonId: "duplicate", givenById: giver.id, to: "cash" }))).json();
    expect(first.refunds[0]).toMatchObject({ reasonId: "duplicate", givenBy: giver, by: "Carolina Vargas" });
    expect(first.refunds[0].reference).toMatch(/^DEV-\d{8}-1$/);
    // Como la manda la app móvil: solo el texto. Devuelve quien está dentro.
    const second = await (await call(`/appointments/${id}/refund`, post({ amount: 5, reason: "Se cobró de más", to: "cash" }))).json();
    expect(second.refunds[1]).toMatchObject({ reason: "Se cobró de más", givenBy: { id: "team-01" } });
    expect(second.refunds[1].reference).toMatch(/-2$/);
  });

  test("no acepta un motivo ni una persona que no están en la lista, y el barbero no los ve", async () => {
    const id = paidId();
    const bad = await call(`/appointments/${id}/refund`, post({ amount: 5, reason: "Porque sí", reasonId: "nope", givenById: "team-999", to: "cash" }));
    expect(bad.status).toBe(422);
    expect(Object.keys((await bad.json()).fields)).toEqual(["reasonId", "givenById"]);
    db.sessions.set("mock-barber-refund", "acc_barber");
    expect((await call(`/appointments/${id}/refund-params`, {}, "mock-barber-refund")).status).toBe(403);
  });

  test("en Transacciones se elige el motivo; «Otro motivo» pide escribirlo", async () => {
    const user = userEvent.setup();
    const id = paidId();
    const date = db.calendar.appointments.find((item) => item.id === id)!.start.slice(0, 10);
    const list = transactionsResponseSchema.parse(await (await call(`/transactions?branchId=ma&from=${date}&to=${date}`)).json());
    const account = list.items.find((item) => item.id === id) as Account;
    const refund = vi.spyOn(transactionsApi, "refund");
    const close = vi.fn();
    renderWithProviders(<RefundDialog account={account} open onOpenChange={close} formatMoney={(value) => `$${value}`} />, { token: OWNER });
    const confirm = await screen.findByTestId("refund-confirm");
    expect(await screen.findByTestId("refund-giver")).toHaveTextContent("Carolina Vargas");
    expect(confirm).toBeDisabled();
    await user.click(screen.getByTestId("refund-reason"));
    await user.click(await screen.findByRole("option", { name: "Otro motivo" }));
    expect(confirm).toBeDisabled();
    await user.type(screen.getByTestId("refund-words"), "Se llevó otro");
    await user.click(confirm);
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(refund).toHaveBeenCalledWith(id, expect.objectContaining({ reason: "Se llevó otro", reasonId: "other", givenById: "team-01" }));
  });
});
