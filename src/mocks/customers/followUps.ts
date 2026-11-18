import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import { forbidden, isBarber, isManager, sessionOf, unauthorized, type MockSession } from "../session";
import type { MockClient } from "../calendar/seed";
import { memberName } from "../team/seed";
import { branchSendPlace, promoWindowOf } from "../settings/branchRules";
import { nextPromoSlot } from "@/features/legal/sendWindow";
import { DEFAULT_FOLLOW_UP_RULES, RESULTS_WINDOW_DAYS, keepsBooked, missesIn, otherReasonOf, returnedAfter, assigneeOf, channelOf, followUpReasonOf, isHeldOut, leftOutReasonOf, type FollowUpAssignee, type FollowUpChannel, type FollowUpReason, type FollowUpRules, type LeftOutReason } from "@/features/customers/engine";
import { barbersList, bookClients, ledgerOf, rowOf, type BookRow } from "./book";
import { profileOf } from "./handlers";
import { promoNear } from "./promoCap";
import { nextVisitOf } from "./rhythm";
import { automationRules } from "../marketing/automations";
import { daysToBirthday } from "@/features/customers/groupFilter";

/**
 * El seguimiento de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.2): la cola de quién pasó su ventana y no
 * tiene cita, a quién se deja fuera y por qué, la tanda que aprueba el dueño (mensajes en nombre del barbero
 * o llamadas cuando no se le puede escribir), el grupo de control, las pausas y lo que se habló con cada
 * cliente. Ver docs/API_CONTRACT.md, «Clientes 2».
 */

const BASE = "*/api";
const LATENCY_MS = 200;

export type CallOutcome = "booked" | "noAnswer" | "declined" | "later";
const CALL_OUTCOMES: readonly CallOutcome[] = ["booked", "noAnswer", "declined", "later"];

export interface MockFollowUpCase {
  clientId: string;
  /** `calling`: la tanda lo dejó como llamada pendiente. Sin estado: solo guarda la pausa. */
  status: "calling" | null;
  reason: FollowUpReason | null;
  batchId: string | null;
  openedAt: string;
  pausedUntil: string | null;
  pausedBy: string | null;
}

export interface MockFollowUpContact {
  id: string;
  clientId: string;
  at: string;
  channel: "whatsapp" | "call";
  /** `sent`: el mensaje salió a la cola; `heldOut`: se apartó para medir y no se le escribió. */
  outcome: "sent" | "heldOut" | CallOutcome;
  by: string;
  reason: FollowUpReason | null;
  batchId: string | null;
  body?: string;
}

export interface MockFollowUpBatch {
  id: string;
  at: string;
  by: string;
  sent: number;
  calls: number;
  heldOut: number;
}

export interface MockFollowUpState {
  cases: Record<string, MockFollowUpCase>;
  contacts: MockFollowUpContact[];
  batches: MockFollowUpBatch[];
  rules?: FollowUpRules;
}

const stateOf = (): MockFollowUpState => {
  const current = db.customers.followUps;
  if (current) return current;
  const fresh: MockFollowUpState = { cases: {}, contacts: [], batches: [] };
  db.customers = { ...db.customers, followUps: fresh };
  return fresh;
};

const save = (next: MockFollowUpState) => {
  db.customers = { ...db.customers, followUps: next };
  db.persist();
};

export const followUpRules = (): FollowUpRules => ({ ...DEFAULT_FOLLOW_UP_RULES, ...stateOf().rules });

const shopName = (): string => ((db.settings.sections.company as { name?: string } | undefined)?.name ?? "").trim() || "la barbería";

/** Lo que se habló con un cliente, de lo más nuevo a lo más viejo. */
export const contactsOf = (clientId: string): MockFollowUpContact[] => stateOf().contacts.filter((item) => item.clientId === clientId);
export const caseOf = (clientId: string): MockFollowUpCase | null => stateOf().cases[clientId] ?? null;

/** El último contacto que cuenta para la espera entre mensajes: lo de esta cola o cualquier otra promoción. */
function lastContactAt(clientId: string, now: Date): string | null {
  const own = contactsOf(clientId).find((item) => item.outcome !== "heldOut")?.at ?? null;
  const promo = promoNear(clientId, now)?.sendAt ?? null;
  if (!own) return promo;
  if (!promo) return own;
  return new Date(own).getTime() > new Date(promo).getTime() ? own : promo;
}

/** Mensajes de seguimiento que salieron desde su última visita: tras los que diga la regla, se le llama. */
const attemptsOf = (clientId: string, lastVisitAt: string | null) => contactsOf(clientId).filter((item) => item.channel === "whatsapp" && item.outcome === "sent" && (lastVisitAt === null || new Date(item.at).getTime() > new Date(lastVisitAt).getTime())).length;

interface QueueItem {
  clientId: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  branchId: string;
  stage: BookRow["state"]["stage"];
  reason: FollowUpReason;
  channel: FollowUpChannel;
  assignee: FollowUpAssignee;
  lastVisitAt: string | null;
  expectedAt: string | null;
  rhythmDays: number | null;
  completedVisits: number;
  attempts: number;
  /** Faltas (no vino o canceló) en los últimos 60 días: lo que hace a alguien «falla seguido». */
  misses: number;
  /** Lo que deja una visita suya; `null` para el barbero (nunca ve dinero en el seguimiento). */
  ticket: number | null;
  offer: { start: string; barberId: string; branchId: string } | null;
  consent: boolean;
}

interface LeftOutItem {
  clientId: string;
  name: string;
  reason: LeftOutReason;
  followReason: FollowUpReason;
  until: string | null;
}

interface CallItem extends QueueItem {
  openedAt: string;
}

interface Built {
  client: MockClient;
  row: BookRow;
  item: QueueItem | null;
  leftOut: LeftOutItem | null;
  call: CallItem | null;
}

/**
 * Si se le escribe o se le llama. Al que falla seguido siempre se le llama (confirmar la cita, pedir anticipo); el
 * saludo de cumpleaños no necesita hueco que ofrecer; los demás, sin hueco, tampoco reciben la plantilla.
 */
function channelFor(reason: FollowUpReason | null, input: { consent: boolean; hasPhone: boolean; attempts: number; attemptsBeforeCall: number; hasOffer: boolean }): FollowUpChannel {
  if (reason === "unreliable") return "call";
  if (reason === "birthday") return input.consent && input.hasPhone ? "message" : "call";
  return input.hasOffer ? channelOf(input) : "call";
}

function build(client: MockClient, now: Date, rules: FollowUpRules, showMoney: boolean): Built {
  const visits = ledgerOf(client, now);
  const row = rowOf(client, visits, now);
  const profile = profileOf(client);
  const reason = followUpReasonOf(row.state, rules) ?? otherReasonOf({ state: row.state, visits, birthdayInDays: daysToBirthday(profile.birthDate, now), rules, now });
  const open = caseOf(client.id);
  const empty: Built = { client, row, item: null, leftOut: null, call: null };
  if (!reason && open?.status !== "calling") return empty;
  // El hueco, con quien firma si puede: «tengo libre…» tiene que ser verdad.
  const assignee = assigneeOf(row.state);
  const options = nextVisitOf(client)?.options ?? [];
  const offer = options.find((option) => option.barberId === assignee.barberId) ?? options[0] ?? null;
  const attempts = attemptsOf(client.id, row.state.lastVisitAt);
  const consent = profile.marketingConsent?.accepted === true;
  const item: QueueItem = {
    clientId: client.id,
    name: client.name,
    phone: client.phone,
    avatarUrl: client.avatarUrl ?? null,
    branchId: row.branchId,
    stage: row.state.stage,
    reason: reason ?? open?.reason ?? "late",
    channel: channelFor(reason, { consent, hasPhone: Boolean(client.phone), attempts, attemptsBeforeCall: rules.attemptsBeforeCall, hasOffer: offer !== null }),
    assignee,
    lastVisitAt: row.state.lastVisitAt,
    expectedAt: row.state.condition?.expectedAt ?? null,
    rhythmDays: row.state.rhythmDays,
    completedVisits: row.state.completedVisits,
    attempts,
    misses: missesIn(visits, now),
    ticket: showMoney && row.state.completedVisits > 0 ? Math.round(row.ltv / row.state.completedVisits) : null,
    offer: offer ? { start: offer.start, barberId: offer.barberId, branchId: row.branchId } : null,
    consent,
  };
  if (open?.status === "calling") return { ...empty, call: { ...item, channel: "call", openedAt: open.openedAt } };
  const heldOutAt = contactsOf(client.id).find((item) => item.outcome === "heldOut")?.at ?? null;
  const left =
    leftOutReasonOf({ state: row.state, blocked: row.restrictions.includes("blocked"), pausedUntil: open?.pausedUntil ?? null, lastContactAt: lastContactAt(client.id, now), heldOutAt, ignoreBooking: keepsBooked(item.reason), now, waitDays: rules.waitDays }) ??
    // Felicitar es promoción: sin permiso no; y si ya lo hace el mensaje automático, no dos veces.
    (item.reason === "birthday" ? (automationRules().birthday.enabled ? "automatic" : !consent ? "noConsent" : null) : null);
  if (left) {
    const until = left === "paused" ? (open?.pausedUntil ?? null) : left === "booked" ? (row.state.nextAppointment?.start ?? null) : left === "heldOut" && heldOutAt ? new Date(new Date(heldOutAt).getTime() + rules.waitDays * 86_400_000).toISOString() : null;
    return { ...empty, leftOut: { clientId: client.id, name: client.name, reason: left, followReason: item.reason, until } };
  }
  return { ...empty, item };
}

/** Lo que le toca a cada quien: el barbero, lo suyo (sus clientes ganados o los que lo prefieren); los demás, todo. */
function visibleTo(session: MockSession, built: Built): boolean {
  if (!isBarber(session)) return true;
  return built.row.state.relationship.barberId === session.memberId || built.row.preferredBarberId === session.memberId;
}

const byReason: Readonly<Record<FollowUpReason, number>> = { slipping: 0, late: 1, noSecond: 2, lost: 3, unreliable: 4, birthday: 5 };

function queueFor(session: MockSession, now: Date) {
  const rules = followUpRules();
  const all = bookClients()
    .map((client) => build(client, now, rules, !isBarber(session)))
    .filter((built) => visibleTo(session, built));
  const order = (a: QueueItem, b: QueueItem) => byReason[a.reason] - byReason[b.reason] || a.name.localeCompare(b.name, "es");
  return {
    items: all.flatMap((built) => (built.item ? [built.item] : [])).sort(order),
    calls: all.flatMap((built) => (built.call ? [built.call] : [])).sort(order),
    leftOut: all.flatMap((built) => (built.leftOut ? [built.leftOut] : [])).sort((a, b) => a.name.localeCompare(b.name, "es")),
    rules,
  };
}

const nameOfMember = (id: string | null) => {
  const member = db.team.members.find((item) => item.id === id);
  return member ? memberName(member) : null;
};

function readRules(input: unknown): FollowUpRules | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const rules: FollowUpRules = {
    sender: value.sender === "shop" ? "shop" : "barber",
    includeSlipping: value.includeSlipping !== false,
    includeLost: value.includeLost !== false,
    waitDays: value.waitDays === 14 || value.waitDays === 45 ? value.waitDays : 30,
    attemptsBeforeCall: value.attemptsBeforeCall === 1 || value.attemptsBeforeCall === 3 ? value.attemptsBeforeCall : 2,
    holdout: value.holdout !== false,
    includeUnreliable: value.includeUnreliable !== false,
    includeBirthday: value.includeBirthday !== false,
  };
  return rules;
}

const notFound = () => HttpResponse.json({ code: "not_found", message: "Ese cliente no existe." }, { status: 404 });

export const followUpHandlers = [
  http.get(`${BASE}/customers-v2/follow-ups`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const branchId = new URL(request.url).searchParams.get("branchId") ?? "ma";
    const queue = queueFor(session, new Date());
    return HttpResponse.json({ ...queue, shopName: shopName(), barbers: barbersList(), lastBatch: stateOf().batches[0] ?? null, window: promoWindowOf(branchId), canApprove: isManager(session) });
  }),

  /**
   * Aprobar la tanda (dueño o administrador): a cada elegido que sigue en la cola se le escribe en nombre de su
   * barbero o, si no se puede, queda como llamada. Uno de cada cinco parecidos se aparta para medir.
   */
  http.post(`${BASE}/customers-v2/follow-ups/batch`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("La tanda la aprueba el dueño o el administrador.");
    const input = (await request.json().catch(() => null)) as { items?: unknown } | null;
    const wanted = new Map<string, string>();
    for (const entry of Array.isArray(input?.items) ? input.items : []) {
      const { clientId, body } = (entry ?? {}) as { clientId?: unknown; body?: unknown };
      if (typeof clientId === "string") wanted.set(clientId, typeof body === "string" ? body.slice(0, 1000) : "");
    }
    if (wanted.size === 0) return HttpResponse.json({ code: "validation", message: "Elige al menos un cliente." }, { status: 422 });
    const now = new Date();
    const at = now.toISOString();
    const rules = followUpRules();
    const { items } = queueFor(session, now);
    const batchId = `fub_${now.getTime().toString(36)}`;
    const state = stateOf();
    const cases = { ...state.cases };
    const contacts: MockFollowUpContact[] = [];
    const outbox = [...(db.booking.outbox ?? [])];
    const skipped = [...wanted.keys()].filter((id) => !items.some((item) => item.clientId === id)).map((clientId) => ({ clientId, reason: "notInQueue" as const }));
    let sent = 0;
    let calls = 0;
    let heldOut = 0;
    for (const item of items.filter((entry) => wanted.has(entry.clientId))) {
      const heldOutLastTime = contactsOf(item.clientId)[0]?.outcome === "heldOut";
      if (isHeldOut({ clientId: item.clientId, batchId, stage: item.stage, heldOutLastTime, enabled: rules.holdout })) {
        heldOut += 1;
        contacts.push({ id: `fuc_${batchId}_${item.clientId}`, clientId: item.clientId, at, channel: "whatsapp", outcome: "heldOut", by: session.account.user.name, reason: item.reason, batchId });
        continue;
      }
      const birthday = item.reason === "birthday";
      if (item.channel === "call" || (!birthday && !item.offer)) {
        calls += 1;
        cases[item.clientId] = { clientId: item.clientId, status: "calling", reason: item.reason, batchId, openedAt: at, pausedUntil: null, pausedBy: null };
        continue;
      }
      // Firma su barbero si el hueco es suyo (o, si lo sigue recepción, el del hueco); si no, la barbería. El
      // saludo de cumpleaños no ofrece hueco: lo firma su barbero si lo tiene.
      const offerBarber = birthday ? null : (item.offer?.barberId ?? null);
      const ownSlot = birthday || item.assignee.barberId === null || item.assignee.barberId === offerBarber;
      const signer = rules.sender === "barber" && ownSlot ? (nameOfMember(item.assignee.barberId ?? offerBarber) ?? shopName()) : shopName();
      const body = wanted.get(item.clientId) ?? "";
      // Es promoción: sale en la franja legal de la sede; si ahora no se puede, a la próxima apertura.
      const sendAt = nextPromoSlot(branchSendPlace(item.offer?.branchId ?? item.branchId), now).toISOString();
      outbox.unshift({ id: `msg_${batchId}_${item.clientId}`, appointmentId: "", clientId: item.clientId, to: item.phone, channel: "whatsapp", kind: birthday ? "birthday" : "reactivation", sendAt, status: "scheduled", by: signer, body, ...(birthday || !item.offer ? {} : { offer: item.offer }) });
      contacts.push({ id: `fuc_${batchId}_${item.clientId}`, clientId: item.clientId, at, channel: "whatsapp", outcome: "sent", by: signer, reason: item.reason, batchId, body });
      sent += 1;
    }
    const batch: MockFollowUpBatch = { id: batchId, at, by: session.account.user.name, sent, calls, heldOut };
    db.booking.outbox = outbox;
    save({ ...state, cases, contacts: [...contacts, ...state.contacts], batches: [batch, ...state.batches] });
    return HttpResponse.json({ ...batch, skipped });
  }),

  /** Pausar (o reanudar) el seguimiento de un cliente hasta una fecha: quien gestiona, recepción o su barbero. */
  http.patch(`${BASE}/customers-v2/follow-ups/:clientId`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    const built = build(client, new Date(), followUpRules(), false);
    if (!visibleTo(session, built)) return forbidden("Ese cliente no es tuyo.");
    const input = (await request.json().catch(() => null)) as { pausedUntil?: unknown } | null;
    const pausedUntil = typeof input?.pausedUntil === "string" && !Number.isNaN(Date.parse(input.pausedUntil)) ? input.pausedUntil : null;
    const state = stateOf();
    const current = state.cases[client.id];
    const next: MockFollowUpCase = { clientId: client.id, status: current?.status ?? null, reason: current?.reason ?? null, batchId: current?.batchId ?? null, openedAt: current?.openedAt ?? new Date().toISOString(), pausedUntil, pausedBy: pausedUntil ? session.account.user.name : null };
    save({ ...state, cases: { ...state.cases, [client.id]: next } });
    return HttpResponse.json({ case: next });
  }),

  /** Anotar cómo fue una llamada: cierra la tarea y cuenta como contacto para la espera entre mensajes. */
  http.post(`${BASE}/customers-v2/follow-ups/:clientId/contact`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    const built = build(client, new Date(), followUpRules(), false);
    if (!visibleTo(session, built)) return forbidden("Ese cliente no es tuyo.");
    const input = (await request.json().catch(() => null)) as { outcome?: unknown } | null;
    const outcome = CALL_OUTCOMES.find((item) => item === input?.outcome);
    if (!outcome) return HttpResponse.json({ code: "validation", message: "Di cómo fue la llamada." }, { status: 422 });
    const state = stateOf();
    const open = state.cases[client.id];
    const contact: MockFollowUpContact = { id: `fuc_${Date.now().toString(36)}_${client.id}`, clientId: client.id, at: new Date().toISOString(), channel: "call", outcome, by: session.account.user.name, reason: open?.reason ?? built.item?.reason ?? null, batchId: open?.batchId ?? null };
    const cases = { ...state.cases };
    if (open) cases[client.id] = { ...open, status: null };
    save({ ...state, cases, contacts: [contact, ...state.contacts] });
    return HttpResponse.json({ contact });
  }),

  /** Lo que se habló con un cliente y su caso abierto, para la ficha. */
  http.get(`${BASE}/customers-v2/:clientId/follow-up`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    if (!visibleTo(session, build(client, new Date(), followUpRules(), false))) return forbidden("Ese cliente no es tuyo.");
    const open = caseOf(client.id);
    // Una pausa vencida ya no cuenta: el cliente volvió a la cola.
    const current = open && open.pausedUntil && new Date(open.pausedUntil).getTime() <= Date.now() ? { ...open, pausedUntil: null, pausedBy: null } : open;
    return HttpResponse.json({ case: current, contacts: contactsOf(client.id) });
  }),

  /**
   * Lo que dejó cada tanda: de los que recibieron el mensaje y de los apartados para medir, cuántos volvieron
   * (vinieron o reservaron) en los 14 días siguientes, y lo cobrado de esas visitas. Mientras la ventana está
   * abierta, las cifras pueden crecer.
   */
  http.get(`${BASE}/customers-v2/follow-ups/results`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Los resultados los ven el dueño y el administrador.");
    const now = new Date();
    const clients = new Map(bookClients().map((client) => [client.id, client]));
    const state = stateOf();
    const batches = state.batches.map((batch) => {
      const own = state.contacts.filter((contact) => contact.batchId === batch.id);
      const until = new Date(batch.at).getTime() + RESULTS_WINDOW_DAYS * 86_400_000;
      const back = (outcome: "sent" | "heldOut") =>
        own
          .filter((contact) => contact.outcome === outcome)
          .map((contact) => {
            const client = clients.get(contact.clientId);
            const visits = client ? ledgerOf(client, now) : [];
            const revenue = visits.filter((visit) => visit.status === "completed" && new Date(visit.start).getTime() > new Date(batch.at).getTime() && new Date(visit.start).getTime() <= until).reduce((sum, visit) => sum + visit.total, 0);
            return { returned: returnedAfter(visits, batch.at), revenue };
          });
      const messaged = back("sent");
      const held = back("heldOut");
      const callsBooked = own.filter((contact) => contact.channel === "call" && contact.outcome === "booked").length;
      return {
        id: batch.id,
        at: batch.at,
        by: batch.by,
        windowEndsAt: new Date(until).toISOString(),
        open: now.getTime() < until,
        messaged: { count: messaged.length, returned: messaged.filter((item) => item.returned).length, revenue: messaged.reduce((sum, item) => sum + item.revenue, 0) },
        heldOut: { count: held.length, returned: held.filter((item) => item.returned).length },
        calls: { count: batch.calls, booked: callsBooked },
      };
    });
    return HttpResponse.json({ windowDays: RESULTS_WINDOW_DAYS, batches });
  }),

  http.get(`${BASE}/customers-v2/follow-ups/rules`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    return HttpResponse.json({ rules: followUpRules() });
  }),

  http.put(`${BASE}/customers-v2/follow-ups/rules`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Las reglas del seguimiento las cambia el dueño o el administrador.");
    const rules = readRules(await request.json().catch(() => null));
    if (!rules) return HttpResponse.json({ code: "validation", message: "Revisa las reglas." }, { status: 422 });
    save({ ...stateOf(), rules });
    return HttpResponse.json({ rules });
  }),
];
