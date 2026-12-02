import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import { shopEscalation } from "./escalation";
import { forbidden, isManager, sessionOf, unauthorized } from "../session";
import {
  COHORT_RETURN_DAYS,
  OBSERVE_DAYS,
  DEFAULT_RETENTION_MONTHS,
  RETENTION_MONTHS,
  monthsBetween,
  RETURNED_TO,
  barberStatsOf,
  barberSwitchOf,
  completedOf,
  cohortWindowOf,
  healthOf,
  inCohort,
  isStuck,
  monthKeyOf,
  monthsBack,
  returnedToOf,
  returnedWithin,
  stateAt,
  yearValueOf,
  type ClientStage,
  type ReturnedTo,
} from "@/features/customers/engine";
import { STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { barbersList, bookClients, ledgerOf, rowOf } from "./book";

/**
 * Retención de Clientes (docs/CLIENTES_REDISENO.md §4.3, rediseño del 2026-11-27): solo dueño y administrador.
 * Sobre las visitas cobradas y con las reglas del motor: toda la clientela hoy por condición y cómo venía mes a mes,
 * las cohortes por mes de primera visita (¿volvieron a los 30, 60 y 90 días?, ¿siguen viniendo?), la cohorte madura
 * fija y a quién volvió, el camino por etapas con quién se quedó en cada una, y la cartera de cada barbero. Cada
 * cifra trae sus personas (ids) para abrirlas. `?sede=` limita a una sede; `?meses=` (1, 2, 3, 6 o 12) cuántos meses,
 * o `?desde=&hasta=` un rango a mano.
 */

const BASE = "*/api";
const LATENCY_MS = 200;
const DAY_MS = 86_400_000;
type BookBucket = "none" | "learning" | "onRhythm" | "due" | "late" | "slipping" | "lost";
const BOOK_BUCKETS: readonly BookBucket[] = ["onRhythm", "due", "learning", "late", "slipping", "lost", "none"];
const FUNNEL: readonly { stage: Exclude<ClientStage, "none">; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

type Visited = { row: ReturnType<typeof rowOf> };

/** El camino por etapas de un grupo de clientes con visitas: cuántos llegaron a cada una y quiénes se quedaron ahí. */
export function funnelFor(visited: readonly Visited[]) {
  return FUNNEL.map((step) => {
    const here = visited.filter(({ row }) => row.state.stage === step.stage);
    return {
      stage: step.stage,
      from: step.from,
      reached: visited.filter(({ row }) => row.state.completedVisits >= step.from).length,
      inProgress: here.filter(({ row }) => !isStuck(row.state)).length,
      stuck: here.filter(({ row }) => isStuck(row.state)).map(({ row }) => row.id),
    };
  });
}

export interface RetentionOptions {
  branch?: string | null;
  months?: number;
  /** Un rango a mano (los dos días incluidos): manda sobre `months`. */
  range?: { from: Date; to: Date } | null;
}

export function retentionReport(now: Date = new Date(), { branch = null, months = DEFAULT_RETENTION_MONTHS, range = null }: RetentionOptions = {}) {
  const all = bookClients().map((client) => {
    const visits = ledgerOf(client, now);
    return { visits, row: rowOf(client, visits, now) };
  });
  const branches = [...new Set(all.map(({ row }) => row.branchId))].sort();
  const rows = branch ? all.filter(({ row }) => row.branchId === branch) : all;
  const visited = rows.filter(({ row }) => row.state.completedVisits > 0);
  const totalVisits = visited.reduce((sum, { row }) => sum + row.state.completedVisits, 0);
  const avgTicket = totalVisits === 0 ? 0 : Math.round(visited.reduce((sum, { row }) => sum + row.ltv, 0) / totalVisits);

  // Toda la clientela hoy, y quién volvió tras perderse en los últimos 90 días.
  const conditions = Object.fromEntries(BOOK_BUCKETS.map((id) => [id, [] as string[]])) as Record<BookBucket, string[]>;
  for (const { row } of rows) conditions[row.state.condition?.kind ?? "none"].push(row.id);
  const recent = now.getTime() - OBSERVE_DAYS * DAY_MS;
  const wonBack = rows.filter(({ row }) => row.state.wonBackAt !== null && new Date(row.state.wonBackAt).getTime() >= recent).map(({ row }) => row.id);

  // Mes a mes: la clientela al cierre de cada mes, con las visitas que había entonces.
  const windows = range ? monthsBetween(range.from, range.to, now) : monthsBack(now, months);
  const escalation = shopEscalation();
  const trend = windows.map((window) => {
    const at = new Date(window.to);
    const counts = { total: 0, active: 0, atRisk: 0, lost: 0 };
    for (const { visits } of rows) {
      const health = healthOf(stateAt(visits, at, escalation).condition?.kind);
      if (health === null) continue;
      counts.total += 1;
      counts[health] += 1;
    }
    return { month: window.key, ...counts };
  });

  // Cohortes por mes de primera visita.
  const cohorts = windows.map((window) => {
    const members = visited.filter(({ row }) => row.state.firstVisitAt !== null && monthKeyOf(row.state.firstVisitAt) === window.key);
    return {
      month: window.key,
      ids: members.map(({ row }) => row.id),
      windows: COHORT_RETURN_DAYS.map((days) => {
        const returned: string[] = [];
        const missed: string[] = [];
        for (const { row, visits } of members) {
          const result = returnedWithin(visits, days, now);
          if (result === true) returned.push(row.id);
          if (result === false) missed.push(row.id);
        }
        return { days, eligible: returned.length + missed.length, returned, missed };
      }),
      active: members.filter(({ row }) => healthOf(row.state.condition?.kind) === "active").map(({ row }) => row.id),
    };
  });

  // La cohorte madura fija y a quién volvió.
  const buckets = Object.fromEntries(RETURNED_TO.map((id) => [id, [] as string[]])) as Record<ReturnedTo, string[]>;
  for (const { row, visits } of rows) if (inCohort(row.state.firstVisitAt, now)) buckets[returnedToOf(visits)].push(row.id);

  // El camino por etapas.
  const funnel = funnelFor(visited);

  // Quién cambió de barbero en los últimos 90 días: de quién a quién.
  const switches = rows.flatMap(({ row, visits }) => {
    const change = barberSwitchOf(visits, now);
    return change ? [{ id: row.id, ...change }] : [];
  });
  const groupBy = (items: typeof switches, key: "from" | "to", value: "from" | "to", barberId: string): Record<string, string[]> => {
    const out: Record<string, string[]> = {};
    for (const item of items.filter((entry) => entry[key] === barberId)) out[item[value]] = [...(out[item[value]] ?? []), item.id];
    return out;
  };

  // La cartera de cada barbero.
  const forStats = rows.map(({ visits, row }) => ({ visits, relationship: row.state.relationship }));
  const barbers = barbersList()
    .map((barber) => {
      const earned = rows.filter(({ row }) => row.state.relationship.kind === "barber" && row.state.relationship.barberId === barber.id);
      const of = (health: "atRisk" | "lost") => earned.filter(({ row }) => healthOf(row.state.condition?.kind) === health).map(({ row }) => row.id);
      const stats = barberStatsOf(forStats, barber.id, now);
      return { ...barber, branchIds: db.team.members.find((member) => member.id === barber.id)?.branchIds ?? [], earned: earned.map(({ row }) => row.id), atRisk: of("atRisk"), lost: of("lost"), firstTimers: stats.firstTimers, keptFirstTimers: stats.keptFirstTimers, shopServed: stats.shopServed, leftTo: groupBy(switches, "from", "to", barber.id), cameFrom: groupBy(switches, "to", "from", barber.id) };
    })
    .filter((barber) => barber.earned.length + barber.firstTimers + barber.shopServed + Object.keys(barber.leftTo).length + Object.keys(barber.cameFrom).length > 0)
    .sort((a, b) => b.earned.length - a.earned.length || a.name.localeCompare(b.name, "es"));

  return {
    asOf: now.toISOString(),
    months: windows.length,
    range: range ? { from: range.from.toISOString(), to: range.to.toISOString() } : null,
    branch,
    branches,
    avgTicket,
    book: { conditions, wonBack },
    trend,
    cohorts,
    mature: { ...cohortWindowOf(now), observeDays: OBSERVE_DAYS, buckets },
    funnel,
    barbers,
    people: Object.fromEntries(
      rows.map(({ row, visits }) => [
        row.id,
        {
          name: row.name,
          avatarUrl: row.avatarUrl,
          branchId: row.branchId,
          stage: row.state.stage,
          condition: row.state.condition?.kind ?? null,
          lastVisitAt: row.state.lastVisitAt,
          yearValue: yearValueOf(visits, now),
          barberId: row.state.relationship.kind === "barber" ? row.state.relationship.barberId : null,
          nextAt: row.state.nextAppointment?.start ?? null,
          firstVisitAt: row.state.firstVisitAt,
          firstBarberId: completedOf(visits)[0]?.barberId ?? null,
          source: row.source,
        },
      ])
    ),
  };
}

/** `?meses=` solo acepta los valores que la pantalla ofrece; cualquier otro cae al de por defecto. */
function monthsParam(value: string | null): number {
  const months = Number(value);
  return (RETENTION_MONTHS as readonly number[]).includes(months) ? months : DEFAULT_RETENTION_MONTHS;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
/** `?desde=` y `?hasta=` (AAAA-MM-DD, hora local): los dos, válidos y en orden; si no, no hay rango. */
function rangeParam(from: string | null, to: string | null): { from: Date; to: Date } | null {
  if (!from || !to || !DAY_RE.test(from) || !DAY_RE.test(to) || from > to) return null;
  return { from: new Date(`${from}T00:00:00`), to: new Date(`${to}T23:59:59.999`) };
}

export const retentionHandlers = [
  http.get(`${BASE}/customers-v2/retention`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Retención la ven el dueño y el administrador.");
    const url = new URL(request.url);
    const branch = url.searchParams.get("sede") || null;
    return HttpResponse.json(retentionReport(new Date(), { branch, months: monthsParam(url.searchParams.get("meses")), range: rangeParam(url.searchParams.get("desde"), url.searchParams.get("hasta")) }));
  }),
];
