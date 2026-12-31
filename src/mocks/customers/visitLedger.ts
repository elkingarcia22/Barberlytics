import { db } from "../db";
import type { MockAppointment, MockAppointmentSource, MockClient, MockPayment, MockPaymentMethod } from "../calendar/seed";
import type { EngineVisit } from "@/features/customers/engine";
import { importedVisitsOf } from "../transactions/importedSales";
import { hashOf, ticketOf } from "./seed";

/**
 * El historial de visitas de cada cliente para «Clientes 2» (docs/CLIENTES_REDISENO.md §6).
 *
 * La agenda de la demo reparte unas 80 citas al día entre 45 clientes, así que con ella cada uno vendría a
 * diario y el ritmo saldría en cero. Mientras la semilla del calendario no tenga una clientela realista, el
 * historial sale de aquí: fijo por cliente, a partir de cuántas veces vino (`visits`), cada cuánto
 * (`visitEveryDays`) y su barbero preferido, con casos de cada etapa, condición y relación. Lo que se crea de
 * verdad en la app (citas que no salen de la semilla) se suma encima.
 */

export interface LedgerVisit extends EngineVisit {
  id: string;
  service: string;
  total: number;
  /** Cómo llegó la reserva: en línea, desde el mostrador o sin cita. */
  source: MockAppointmentSource;
  /** Cómo pagó; solo las visitas cobradas. */
  method: MockPaymentMethod | null;
  /** Cuándo se reservó (sin cita: el mismo momento). Con él se mide la anticipación y si agendó al salir. */
  bookedAt: string;
  /** Con qué se pagó, parte por parte: los métodos de la caja, la tarjeta de regalo, lo suyo (saldo, paquete, cortesía) y lo pagado en línea. */
  paidWith?: { means: PaidMeans; amount: number }[];
  /** La sede donde fue. Sin él, la del cliente (la de su barbero preferido o su ficha). */
  branchId?: string;
  /** Vino de una venta importada de otro sistema: nadie le mandó encuesta ni la agendó aquí. */
  imported?: boolean;
}

export type PaidMeans = "cash" | "card" | "link" | "transfer" | "gift" | "credit" | "package" | "courtesy" | "online";

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** El desglose de un cobro de la caja: lo que entró por cada vía, sin partes en cero. */
export function paidWithOf(payment: MockPayment): { means: PaidMeans; amount: number }[] {
  const others: { means: PaidMeans; amount: number }[] = [
    { means: "online", amount: payment.prepaid ?? 0 },
    { means: "gift", amount: payment.gift?.amount ?? 0 },
    { means: "credit", amount: payment.wallet?.credit ?? 0 },
    { means: "package", amount: payment.wallet?.package?.amount ?? 0 },
    { means: "courtesy", amount: payment.wallet?.courtesy?.amount ?? 0 },
  ];
  const rest = round2(Math.max(0, payment.total - others.reduce((sum, item) => sum + item.amount, 0)));
  const methods: { means: PaidMeans; amount: number }[] = payment.parts
    ? payment.parts.map((part) => ({ means: part.method, amount: part.amount }))
    : payment.method === "mixed" && payment.split
      ? [
          { means: "cash", amount: payment.split.cash },
          { means: "card", amount: payment.split.card },
        ]
      : [{ means: payment.method === "mixed" ? "card" : payment.method, amount: rest }];
  return [...others, ...methods].filter((item) => item.amount > 0.004);
}

/** Una visita de la semilla antes de saber cómo llegó, cómo pagó y cuándo se reservó. */
type SeedVisit = Omit<LedgerVisit, "source" | "method" | "bookedAt">;

const DAY_MS = 86_400_000;
/** Las citas que genera la semilla llevan la fecha en el id; las creadas en la app, no. */
export const SEEDED_ID = /^apt_\d{8}_/;
const SERVICES = ["Corte clásico", "Corte y barba", "Fade", "Corte clásico", "Diseño de barba"] as const;
/** Veces su ritmo desde la última visita, por caso: la mayoría al día, y alguno de cada condición. */
const RATIO_BY_BUCKET = [0.3, 0.55, 0.8, 0.9, 1.15, 1.6, 2.4, 3.8, 0.45, 1.5] as const;
/**
 * Días desde la última visita para quien vino una o dos veces. Tres de cada diez no volvieron: son la fuga
 * que mide Retención («vinieron una vez y no regresaron»).
 */
const DAYS_BY_BUCKET = [6, 12, 20, 33, 52, 74, 130, 160, 40, 210] as const;

/** Cuántas visitas necesita y uno de cada cuántos se cambió de barbero hace poco. */
const MOVED_ON_MIN_VISITS = 5;
const MOVED_ON_EVERY = 4;

const isBarberMember = (member: (typeof db.team.members)[number]) => member.role === "barbero-comision" || member.role === "barbero-renta" || member.isAlsoBarber === true;

/** Los barberos de la sede, siempre en el mismo orden. */
export function branchBarbers(branchId: string): string[] {
  return db.team.members.filter((member) => isBarberMember(member) && (member.branchIds ?? []).includes(branchId)).map((member) => member.id);
}

/** La sede del cliente: la de su barbero preferido o, si no tiene, la de su ficha. */
export function ledgerBranchOf(client: MockClient, profileBranchId: string): string {
  const preferred = db.team.members.find((member) => member.id === client.preferredBarberId);
  return preferred?.branchIds?.[0] ?? profileBranchId;
}

/** Quién lo pidió y quién lo atendió en la visita `index` (de la más vieja a la más nueva). */
function seatOf(client: MockClient, index: number, count: number, barbers: readonly string[]): Pick<EngineVisit, "preference" | "requestedBarberId" | "barberId" | "walkIn"> {
  const roll = hashOf(client.id, 31 + index) % 100;
  const others = barbers.filter((id) => id !== client.preferredBarberId);
  const other = others[(hashOf(client.id, 7 + index) % Math.max(1, others.length))] ?? client.preferredBarberId ?? barbers[0] ?? null;
  const preferred = client.preferredBarberId;
  if (!preferred || client.type === "walkin") {
    if (index === 0 && roll < 55) return { preference: "none", requestedBarberId: null, barberId: other, walkIn: true };
    if (roll > 88) return { preference: "requested", requestedBarberId: other, barberId: other, walkIn: false };
    return { preference: "none", requestedBarberId: null, barberId: other, walkIn: false };
  }
  // Uno de cada cuatro de los que vienen seguido se cambió hace poco: pidió a otro barbero en sus dos últimas visitas.
  // Es lo que cuenta «Se fueron con otro» en la cartera de Retención.
  const movedOn = count >= MOVED_ON_MIN_VISITS && hashOf(client.id, 11) % MOVED_ON_EVERY === 1 && index >= count - 2 && others.length > 0;
  if (movedOn) {
    const next = others[hashOf(client.id, 9) % others.length];
    return { preference: "requested", requestedBarberId: next, barberId: next, walkIn: false };
  }
  // Algunos empezaron con otro barbero y después se cambiaron al de ahora.
  const switched = hashOf(client.id, 3) % 9 === 4 && index < Math.floor(count / 2);
  if (switched) return { preference: "requested", requestedBarberId: other, barberId: other, walkIn: false };
  if (index === 0 && roll < 40) return { preference: "none", requestedBarberId: null, barberId: preferred, walkIn: true };
  if (roll < 80) return { preference: "requested", requestedBarberId: preferred, barberId: preferred, walkIn: false };
  if (roll < 91) return { preference: "none", requestedBarberId: null, barberId: preferred, walkIn: false };
  if (roll < 96) return { preference: "requested", requestedBarberId: preferred, barberId: other, walkIn: false };
  return { preference: "none", requestedBarberId: null, barberId: other, walkIn: false };
}

/** Días desde su última visita, según su caso. */
function lastAgoOf(client: MockClient, every: number): number {
  const bucket = hashOf(client.id, 13) % 10;
  if (client.visits < 3) return DAYS_BY_BUCKET[bucket];
  return Math.max(1, Math.round(every * RATIO_BY_BUCKET[bucket]) + (hashOf(client.id, 17) % 3));
}

/**
 * La cita por delante, si tiene: casi siempre con su barbero, en los próximos días. Uno de cada cuatro la
 * tiene con otro barbero, que a veces lo atiende por primera vez («nuevo para el barbero»).
 */
function bookedOf(client: MockClient, now: Date, condition: number, barbers: readonly string[]): SeedVisit[] {
  const roll = hashOf(client.id, 23) % 100;
  const chance = client.visits === 0 ? 45 : condition <= 1 ? 50 : condition <= 1.5 ? 30 : 0;
  if (roll >= chance) return [];
  const others = barbers.filter((id) => id !== client.preferredBarberId);
  const withOther = client.visits >= 2 && hashOf(client.id, 29) % 4 === 0 && others.length > 0;
  const barberId = withOther ? others[hashOf(client.id, 41) % others.length] : (client.preferredBarberId ?? barbers[hashOf(client.id, 43) % Math.max(1, barbers.length)] ?? null);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + (roll % 9), 10 + (roll % 8), roll % 2 === 0 ? 0 : 30);
  const requested = client.preferredBarberId !== null && barberId === client.preferredBarberId;
  return [{ id: `vis_${client.id}_next`, start: start.toISOString(), status: "booked", preference: requested ? "requested" : "none", requestedBarberId: requested ? barberId : null, barberId, walkIn: false, service: SERVICES[roll % SERVICES.length], total: ticketOf(client) }];
}

/** Lo que se creó de verdad en la app para este cliente (no lo que generó la semilla). */
function appVisitsOf(client: MockClient, now: Date): LedgerVisit[] {
  return db.calendar.appointments
    // Las de la agenda de muestra entran solo si se cobraron en la caja de la app (su historia dice «paid:…»).
    .filter((item: MockAppointment) => item.clientId === client.id && (!SEEDED_ID.test(item.id) || (item.status === "paid" && item.history.some((step) => step.event.startsWith("paid:")))))
    .flatMap((item): LedgerVisit[] => {
      const future = new Date(item.start).getTime() > now.getTime();
      const status = item.status === "paid" ? "completed" : item.status === "cancelled" ? "cancelled" : item.status === "no_show" || item.status === "missed" ? "noShow" : future ? "booked" : null;
      if (!status) return [];
      return [{ id: item.id, start: item.start, status, preference: item.requestedBarberId ? "requested" : "none", requestedBarberId: item.requestedBarberId, barberId: item.barberId, walkIn: item.walkIn, service: SERVICES[0], total: ticketOf(client), source: item.walkIn ? "walkin" : item.source, method: status === "completed" ? (item.payment?.method ?? null) : null, bookedAt: item.createdAt, branchId: item.branchId, ...(status === "completed" && item.payment ? { paidWith: paidWithOf(item.payment) } : {}) }];
    });
}

/** Todas las visitas del cliente, de la más vieja a la más nueva. */
export function visitLedgerOf(client: MockClient, branchId: string, now: Date = new Date()): LedgerVisit[] {
  const barbers = branchBarbers(branchId);
  const count = client.visits;
  const every = client.visitEveryDays ?? 21 + (hashOf(client.id, 5) % 4) * 7;
  const lastAgo = lastAgoOf(client, every);
  // Unos pocos VIP se fueron una temporada y volvieron hace poco: los «recuperados».
  const wonBack = count >= 5 && hashOf(client.id, 19) % 6 === 1;
  const ticket = ticketOf(client);
  const elsewhere = otherBranchOf(client, branchId, count);
  const visits: SeedVisit[] = [];
  let at = now.getTime() - (wonBack ? Math.max(2, Math.round(every * 0.4)) : lastAgo) * DAY_MS;
  for (let back = count - 1; back >= 0; back--) {
    const seat = seatOf(client, back, count, barbers);
    const day = new Date(at);
    day.setHours(9 + (hashOf(client.id, back) % 9), back % 2 === 0 ? 0 : 30, 0, 0);
    // Algunos clientes pasan de vez en cuando por otra sede: allí los atiende un barbero de esa sede.
    const away = elsewhere && back > 0 && hashOf(client.id, 140 + back) % 100 < AWAY_CHANCE;
    const awaySeat = away && elsewhere ? { preference: "none" as const, requestedBarberId: null, barberId: elsewhere.barbers[hashOf(client.id, 150 + back) % elsewhere.barbers.length], walkIn: false } : null;
    visits.push({ id: `vis_${client.id}_${back}`, start: day.toISOString(), status: "completed", ...(awaySeat ?? seat), service: SERVICES[hashOf(client.id, back + 2) % SERVICES.length], total: ticket, ...(awaySeat && elsewhere ? { branchId: elsewhere.id } : {}) });
    const jitter = 0.85 + (hashOf(client.id, 50 + back) % 31) / 100;
    // Dos de cada cinco tardaron más de 90 días en volver la segunda vez: para Retención, no volvieron a tiempo.
    const slowSecond = back === 1 && hashOf(client.id, 71) % 5 < 2;
    const gap = wonBack && back === count - 1 ? every * 4 : slowSecond ? 95 + (hashOf(client.id, 73) % 50) : every * jitter;
    at -= gap * DAY_MS;
  }
  visits.reverse();
  // Las citas que canceló o a las que no vino, días después de alguna visita.
  const misses = [...Array<"cancelled">(Math.min(client.cancellations, count)).fill("cancelled"), ...Array<"noShow">(Math.min(client.noShows, count)).fill("noShow")];
  const extra = misses.map((status, index): SeedVisit => {
    const anchor = visits[hashOf(client.id, 60 + index) % visits.length];
    const start = new Date(new Date(anchor.start).getTime() - 4 * DAY_MS).toISOString();
    return { ...anchor, id: `vis_${client.id}_m${index}`, start, status };
  });
  // Quien no ha venido solo tiene las citas que de verdad se le agenden (`appVisitsOf`).
  const condition = count >= 3 ? lastAgo / every : lastAgo / 45;
  const seeded = [...visits, ...extra, ...(count > 0 ? bookedOf(client, now, wonBack ? 0.4 : condition, barbers) : [])].sort(byStart);
  return [...withDetails(client, seeded, now), ...appVisitsOf(client, now), ...importedVisitsOf(client.id)].map((visit) => (visit.branchId ? visit : { ...visit, branchId })).sort(byStart);
}

/** Uno de cada cuatro clientes con varias visitas ha ido alguna vez a otra sede; de sus visitas, unas tres de cada diez. */
const AWAY_CLIENTS_EVERY = 4;
const AWAY_CHANCE = 30;
const AWAY_MIN_VISITS = 4;

/** La otra sede a la que va de vez en cuando (con sus barberos), o `null` si siempre va a la suya. */
function otherBranchOf(client: MockClient, branchId: string, count: number): { id: string; barbers: string[] } | null {
  if (count < AWAY_MIN_VISITS || hashOf(client.id, 131) % AWAY_CLIENTS_EVERY !== 0) return null;
  const ids = [...new Set(db.team.members.filter(isBarberMember).flatMap((member) => member.branchIds ?? []))].filter((id) => id !== branchId && branchBarbers(id).length > 0).sort();
  if (ids.length === 0) return null;
  const id = ids[hashOf(client.id, 133) % ids.length];
  return { id, barbers: branchBarbers(id) };
}

const byStart = (a: { start: string }, b: { start: string }) => new Date(a.start).getTime() - new Date(b.start).getTime();
const METHODS: readonly MockPaymentMethod[] = ["card", "cash", "card", "transfer", "link"];
/** De cada cien visitas con cita, cuántas se reservaron al salir de la anterior. */
const REBOOK_CHANCE = 55;
/** De cada cien visitas con cita, cuántas llegaron por la reserva en línea; el resto, desde el mostrador. */
const ONLINE_CHANCE = 45;

/**
 * Con qué pagó una visita de la semilla cuando no fue solo la forma de pago: algunas en línea con anticipo, otras con
 * tarjeta de regalo, saldo a favor, una sesión de paquete o en efectivo y tarjeta. Así «Cómo paga» de la ficha enseña
 * todas las formas, como si las hubiera cobrado la caja. Sin nada de eso, `undefined` (cae a la forma de pago).
 */
function seedPaidWith(clientId: string, index: number, total: number, method: MockPaymentMethod, source: MockAppointmentSource): { means: PaidMeans; amount: number }[] | undefined {
  const roll = hashOf(clientId, 120 + index) % 100;
  const part = (share: number) => round2(total * share);
  const rest = (used: number) => ({ means: method as PaidMeans, amount: round2(total - used) });
  if (source === "online" && roll < 40) return [{ means: "online", amount: part(0.3) }, rest(part(0.3))];
  if (roll < 8) return [{ means: "gift", amount: part(0.5) }, rest(part(0.5))];
  if (roll < 14) return [{ means: "credit", amount: part(0.25) }, rest(part(0.25))];
  if (roll < 19) return [{ means: "package", amount: total }];
  if (roll < 23) return [{ means: "courtesy", amount: total }];
  if (roll < 30) return [{ means: "cash", amount: part(0.4) }, { means: "card", amount: round2(total - part(0.4)) }];
  return undefined;
}

/**
 * Cómo llegó cada visita de la semilla, cómo la pagó y cuándo la reservó, siempre igual para el mismo cliente.
 * Algunas se reservaron al salir de la visita anterior (eso es «vuelve a agendar»); las demás, unos días antes.
 */
function withDetails(client: MockClient, visits: readonly SeedVisit[], now: Date): LedgerVisit[] {
  let previousCompleted: string | null = null;
  const detailed = visits.map((visit, index) => {
    const roll = hashOf(client.id, 80 + index) % 100;
    const start = new Date(visit.start).getTime();
    const source: MockAppointmentSource = visit.walkIn ? "walkin" : roll < ONLINE_CHANCE ? "online" : "internal";
    const rebooked = !visit.walkIn && previousCompleted !== null && hashOf(client.id, 90 + index) % 100 < REBOOK_CHANCE;
    const leadDays = 1 + (hashOf(client.id, 100 + index) % 6);
    const bookedAt = visit.walkIn ? visit.start : rebooked && previousCompleted ? previousCompleted : new Date(Math.min(start - leadDays * DAY_MS, now.getTime())).toISOString();
    const method = visit.status === "completed" ? METHODS[hashOf(client.id, 110 + index) % METHODS.length] : null;
    if (visit.status === "completed") previousCompleted = visit.start;
    const paidWith = method ? seedPaidWith(client.id, index, visit.total, method, source) : undefined;
    return { ...visit, source, method, bookedAt, ...(paidWith ? { paidWith } : {}) };
  });
  return withSomeVariety(detailed);
}

/** Desde cuántas visitas cobradas la ficha enseña siempre más de una forma de pagar. */
const VARIETY_FROM = 4;

/**
 * Quien ha venido varias veces casi nunca paga siempre igual. Si al azar le tocaron solo tarjeta y transferencia, una
 * de sus visitas recientes con tarjeta fue en parte con tarjeta de regalo y otra en efectivo y tarjeta.
 */
function withSomeVariety(visits: LedgerVisit[]): LedgerVisit[] {
  const paid = visits.filter((visit) => visit.status === "completed" && visit.method);
  if (paid.length < VARIETY_FROM || paid.some((visit) => (visit.paidWith ?? []).some((part) => part.means !== visit.method))) return visits;
  // Solo cambian visitas pagadas con tarjeta, para no borrar otra forma que ya tenía (transferencia, enlace…).
  const byCard = paid.filter((visit) => visit.method === "card").reverse();
  const [giftId, splitId] = [byCard[1]?.id ?? byCard[0]?.id, byCard[3]?.id ?? byCard[2]?.id];
  return visits.map((visit) => {
    if (visit.id === giftId && visit.method) return { ...visit, paidWith: [{ means: "gift" as const, amount: round2(visit.total * 0.5) }, { means: visit.method as PaidMeans, amount: round2(visit.total - round2(visit.total * 0.5)) }] };
    if (visit.id === splitId) return { ...visit, paidWith: [{ means: "cash" as const, amount: round2(visit.total * 0.4) }, { means: "card" as const, amount: round2(visit.total - round2(visit.total * 0.4)) }] };
    return visit;
  });
}
