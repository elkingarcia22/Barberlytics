import { db } from "../db";
import type { MockAppointment, MockClient, MockPayment } from "../calendar/seed";
import { memberName } from "../team/seed";
import { ledgerOf } from "./book";
import type { LedgerVisit } from "./visitLedger";

/**
 * Las visitas de antes que enseña la ficha no son citas de la agenda de muestra (ver `visitLedger`), pero sí se cobraron.
 * Aquí se arman como cita cobrada para que su cuenta, su recibo y su devolución funcionen igual que las de la agenda.
 * Lo que les pase después (devoluciones y enlace del recibo) se guarda aparte, por visita.
 */

const PAST_ID = /^vis_(.+)_\d+$/;
const round2 = (value: number): number => Math.round(value * 100) / 100;
const HOUR_MS = 3_600_000;

/** El cobro de una visita de antes, a partir de con qué se pagó. */
function paymentOf(visit: LedgerVisit): MockPayment {
  const paid = (means: string): number => round2((visit.paidWith ?? []).filter((part) => part.means === means).reduce((sum, part) => sum + part.amount, 0));
  const [cash, card, credit, pack, courtesy, gift, online] = ["cash", "card", "credit", "package", "courtesy", "gift", "online"].map(paid);
  const mixed = cash > 0 && card > 0;
  const wallet = { ...(credit > 0 ? { credit } : {}), ...(pack > 0 ? { package: { id: "past", name: visit.service, amount: pack } } : {}), ...(courtesy > 0 ? { courtesy: { name: visit.service, amount: courtesy } } : {}) };
  return {
    method: mixed ? "mixed" : (visit.method ?? "cash"),
    tip: 0,
    tax: 0,
    total: visit.total,
    paidAt: new Date(new Date(visit.start).getTime() + HOUR_MS).toISOString(),
    ...(mixed ? { split: { cash, card } } : {}),
    ...(online > 0 ? { prepaid: online } : {}),
    ...(gift > 0 ? { gift: { code: "", amount: gift } } : {}),
    ...(Object.keys(wallet).length > 0 ? { wallet } : {}),
  };
}

export function pastAppointment(client: MockClient, visit: LedgerVisit): MockAppointment {
  const service = db.services.items.find((item) => item.name === visit.service);
  const barber = db.team.members.find((member) => member.id === visit.barberId);
  const payment = paymentOf(visit);
  return {
    id: visit.id,
    branchId: visit.branchId ?? "ma",
    clientId: client.id,
    barberId: visit.barberId ?? "",
    requestedBarberId: visit.requestedBarberId,
    serviceIds: [service?.id ?? visit.service],
    servicePrices: [visit.total],
    products: [],
    start: visit.start,
    durationMin: service?.durationMin ?? 30,
    status: "paid",
    barberReady: false,
    walkIn: visit.walkIn,
    source: visit.source,
    repeat: "none",
    seriesId: null,
    notes: null,
    createdAt: visit.bookedAt,
    createdBy: visit.source === "online" ? "Reserva en línea" : barber ? memberName(barber) : "Recepción",
    history: [],
    payment,
    online: payment.prepaid ? { reservation: visit.id, method: "card", paid: payment.prepaid, tip: 0, discount: 0 } : null,
    ...db.customers.pastAccounts?.[visit.id],
  };
}

/** La cita cobrada de una visita de antes, por su id; `undefined` si no es una de ellas. */
export function findPastAppointment(id: string): MockAppointment | undefined {
  const clientId = PAST_ID.exec(id)?.[1];
  const client = clientId ? db.calendar.clients.find((item) => item.id === clientId) : undefined;
  const visit = client && ledgerOf(client, new Date()).find((item) => item.id === id && item.status === "completed");
  return client && visit ? pastAppointment(client, visit) : undefined;
}

/** Guarda lo que cambió en una visita de antes: sus devoluciones o el enlace de su recibo. */
export function savePastAppointment({ id, refunds, receiptToken }: Pick<MockAppointment, "id" | "refunds" | "receiptToken">): void {
  db.customers.pastAccounts = { ...db.customers.pastAccounts, [id]: { refunds, receiptToken } };
  db.persist();
}

/** La visita de antes que tiene ese enlace de recibo. */
export function findPastByReceipt(token: string): MockAppointment | undefined {
  const id = Object.entries(db.customers.pastAccounts ?? {}).find(([, saved]) => saved.receiptToken === token)?.[0];
  return id ? findPastAppointment(id) : undefined;
}
