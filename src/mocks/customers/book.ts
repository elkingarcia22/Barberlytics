import { delay, http, HttpResponse } from "msw";
import { accountById, db } from "../db";
import { shopEscalation } from "./escalation";
import { forbidden, isBarber, sessionOf } from "../session";
import { WALK_IN_CLIENT, type MockClient } from "../calendar/seed";
import { memberName } from "../team/seed";
import { clientStateOf, type ClientState, type MomentReason } from "@/features/customers/engine";
import type { BookExperience } from "@/features/customers2/types";
import { agendaBarbers, isOwnClient, profileOf, type AgendaBarbers } from "./handlers";
import { ticketOf } from "./seed";
import { ledgerBranchOf, visitLedgerOf, type LedgerVisit } from "./visitLedger";
// Ciclo a propósito (followUps usa la lista): solo se llama dentro de los handlers, nunca al cargar.
import { campaignTouchIndex, promoResponseOf } from "./followUps";
import { experienceIndex } from "./satisfaction";
import { mockLatency } from "../latency";

/**
 * «Clientes 2» (docs/CLIENTES_REDISENO.md, fase 1): el directorio con el estado de cada cliente que calcula el
 * motor —etapa, relación, ritmo, condición y restricciones— y las cifras de toda la barbería, que nunca se
 * filtran. Convive con `/customers` mientras el módulo nuevo se prueba; ver docs/API_CONTRACT.md.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const DAY_MS = 86_400_000;
/** La segunda visita se mide sobre quien vino por primera vez hace al menos esto: ya tuvo tiempo de volver. */
const MATURE_DAYS = 90;

export type BookRestriction = "blocked" | "onlineOnly" | "smsStop" | "noPromotions";

function requireAuth(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  return accountById(token ? db.sessions.get(token) : undefined) ?? null;
}

const unauthorized = () => HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });

export const bookClients = () => db.calendar.clients.filter((client) => client.id !== WALK_IN_CLIENT.id && !profileOf(client).deleted);

function restrictionsOf(client: MockClient): BookRestriction[] {
  const profile = profileOf(client);
  return [
    ...(profile.blocked ? (["blocked"] as const) : []),
    ...(profile.onlineOnly ? (["onlineOnly"] as const) : []),
    ...(profile.smsStop ? (["smsStop"] as const) : []),
    ...(profile.marketingConsent?.accepted ? [] : (["noPromotions"] as const)),
  ];
}

export interface BookRow {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  email: string;
  branchId: string;
  preferredBarberId: string | null;
  medicalNotes: number;
  tags: string[];
  /** Cómo llegó («¿cómo nos conociste?»); `null` si no se sabe. */
  source: string | null;
  ltv: number;
  restrictions: BookRestriction[];
  state: ClientState;
  /** Promociones del último año y cuántas trajeron una visita. */
  promo: { sent: number; brought: number } | null;
  /** Cómo vive sus visitas (Satisfacción); la lista lo pone, el resto lo deja en `null`. */
  experience: BookExperience | null;
  /** Su momento abierto en Fidelización; la lista lo pone para dueño y administrador. */
  moment: MomentReason | null;
}

/** `promo`: cómo responde a las promociones, si quien llama ya lo calculó (la lista sí; el resto no lo necesita). */
export function rowOf(client: MockClient, visits: readonly LedgerVisit[], now: Date, promo: BookRow["promo"] = null): BookRow {
  const profile = profileOf(client);
  const state = clientStateOf(visits, now, shopEscalation());
  return {
    id: client.id,
    name: client.name,
    phone: client.phone,
    avatarUrl: client.avatarUrl ?? null,
    email: profile.email,
    branchId: ledgerBranchOf(client, profile.branchId),
    preferredBarberId: client.preferredBarberId,
    medicalNotes: client.notes.filter((note) => note.kind !== "note").length,
    tags: profile.tags ?? [],
    source: profile.source ?? null,
    ltv: state.completedVisits * ticketOf(client),
    restrictions: restrictionsOf(client),
    state,
    promo,
    experience: null,
    moment: null,
  };
}

export const ledgerOf = (client: MockClient, now: Date) => visitLedgerOf(client, ledgerBranchOf(client, profileOf(client).branchId), now);

/** Las tres cifras de toda la barbería: nunca dependen de lo que se filtre en la lista. */
function shopNumbers(rows: readonly BookRow[], ledgers: ReadonlyMap<string, readonly LedgerVisit[]>, now: Date) {
  const mature = rows.filter((row) => row.state.firstVisitAt !== null && now.getTime() - new Date(row.state.firstVisitAt).getTime() >= MATURE_DAYS * DAY_MS);
  const returned = mature.filter((row) => {
    const done = (ledgers.get(row.id) ?? []).filter((item) => item.status === "completed");
    const second = done[1];
    return second !== undefined && new Date(second.start).getTime() - new Date(done[0].start).getTime() <= MATURE_DAYS * DAY_MS;
  });
  const visited = rows.filter((row) => row.state.completedVisits > 0);
  const withRhythm = rows.filter((row) => row.state.rhythmDays !== null);
  const steady = withRhythm.filter((row) => row.state.condition?.kind === "onRhythm" || row.state.condition?.kind === "due");
  return {
    matureNew: mature.length,
    returned: returned.length,
    visited: visited.length,
    avgLtv: visited.length === 0 ? 0 : Math.round(visited.reduce((sum, row) => sum + row.ltv, 0) / visited.length),
    withRhythm: withRhythm.length,
    steady: steady.length,
  };
}

export const barbersList = () => db.team.members.filter((member) => member.role === "barbero-comision" || member.role === "barbero-renta" || member.isAlsoBarber).map((member) => ({ id: member.id, name: memberName(member), avatarUrl: member.avatarUrl ?? null }));

/** El barbero recibe solo sus clientes (la misma regla «cliente suyo» que Clientes); los demás, todos. */
function scopeOf(request: Request): { own: string | null; agenda: AgendaBarbers | null } {
  const session = sessionOf(request);
  const own = session && isBarber(session) ? session.memberId : null;
  return { own, agenda: own ? agendaBarbers() : null };
}

export const bookHandlers = [
  http.get(`${BASE}/customers-v2`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return unauthorized();
    const now = new Date();
    const { own, agenda } = scopeOf(request);
    const ledgers = new Map<string, LedgerVisit[]>();
    // Las campañas se recorren una vez para todos: con ellas cada fila dice si responde a las promociones.
    const campaigns = campaignTouchIndex(now);
    const all = bookClients().map((client) => {
      const visits = ledgerOf(client, now);
      ledgers.set(client.id, visits);
      return { client, row: rowOf(client, visits, now, promoResponseOf(client.id, visits, now, campaigns)) };
    });
    // Cómo vive sus visitas cada uno (Satisfacción), para filtrar la lista por ello: el barbero, solo con lo que
    // dijeron de él. Los momentos abiertos van aparte (`/customers-v2/open-moments`): cuestan y son solo del dueño.
    const experiences = experienceIndex(now, own);
    const items = all
      .filter(({ client }) => own === null || isOwnClient(client, own, agenda ?? undefined))
      .map(({ row }) => ({ ...row, experience: experiences.get(row.id) ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    // Las cifras son de la barbería entera; al barbero se le dan sobre lo suyo.
    return HttpResponse.json({ items, shop: shopNumbers(own === null ? all.map(({ row }) => row) : items, ledgers, now), barbers: barbersList() });
  }),

  // Sus próximas citas, para verlas al buscarlo. Va antes que `/:id`.
  http.get(`${BASE}/customers-v2/upcoming`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return unauthorized();
    const now = new Date();
    const { own, agenda } = scopeOf(request);
    const items = bookClients()
      .filter((client) => own === null || isOwnClient(client, own, agenda ?? undefined))
      .flatMap((client) => {
        const appointments = ledgerOf(client, now)
          .filter((visit) => visit.status === "booked" && new Date(visit.start) > now && (own === null || visit.barberId === own))
          .sort((a, b) => a.start.localeCompare(b.start))
          .map((visit) => ({ start: visit.start, barberId: visit.barberId }));
        return appointments.length > 0 ? [{ clientId: client.id, appointments }] : [];
      });
    return HttpResponse.json({ items });
  }),

  http.get(`${BASE}/customers-v2/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return unauthorized();
    const client = bookClients().find((item) => item.id === params.id);
    if (!client) return HttpResponse.json({ code: "not_found", message: "Ese cliente no existe." }, { status: 404 });
    const { own, agenda } = scopeOf(request);
    if (own !== null && !isOwnClient(client, own, agenda ?? undefined)) return forbidden("Ese cliente no es tuyo.");
    const now = new Date();
    const visits = ledgerOf(client, now);
    return HttpResponse.json({ item: rowOf(client, visits, now, promoResponseOf(client.id, visits, now, campaignTouchIndex(now))), visits: [...visits].reverse(), barbers: barbersList() });
  }),
];
