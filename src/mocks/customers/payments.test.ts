import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { customerAccountsSchema, refundableOf, type CustomerAccount } from "@/features/transactions/types";

const ADMIN = "mock-acc_admin-pay";
const call = (path: string, init: RequestInit = {}, token = ADMIN) => fetch(`http://localhost/api${path}`, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "idempotency-key": crypto.randomUUID() } });
const accounts = async (id: string): Promise<CustomerAccount[]> => customerAccountsSchema.parse(await (await call(`/customers/${id}/payments`)).json()).items;

describe("pagos de un cliente", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(ADMIN, "acc_admin");
  });

  test("son las mismas visitas cobradas que enseña su ficha, con el mismo total", async () => {
    const detail = (await (await call("/customers-v2/cli_001")).json()) as { visits: { id: string; status: string; total: number }[] };
    const done = detail.visits.filter((visit) => visit.status === "completed");
    const items = await accounts("cli_001");
    expect(items.length).toBeGreaterThan(0);
    expect(items.map((item) => item.id).sort()).toEqual(done.map((visit) => visit.id).sort());
    for (const item of items) {
      expect(item.total).toBe(done.find((visit) => visit.id === item.id)?.total);
      expect(item.lines.reduce((sum, line) => sum + line.amount, 0)).toBe(item.total);
    }
  });

  test("una visita de antes se devuelve y su recibo abre, sin sumarla a la agenda", async () => {
    const before = db.calendar.appointments.length;
    const target = (await accounts("cli_001")).find((item) => refundableOf(item) >= 5)!;
    const body = JSON.stringify({ amount: 5, reason: "Cobro duplicado", reasonId: "duplicate", to: "cash" });
    expect((await call(`/appointments/${target.id}/refund`, { method: "POST", body })).status).toBe(200);
    const after = (await accounts("cli_001")).find((item) => item.id === target.id)!;
    expect(after).toMatchObject({ status: "refunded", refunded: 5 });
    expect(after.refunds).toHaveLength(1);
    // La segunda se suma, y nunca más de lo que queda.
    expect((await call(`/appointments/${target.id}/refund`, { method: "POST", body: JSON.stringify({ amount: target.total, reason: "Cobro duplicado", to: "cash" }) })).status).toBe(422);

    const { url } = (await (await call(`/transactions/${target.id}/receipt-link`, { method: "POST" })).json()) as { url: string };
    const receipt = (await (await call(`/receipts/${url.split("/").at(-1)}`)).json()) as { total: number; refunded: number };
    expect(receipt).toMatchObject({ total: target.total, refunded: 5 });
    expect((await accounts("cli_001")).find((item) => item.id === target.id)?.refunded).toBe(5);
    expect(db.calendar.appointments.length).toBe(before);
  });

  test("sin sesión es 401 y un cliente que no existe, 404", async () => {
    expect((await call("/customers/cli_001/payments", {}, "nadie")).status).toBe(401);
    expect((await call("/customers/nope/payments")).status).toBe(404);
  });

  test("quien no ve Transacciones recibe 403; el barbero de renta, solo lo que cobró él", async () => {
    db.sessions.set("mock-barber", "acc_barber");
    db.sessions.set("mock-renter", "acc_renter");
    const own = ((await (await call("/customers", {}, "mock-barber")).json()) as { items: { id: string }[] }).items[0];
    expect((await call(`/customers/${own.id}/payments`, {}, "mock-barber")).status).toBe(403);
    // Uno del equipo de renta, al que se le pone un cliente con visitas de varios barberos.
    db.calendar.clients = db.calendar.clients.map((client) => (client.id === "cli_001" ? { ...client, preferredBarberId: "team-30" } : client));
    const { items } = customerAccountsSchema.parse(await (await call("/customers/cli_001/payments", {}, "mock-renter")).json());
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.barberId === "team-30")).toBe(true);
  });
});
