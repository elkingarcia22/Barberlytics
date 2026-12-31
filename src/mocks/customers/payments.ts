import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import type { MockAppointment, MockClient } from "../calendar/seed";
import { mockLatency } from "../latency";
import { allows, forbidden, isBarber, sessionOf, unauthorized } from "../session";
import { fromAppointment, fromImported } from "../transactions/handlers";
import { importedOf } from "../transactions/importedSales";
import { bookClients, ledgerOf } from "./book";
import { isOwnClient } from "./handlers";
import { pastAppointment } from "./pastAccounts";
import { SEEDED_ID } from "./visitLedger";

/** Los pagos de un cliente (docs/API_CONTRACT.md, «Clientes › Pagos»): sus cuentas en las que entró o salió dinero. */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);

/** De la agenda de muestra solo cuenta lo que pasó en la app: lo cobrado en la caja o lo devuelto (ver `visitLedger`). */
const happenedInApp = (item: MockAppointment): boolean => !SEEDED_ID.test(item.id) || (item.refunds ?? []).length > 0 || item.history.some((step) => step.event.startsWith("paid:"));
const movedMoney = (item: MockAppointment): boolean => (item.status === "paid" && item.payment !== null) || (item.online?.paid ?? 0) > 0 || (item.refunds ?? []).length > 0;

export function customerAccounts(client: MockClient, own: string | null = null, now: Date = new Date()) {
  const past = ledgerOf(client, now)
    .filter((visit) => visit.status === "completed" && visit.id.startsWith("vis_"))
    .map((visit) => pastAppointment(client, visit));
  const booked = db.calendar.appointments.filter((item) => item.clientId === client.id && happenedInApp(item) && movedMoney(item));
  const here = [...past, ...booked]
    .filter((item) => own === null || item.barberId === own)
    .map((item) => ({ ...fromAppointment(item), branchId: item.branchId, prepaidAt: (item.online?.paid ?? 0) > 0 ? item.createdAt : null }));
  const imported = importedOf(client.id)
    .filter((sale) => own === null || sale.barberId === own)
    .map((sale) => ({ ...fromImported(sale), branchId: sale.branchId, prepaidAt: null }));
  return [...here, ...imported]
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const customerPaymentsHandlers = [
  http.get(`${BASE}/customers/:id/payments`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!allows(session, "transactions", "view")) return forbidden("Tu rol no ve los pagos.");
    const client = bookClients().find((item) => item.id === params.id);
    if (!client) return HttpResponse.json({ code: "not_found", message: "Ese cliente no existe." }, { status: 404 });
    const own = isBarber(session) ? session.memberId : null;
    if (own !== null && !isOwnClient(client, own)) return forbidden("Ese cliente no es tuyo.");
    return HttpResponse.json({ items: customerAccounts(client, own) });
  }),
];
