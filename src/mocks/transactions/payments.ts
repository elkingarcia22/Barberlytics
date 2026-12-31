import { db } from "../db";
import { appointmentAccount } from "../calendar/account";
import type { MockAppointment, MockHistoryEntry, MockSale } from "../calendar/seed";
import { hashOf } from "../customers/seed";
import type { AccountPayment, AccountStep } from "@/features/transactions/types";

/** Cada pago de una cuenta, con su estado y su referencia, y el recorrido de la cita. */

const round = (value: number): number => Math.round(value * 100) / 100;
const MINUTE_MS = 60_000;
/** Lo que pasa por el procesador: el efectivo no trae referencia y la transferencia trae la que dio el cliente. */
const PROCESSED: ReadonlySet<string> = new Set(["card", "link", "pse", "nequi", "wallet", "shop"]);
/** Una de cada tantas cuentas cobradas con tarjeta tuvo un rechazo antes de pasar: la demo lo necesita para verse. */
const DEMO_DECLINED_EVERY = 19;

/** La referencia que da el procesador; aquí sale del id del pago, siempre la misma. */
const processorReference = (paymentId: string, method: string): string | null => (PROCESSED.has(method) ? `TX-${hashOf(paymentId, 7).toString(16).toUpperCase().padStart(8, "0")}` : null);
const deviceName = (id: string | undefined): string | null => {
  const name = id ? db.settings.lists.devices.find((device) => device.id === id)?.name : null;
  return typeof name === "string" ? name : null;
};

interface CounterCharge {
  method: string;
  amount: number;
  deviceId?: string;
}

/** Lo cobrado en la caja por medio, con propina y recargo; sin lo pagado al reservar ni lo cubierto con lo suyo. */
export function counterCharges(item: MockAppointment): readonly CounterCharge[] {
  const payment = item.payment;
  if (item.status !== "paid" || !payment) return [];
  if (payment.parts && payment.parts.length > 0) return payment.parts;
  if (payment.split) return [{ method: "cash", amount: payment.split.cash }, { method: "card", amount: payment.split.card, deviceId: payment.deviceId }].filter((charge) => charge.amount > 0);
  const own = ownFunds(item).reduce((total, charge) => total + charge.amount, 0);
  const due = appointmentAccount(item).due + (payment.surcharge ?? 0) + (payment.giftSale?.amount ?? 0) + payment.tip - (item.online?.tip ?? 0) - own;
  return due > 0 ? [{ method: payment.method, amount: round(due), deviceId: payment.deviceId }] : [];
}

/** Lo que pagó con lo suyo: tarjeta de regalo, saldo, sesión de paquete o cortesía. */
function ownFunds(item: MockAppointment): readonly { method: string; amount: number; note: string | null }[] {
  const { gift, wallet } = item.payment ?? {};
  return [
    // El código de una tarjeta de regalo vale dinero: solo sus últimos cuatro.
    { method: "gift", amount: gift?.amount ?? 0, note: gift ? `•••• ${gift.code.slice(-4)}` : null },
    { method: "credit", amount: wallet?.credit ?? 0, note: null },
    { method: "package", amount: wallet?.package?.amount ?? 0, note: wallet?.package?.name ?? null },
    { method: "courtesy", amount: wallet?.courtesy?.amount ?? 0, note: wallet?.courtesy?.name ?? null },
  ].filter((charge) => charge.amount > 0);
}

const isCharge = (entry: MockHistoryEntry): boolean => entry.event === "status:paid" || entry.event.startsWith("paid:");
const lastEntry = (item: MockAppointment, matches: (entry: MockHistoryEntry) => boolean): MockHistoryEntry | undefined => [...item.history].reverse().find(matches);

function declinedOf(item: MockAppointment, charges: readonly CounterCharge[], by: string | null): AccountPayment[] {
  const declined = (at: string, amount: number, actor: string | null, index: number): AccountPayment => ({ id: `${item.id}:declined:${index}`, at, kind: "counter", method: "card", amount, status: "declined", note: null, reference: processorReference(`${item.id}:declined:${index}`, "card"), by: actor });
  const recorded = item.failedPayments ?? [];
  if (recorded.length > 0) return recorded.map((attempt, index) => declined(attempt.at, attempt.amount, attempt.by, index));
  const card = item.payment?.method === "card" ? charges.find((charge) => charge.method === "card") : undefined;
  if (!card || !item.payment || hashOf(item.id, 11) % DEMO_DECLINED_EVERY !== 0) return [];
  return [declined(new Date(new Date(item.payment.paidAt).getTime() - 2 * MINUTE_MS).toISOString(), card.amount, by, 0)];
}

/** Lo que se cobró y luego se borró: un renglón por medio, propina incluida, con el motivo. */
const voidedOf = (item: MockAppointment): AccountPayment[] =>
  (item.voidedPayments ?? []).flatMap((voided) =>
    [...new Set(voided.entries.map((entry) => entry.method))].map((method): AccountPayment => {
      const entries = voided.entries.filter((entry) => entry.method === method);
      const id = `${voided.id}:${method}`;
      return { id, at: entries[0].at, kind: "counter", method, amount: round(entries.reduce((total, entry) => total + entry.amount, 0)), status: "voided", note: voided.reason, reference: processorReference(id, method), by: entries[0].by || null };
    })
  );

/** Los pagos de una cita, del más antiguo al más reciente. Las devoluciones van en `refunds`. */
export function paymentsOf(item: MockAppointment): AccountPayment[] {
  const { online, payment } = item;
  const charges = counterCharges(item);
  const by = lastEntry(item, isCharge)?.actor ?? null;
  const prepaid = round((online?.paid ?? 0) + (online?.tip ?? 0));
  const settled = item.status === "paid" && payment ? payment : null;
  const payments: AccountPayment[] = [
    ...(online && prepaid > 0 ? [{ id: `${item.id}:online`, at: item.depositRequest?.paidAt ?? item.createdAt, kind: "online" as const, method: online.method, amount: prepaid, status: "approved" as const, note: null, reference: processorReference(`${item.id}:online`, online.method), by: null }] : []),
    ...voidedOf(item),
    ...declinedOf(item, charges, by),
    ...(settled
      ? [
          ...charges.map(({ method, amount, deviceId }, index): AccountPayment => {
            const id = `${item.id}:charge:${index}`;
            const isTransfer = method === "transfer" && settled.transfer !== undefined;
            return { id, at: settled.paidAt, kind: "counter", method, amount, status: "approved", note: deviceName(deviceId), via: isTransfer ? settled.transfer?.via : undefined, reference: isTransfer ? (settled.transfer?.reference ?? null) : processorReference(id, method), by };
          }),
          ...ownFunds(item).map((own): AccountPayment => ({ id: `${item.id}:${own.method}`, at: settled.paidAt, kind: "own", status: "approved", reference: null, by, ...own })),
        ]
      : []),
  ];
  return payments.sort((a, b) => a.at.localeCompare(b.at));
}

export const paymentsOfSale = (sale: MockSale): AccountPayment[] => [
  { id: `${sale.id}:charge`, at: sale.paidAt, kind: "counter", method: sale.method, amount: sale.total, status: "approved", note: null, reference: processorReference(`${sale.id}:charge`, sale.method), by: sale.by ?? null },
];

/** Hasta dónde llegó la cita según su estado: si se deshizo un paso, no se cuenta. */
const REACHED: Readonly<Partial<Record<MockAppointment["status"], number>>> = { arrived: 1, seated: 2, paid: 3 };
const ENDED: Readonly<Partial<Record<MockAppointment["status"], AccountStep["kind"]>>> = { cancelled: "cancelled", no_show: "noShow", missed: "missed" };

/** Cuándo se agendó, si se movió, cuándo llegó, pasó a la silla y cerró, y quién lo registró. */
export function stepsOf(item: MockAppointment): AccountStep[] {
  const reached = REACHED[item.status] ?? 0;
  const step = (kind: AccountStep["kind"], entry: MockHistoryEntry | undefined): AccountStep[] => (entry ? [{ kind, at: entry.at, by: entry.actor }] : []);
  const ended = ENDED[item.status];
  const endedEntry = ended && lastEntry(item, (entry) => entry.event === `status:${item.status}`);
  return [
    // Sin cita previa no hubo agenda: su recorrido empieza al llegar.
    ...(item.walkIn ? [] : [{ kind: "booked" as const, at: item.createdAt, by: item.createdBy }]),
    ...item.history.filter((entry) => entry.event.startsWith("moved:")).map((entry): AccountStep => ({ kind: "moved", at: entry.at, by: entry.actor, from: entry.change?.from, to: entry.change?.to ?? entry.event.slice("moved:".length) })),
    ...(reached >= 1 ? step("arrived", lastEntry(item, (entry) => entry.event === "status:arrived")) : []),
    ...(reached >= 2 ? step("seated", lastEntry(item, (entry) => entry.event === "status:seated")) : []),
    ...(reached >= 3 ? step("closed", lastEntry(item, isCharge)) : []),
    ...(ended ? [{ kind: ended, at: endedEntry?.at ?? null, by: endedEntry?.actor ?? null }] : []),
  ];
}
