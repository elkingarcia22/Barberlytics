import { delay, http, HttpResponse } from "msw";
import { forbidden, isManager, sessionOf, unauthorized } from "../session";
import { OBSERVE_DAYS, RETURNED_TO, barberStatsOf, cohortWindowOf, inCohort, returnedToOf, type ReturnedTo } from "@/features/customers/engine";
import { barbersList, bookClients, ledgerOf, rowOf } from "./book";

/**
 * Retención de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.3): solo dueño y administrador. La cohorte fija de
 * nuevos (primera visita entre hace 180 y hace 90 días), si volvieron y a quién, el dinero que no volvió, el
 * camino visita a visita, toda la clientela por condición y cómo le va a cada barbero con los que llegan.
 * Cada cifra trae sus personas (ids), para abrirlas. Ver docs/API_CONTRACT.md, «Clientes 2».
 */

const BASE = "*/api";
const LATENCY_MS = 200;
/** Hasta qué visita se sigue el camino; la 6.ª es VIP. */
const JOURNEY_STEPS = [1, 2, 3, 4, 6] as const;
type BookBucket = "none" | "learning" | "onRhythm" | "due" | "late" | "slipping" | "lost";
const BOOK_BUCKETS: readonly BookBucket[] = ["onRhythm", "due", "learning", "late", "slipping", "lost", "none"];

export function retentionReport(now: Date = new Date()) {
  const rows = bookClients().map((client) => {
    const visits = ledgerOf(client, now);
    return { visits, row: rowOf(client, visits, now) };
  });
  const cohort = rows.filter(({ row }) => inCohort(row.state.firstVisitAt, now));
  const buckets = Object.fromEntries(RETURNED_TO.map((id) => [id, [] as string[]])) as Record<ReturnedTo, string[]>;
  for (const { row, visits } of cohort) buckets[returnedToOf(visits)].push(row.id);
  const visited = rows.filter(({ row }) => row.state.completedVisits > 0);
  const totalVisits = visited.reduce((sum, { row }) => sum + row.state.completedVisits, 0);
  const avgTicket = totalVisits === 0 ? 0 : Math.round(visited.reduce((sum, { row }) => sum + row.ltv, 0) / totalVisits);
  const book = Object.fromEntries(BOOK_BUCKETS.map((id) => [id, [] as string[]])) as Record<BookBucket, string[]>;
  for (const { row } of rows) book[row.state.condition?.kind ?? "none"].push(row.id);
  const forStats = rows.map(({ visits, row }) => ({ visits, relationship: row.state.relationship }));
  const barbers = barbersList()
    .map((barber) => ({ ...barber, ...barberStatsOf(forStats, barber.id, now) }))
    .filter((barber) => barber.earned + barber.firstTimers + barber.shopServed > 0)
    .sort((a, b) => b.earned - a.earned || a.name.localeCompare(b.name, "es"));
  const window = cohortWindowOf(now);
  return {
    asOf: now.toISOString(),
    cohort: {
      ...window,
      observeDays: OBSERVE_DAYS,
      size: cohort.length,
      returned: cohort.length - buckets.none.length,
      avgTicket,
      lostValue: buckets.none.length * avgTicket,
      buckets,
    },
    journey: JOURNEY_STEPS.map((visits) => ({ visits, clients: rows.filter(({ row }) => row.state.completedVisits >= visits).length })),
    book,
    barbers,
    people: Object.fromEntries(rows.map(({ row }) => [row.id, { name: row.name, avatarUrl: row.avatarUrl, stage: row.state.stage }])),
  };
}

export const retentionHandlers = [
  http.get(`${BASE}/customers-v2/retention`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Retención la ven el dueño y el administrador.");
    return HttpResponse.json(retentionReport());
  }),
];
