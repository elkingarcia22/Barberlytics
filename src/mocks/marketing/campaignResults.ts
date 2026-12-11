import { db } from "../db";
import { WALK_IN_CLIENT, type MockClient } from "../calendar/seed";
import { profileOf } from "../customers/handlers";
import { ledgerOf } from "../customers/book";
import { shopEscalation } from "../customers/escalation";
import { clientStateOf, type ClientStage } from "@/features/customers/engine";
import { EMPTY_FILTERS } from "@/features/customers/groupFilter";
import { hashOf, type MockCampaign, type MockCampaignOutcome } from "../customers/seed";
import type { MockOutboxMessage } from "../booking/state";

/**
 * Lo que dejó cada campaña, persona por persona y día por día (docs/API_CONTRACT.md, «Clientes › Grupos y
 * campañas»). Una persona pasa por: le llegó (o no, y por qué) → respondió → reservó en los 14 días → vino y pagó.
 *
 * De dónde sale cada cosa: el mensaje, de la cola (`outbox`); la reserva y lo cobrado, de las citas que el cliente
 * creó dentro de la ventana; el cupón, de sus usos. Las campañas de demostración cuentan solo lo que traen
 * (`outcomes`): la agenda de demostración se arma alrededor de hoy y no tiene historia, la misma razón por la que
 * el ritmo de los clientes sale de `visitLedger`.
 */

export const RESULT_WINDOW_DAYS = 14;
const DAY_MS = 86_400_000;
const round2 = (value: number) => Math.round(value * 100) / 100;

export type RecipientMessage = "scheduled" | "sent" | "failed" | "cancelled";

export interface CampaignRecipient {
  clientId: string;
  name: string;
  avatarUrl: string | null;
  message: RecipientMessage;
  /** Por qué WhatsApp no lo entregó, con `failed`. */
  failReason: string | null;
  sentAt: string | null;
  repliedAt: string | null;
  reply: string | null;
  /** La primera cita que pidió dentro de la ventana. */
  bookedAt: string | null;
  bookings: number;
  /** Ya vino y pagó alguna de esas citas. */
  paid: boolean;
  revenue: number;
  couponUsed: boolean;
  /** Según su ritmo el día del envío, le tocaba volver en esos 14 días. */
  due: boolean;
  /** Su etapa el día del envío. */
  stage: ClientStage;
}

export type CampaignPhase = "scheduled" | "running" | "finished" | "cancelled";

/** Tarde hasta media vez su ritmo todavía cuenta como «le tocaba»: suele volver solo. */
const DUE_LATE_SHARE = 0.5;
const rhythmCache = new Map<string, { due: boolean; stage: ClientStage }>();

/** Su ritmo y su etapa el día del envío, con las visitas que tenía hasta entonces. */
export function rhythmAt(client: MockClient, sendAt: string, now = new Date()): { due: boolean; stage: ClientStage } {
  const key = `${client.id}|${sendAt}|${now.toDateString()}`;
  const cached = rhythmCache.get(key);
  if (cached) return cached;
  const start = Date.parse(sendAt);
  const before = ledgerOf(client, now).filter((visit) => Date.parse(visit.start) < start);
  const state = clientStateOf(before, new Date(start), shopEscalation());
  let due = false;
  if (state.rhythmDays !== null && state.lastVisitAt !== null) {
    const next = Date.parse(state.lastVisitAt) + state.rhythmDays * DAY_MS;
    due = next <= start + RESULT_WINDOW_DAYS * DAY_MS && next >= start - state.rhythmDays * DUE_LATE_SHARE * DAY_MS;
  }
  const result = { due, stage: state.stage };
  rhythmCache.set(key, result);
  return result;
}

const clientById = (id: string): MockClient | undefined => db.calendar.clients.find((client) => client.id === id);

/** El mensaje de esa persona: el de la cola o, en las de demostración, el que se deduce de lo que pasó y la hora. */
function messageOf(campaign: MockCampaign, clientId: string, queued: MockOutboxMessage | undefined, now: Date): Pick<CampaignRecipient, "message" | "failReason" | "sentAt"> {
  if (queued) return { message: queued.status, failReason: queued.status === "failed" ? (queued.error ?? null) : null, sentAt: queued.status === "sent" ? (queued.sentAt ?? queued.sendAt) : null };
  const outcome = campaign.outcomes?.[clientId];
  if (campaign.status === "cancelled") return { message: "cancelled", failReason: null, sentAt: null };
  if (Date.parse(campaign.sendAt) > now.getTime()) return { message: "scheduled", failReason: null, sentAt: null };
  if (outcome?.failReason) return { message: "failed", failReason: outcome.failReason, sentAt: null };
  return { message: "sent", failReason: null, sentAt: campaign.sendAt };
}

/** Cada persona de la campaña con lo que pasó, en el orden en que se eligieron. */
export function recipientsOf(campaign: MockCampaign, now = new Date()): CampaignRecipient[] {
  const start = Date.parse(campaign.sendAt);
  const end = start + RESULT_WINDOW_DAYS * DAY_MS;
  const inWindow = (iso: string) => Date.parse(iso) >= start && Date.parse(iso) <= end;
  const demo = campaign.outcomes !== undefined;
  const queued = new Map((db.booking.outbox ?? []).filter((item) => item.campaignId === campaign.id).map((item) => [item.clientId, item]));
  return campaign.recipients.map((clientId) => {
    const client = clientById(clientId);
    const outcome: MockCampaignOutcome = campaign.outcomes?.[clientId] ?? {};
    // Las de demostración cuentan solo lo suyo: la agenda de demostración se arma cerca de hoy y no dice qué trajo el mensaje.
    const booked = (demo ? [] : db.calendar.appointments).filter((item) => item.clientId === clientId && item.status !== "cancelled" && inWindow(item.createdAt)).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    const paidReal = booked.filter((item) => item.status === "paid");
    const realRevenue = paidReal.reduce((sum, item) => sum + (item.payment ? item.payment.total - item.payment.tip : 0), 0);
    const demoBooked = booked.length === 0 && outcome.bookedAt !== undefined && inWindow(outcome.bookedAt);
    const demoPaid = demoBooked && outcome.paidAt !== undefined && Date.parse(outcome.paidAt) <= now.getTime();
    const couponUsed = campaign.couponCode !== null && ((db.booking.couponRedemptions ?? []).some((item) => item.code === campaign.couponCode && item.clientId === clientId && inWindow(item.at)) || (demoPaid && outcome.couponUsed === true));
    const replied = outcome.repliedAt !== undefined && Date.parse(outcome.repliedAt) <= now.getTime();
    return {
      clientId,
      name: client?.name ?? "—",
      avatarUrl: client?.avatarUrl ?? null,
      ...messageOf(campaign, clientId, queued.get(clientId), now),
      repliedAt: replied ? (outcome.repliedAt ?? null) : null,
      reply: replied ? (outcome.reply ?? null) : null,
      bookedAt: booked[0]?.createdAt ?? (demoBooked ? (outcome.bookedAt ?? null) : null),
      bookings: booked.length > 0 ? booked.length : demoBooked ? 1 : 0,
      paid: paidReal.length > 0 || demoPaid,
      revenue: round2(paidReal.length > 0 ? realRevenue : demoPaid ? (outcome.revenue ?? 0) : 0),
      couponUsed,
      ...(client ? rhythmAt(client, campaign.sendAt, now) : { due: false, stage: "new" as ClientStage }),
    };
  });
}

/** En qué va: programada (aún no sale), midiendo (dentro de los 14 días), terminada o cancelada. */
export function phaseOf(campaign: MockCampaign, now = new Date()): { phase: CampaignPhase; windowDay: number } {
  const start = Date.parse(campaign.sendAt);
  const day = Math.floor((now.getTime() - start) / DAY_MS) + 1;
  if (campaign.status === "cancelled") return { phase: "cancelled", windowDay: Math.max(0, Math.min(day, RESULT_WINDOW_DAYS)) };
  if (start > now.getTime()) return { phase: "scheduled", windowDay: 0 };
  if (day <= RESULT_WINDOW_DAYS) return { phase: "running", windowDay: day };
  return { phase: "finished", windowDay: RESULT_WINDOW_DAYS };
}

/** Los resultados de una campaña: lo enviado, quién reservó en 14 días, lo cobrado, el uso del cupón y el retorno. */
export function resultsOf(campaign: MockCampaign, now = new Date()) {
  const people = recipientsOf(campaign, now);
  const count = (status: RecipientMessage) => people.filter((item) => item.message === status).length;
  const revenue = round2(people.reduce((sum, item) => sum + item.revenue, 0));
  return {
    sent: count("sent"),
    scheduled: count("scheduled"),
    failed: count("failed"),
    cancelled: count("cancelled"),
    replied: people.filter((item) => item.repliedAt !== null).length,
    bookedClients: people.filter((item) => item.bookedAt !== null).length,
    bookings: people.reduce((sum, item) => sum + item.bookings, 0),
    paidClients: people.filter((item) => item.paid).length,
    revenue,
    couponUses: people.filter((item) => item.couponUsed).length,
    /** A quienes les llegó y según su ritmo ya les tocaba volver en la ventana. */
    dueClients: people.filter((item) => item.message === "sent" && item.due).length,
    /** Reservaron sin que les tocara: lo que la campaña trajo de más. */
    extraClients: people.filter((item) => item.bookedAt !== null && !item.due).length,
    cost: campaign.estimatedCost,
    /** Lo cobrado por cada peso gastado; `null` sin costo. */
    roi: campaign.estimatedCost > 0 ? round2(revenue / campaign.estimatedCost) : null,
    /** Aún dentro de la ventana de 14 días: la cifra puede crecer. */
    open: now.getTime() < Date.parse(campaign.sendAt) + RESULT_WINDOW_DAYS * DAY_MS,
  };
}

/** Cuántas personas reservaron cada día de la ventana (día 1 = el del envío); los días que aún no llegan no van. */
export function daysOf(people: readonly CampaignRecipient[], campaign: MockCampaign, now = new Date()): { day: number; booked: number }[] {
  const { phase, windowDay } = phaseOf(campaign, now);
  if (phase === "scheduled") return [];
  const start = Date.parse(campaign.sendAt);
  const days = Array.from({ length: windowDay }, (_, index) => ({ day: index + 1, booked: 0 }));
  for (const person of people) {
    if (person.bookedAt === null) continue;
    const index = Math.floor((Date.parse(person.bookedAt) - start) / DAY_MS);
    if (days[index]) days[index] = { ...days[index], booked: days[index].booked + 1 };
  }
  return days;
}

/* --- Campañas de demostración --- */

const REPLIES_BOOKED = ["¡Listo! Ya reservé", "Gracias, el sábado voy", "Perfecto, agendo para el viernes"];
const REPLIES_OPEN = ["¿Tienen algo el domingo?", "Esta semana no puedo, la próxima sí", "¿El cupón sirve para la barba?", "Gracias, lo tengo en cuenta"];
const FAIL_REASONS = ["El número no tiene WhatsApp", "WhatsApp no lo entregó (número inactivo)"];

interface DemoSpec {
  id: string;
  name: string;
  body: string;
  couponCode: string | null;
  /** Días desde el envío (negativo: todavía no sale). */
  daysAgo: number;
  size: number;
  salt: number;
  /** De cada 100: cuántos responden sin reservar y cuántos mensajes fallan (quién reserva lo dice su agenda). */
  replyPct: number;
  failPct: number;
  excluded: MockCampaign["excluded"];
}

const DEMO: readonly DemoSpec[] = [
  { id: "cmp_demo_vuelve", name: "Te extrañamos", body: "Hola {nombre}, hace rato no te vemos. Esta semana tienes 15 % con {cupon}. Reserva cuando quieras.", couponCode: "FAMILIA15", daysAgo: 27, size: 42, salt: 11, replyPct: 38, failPct: 5, excluded: { noConsent: 9, noPhone: 2, promoCap: 1, blocked: 0 } },
  { id: "cmp_demo_vip", name: "VIP: fin de año", body: "Hola {nombre}, como cliente VIP te guardamos un turno antes de las fiestas. Responde y te lo agendamos.", couponCode: null, daysAgo: 19, size: 30, salt: 23, replyPct: 20, failPct: 3, excluded: { noConsent: 6, noPhone: 0, promoCap: 2, blocked: 1 } },
  { id: "cmp_demo_perdidos", name: "Los que no volvieron", body: "Hola {nombre}, ¿todo bien? Te esperamos de vuelta: con {cupon} tienes 5 USD menos en tu próximo corte.", couponCode: "BARBER5", daysAgo: 5, size: 45, salt: 37, replyPct: 30, failPct: 4, excluded: { noConsent: 14, noPhone: 3, promoCap: 0, blocked: 2 } },
  { id: "cmp_demo_navidad", name: "Diciembre: agenda abierta", body: "Hola {nombre}, ya abrimos la agenda de diciembre. Los sábados se llenan rápido: reserva el tuyo.", couponCode: null, daysAgo: -3, size: 50, salt: 51, replyPct: 0, failPct: 0, excluded: { noConsent: 11, noPhone: 1, promoCap: 4, blocked: 0 } },
];

const COST_PER_MESSAGE = 0.025;
/** Sube cuando cambia cómo se arman las campañas de demostración: las guardadas de antes se rehacen. */
const DEMO_SEED = 2;
const iso = (ms: number) => new Date(ms).toISOString();

function demoCampaign(spec: DemoSpec, pool: readonly MockClient[], now: Date): MockCampaign {
  const sendAt = new Date(now.getTime() - spec.daysAgo * DAY_MS);
  sendAt.setHours(10, 0, 0, 0);
  const start = sendAt.getTime();
  const elapsed = Math.max(0, Math.min(RESULT_WINDOW_DAYS, (now.getTime() - start) / DAY_MS));
  const chosen = [...pool].sort((a, b) => hashOf(a.id, spec.salt) - hashOf(b.id, spec.salt)).slice(0, spec.size);
  const outcomes: Record<string, MockCampaignOutcome> = {};
  chosen.forEach((client, index) => {
    const roll = hashOf(client.id, spec.salt + 1) % 100;
    if (roll < spec.failPct) {
      outcomes[client.id] = { failReason: FAIL_REASONS[index % FAIL_REASONS.length] };
      return;
    }
    // Reservó si su agenda tiene una cita decidida dentro de la ventana: la misma que la ficha marca como traída.
    const visit = ledgerOf(client, now)
      .filter((item) => item.status !== "cancelled")
      .map((item) => ({ item, decided: Date.parse(item.walkIn ? item.start : item.bookedAt) }))
      .filter(({ decided }) => decided >= start && decided <= Math.min(start + RESULT_WINDOW_DAYS * DAY_MS, now.getTime()))
      .sort((a, b) => a.decided - b.decided)[0];
    const books = visit !== undefined;
    const replies = books ? roll % 2 === 0 : roll < spec.failPct + spec.replyPct;
    const outcome: MockCampaignOutcome = {};
    if (replies) {
      const replyAt = books ? Math.max(start + 3_600_000, (visit?.decided ?? start) - 3_600_000) : start + Math.min(index % 5, Math.max(0, elapsed - 0.2)) * DAY_MS + 2 * 3_600_000;
      outcome.repliedAt = iso(replyAt);
      outcome.reply = books ? REPLIES_BOOKED[index % REPLIES_BOOKED.length] : REPLIES_OPEN[index % REPLIES_OPEN.length];
    }
    if (visit) {
      outcome.bookedAt = iso(visit.decided);
      if (visit.item.status === "completed" && Date.parse(visit.item.start) < now.getTime()) {
        outcome.paidAt = visit.item.start;
        outcome.revenue = visit.item.total;
        outcome.couponUsed = spec.couponCode !== null && roll % 3 !== 0;
      }
    }
    outcomes[client.id] = outcome;
  });
  return {
    id: spec.id,
    name: spec.name,
    groupId: null,
    filters: EMPTY_FILTERS,
    body: spec.body,
    couponCode: spec.couponCode,
    createdAt: iso(start - DAY_MS),
    by: "Carolina Vargas",
    sendAt: sendAt.toISOString(),
    recipients: chosen.map((client) => client.id),
    excluded: spec.excluded,
    estimatedCost: round2(chosen.length * COST_PER_MESSAGE),
    status: "scheduled",
    outcomes,
    demoSeed: DEMO_SEED,
  };
}

/**
 * Las campañas guardadas; la primera vez, cuatro de demostración —una buena y una floja ya terminadas, una
 * midiendo y una programada—, para que la pestaña no arranque vacía. No pasan por la cola de mensajes: así no
 * cuentan para el tope mensual de quien las «recibió».
 */
export function storedCampaigns(now = new Date()): MockCampaign[] {
  const current = db.customers.campaigns;
  const stale = current?.some((campaign) => campaign.id.startsWith("cmp_demo_") && campaign.demoSeed !== DEMO_SEED);
  if (current && !stale) return current;
  const pool = db.calendar.clients.filter((client) => client.id !== WALK_IN_CLIENT.id && !profileOf(client).deleted && !profileOf(client).blocked && client.phone);
  const seeded = DEMO.map((spec) => demoCampaign(spec, pool, now));
  // Las de demostración se rehacen; las que creó el usuario se quedan.
  const next = [...(current ?? []).filter((campaign) => !campaign.id.startsWith("cmp_demo_")), ...seeded];
  db.customers = { ...db.customers, campaigns: next };
  return next;
}

/* --- Lo que funcionó --- */

export interface RateRow {
  delivered: number;
  booked: number;
  extra: number;
}

const emptyRate = (): RateRow => ({ delivered: 0, booked: 0, extra: 0 });
const add = (row: RateRow, person: CampaignRecipient): RateRow => ({ delivered: row.delivered + 1, booked: row.booked + (person.bookedAt !== null ? 1 : 0), extra: row.extra + (person.bookedAt !== null && !person.due ? 1 : 0) });

/**
 * Lo que dejan ver todas las campañas que ya salieron juntas: cómo respondió cada etapa, si el cupón movió la aguja
 * y cuánto reservan los que ya les tocaba frente a los que no. Solo cuenta a quienes les llegó el mensaje.
 */
export function insightsOf(campaigns: readonly MockCampaign[], now = new Date()) {
  const byStage = new Map<ClientStage, RateRow>();
  let withCoupon = emptyRate();
  let withoutCoupon = emptyRate();
  let due = emptyRate();
  let notDue = emptyRate();
  for (const campaign of campaigns) {
    const { phase } = phaseOf(campaign, now);
    if (phase !== "running" && phase !== "finished") continue;
    for (const person of recipientsOf(campaign, now)) {
      if (person.message !== "sent") continue;
      byStage.set(person.stage, add(byStage.get(person.stage) ?? emptyRate(), person));
      if (campaign.couponCode) withCoupon = add(withCoupon, person);
      else withoutCoupon = add(withoutCoupon, person);
      if (person.due) due = add(due, person);
      else notDue = add(notDue, person);
    }
  }
  return {
    byStage: [...byStage.entries()].map(([stage, row]) => ({ stage, ...row })).sort((a, b) => b.delivered - a.delivered),
    coupon: { with: withCoupon, without: withoutCoupon },
    rhythm: { due, notDue },
  };
}
