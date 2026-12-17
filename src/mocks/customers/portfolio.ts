import { delay, http, HttpResponse } from "msw";
import { forbidden, isBarber, isManager, sessionOf, unauthorized } from "../session";
import { OBSERVE_DAYS, RETURNED_TO, barberSwitchOf, cohortWindowOf, completedOf, inCohort, returnedToOf, yearValueOf, type ReturnedTo } from "@/features/customers/engine";
import { barbersList, bookClients, ledgerOf, rowOf } from "./book";
import { funnelFor } from "./retention";
import { mockLatency } from "../latency";

/**
 * «Mi cartera» del barbero (docs/BARBERO_VISTA.md, fase 1): sus clientes como ciclo y su scorecard de fidelidad,
 * recortado en el servidor. El barbero ve la suya (su `memberId` de la sesión); el dueño y el administrador, la de
 * cualquiera con `?barbero=` («Ver como lo ve él»). Recepción no la ve.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const DAY_MS = 86_400_000;
type Bucket = "onRhythm" | "due" | "learning" | "late" | "slipping" | "lost" | "none";
const BUCKETS: readonly Bucket[] = ["onRhythm", "due", "learning", "late", "slipping", "lost", "none"];

export function portfolioOf(barberId: string, now: Date = new Date()) {
  const barber = barbersList().find((item) => item.id === barberId);
  if (!barber) return null;
  const all = bookClients().map((client) => {
    const visits = ledgerOf(client, now);
    return { visits, row: rowOf(client, visits, now) };
  });
  // Sus clientes: los que se ganó o los que lo prefieren (lo mismo que ve en la lista de Clientes).
  const mine = all.filter(({ row }) => row.state.relationship.barberId === barberId || row.preferredBarberId === barberId);
  const visited = mine.filter(({ row }) => row.state.completedVisits > 0);

  const conditions = Object.fromEntries(BUCKETS.map((id) => [id, [] as string[]])) as Record<Bucket, string[]>;
  for (const { row } of mine) conditions[row.state.condition?.kind ?? "none"].push(row.id);
  const recent = now.getTime() - OBSERVE_DAYS * DAY_MS;
  const wonBack = mine.filter(({ row }) => row.state.wonBackAt !== null && new Date(row.state.wonBackAt).getTime() >= recent).map(({ row }) => row.id);

  // El scorecard: de sus nuevos maduros (su primera visita fue con él), a dónde volvieron; y lo mismo en toda la barbería.
  const empty = () => Object.fromEntries(RETURNED_TO.map((id) => [id, [] as string[]])) as Record<ReturnedTo, string[]>;
  const own = empty();
  const shop = Object.fromEntries(RETURNED_TO.map((id) => [id, 0])) as Record<ReturnedTo, number>;
  for (const { row, visits } of all) {
    if (!inCohort(row.state.firstVisitAt, now)) continue;
    const to = returnedToOf(visits);
    shop[to] += 1;
    if (completedOf(visits)[0]?.barberId === barberId) own[to].push(row.id);
  }

  // Los cambios de barbero de los últimos 90 días: los suyos que se fueron con otro y los que le llegaron.
  const left: string[] = [];
  const came: string[] = [];
  for (const { row, visits } of all) {
    const change = barberSwitchOf(visits, now);
    if (change?.from === barberId) left.push(row.id);
    if (change?.to === barberId) came.push(row.id);
  }

  const people = Object.fromEntries(
    [...new Set([...mine.map(({ row }) => row.id), ...Object.values(own).flat(), ...left, ...came])].flatMap((id) => {
      const entry = all.find(({ row }) => row.id === id);
      if (!entry) return [];
      const { row, visits } = entry;
      return [[id, { name: row.name, avatarUrl: row.avatarUrl, stage: row.state.stage, condition: row.state.condition?.kind ?? null, lastVisitAt: row.state.lastVisitAt, nextAt: row.state.nextAppointment?.start ?? null, yearValue: yearValueOf(visits, now) }]];
    })
  );

  return {
    asOf: now.toISOString(),
    barber: { id: barber.id, name: barber.name, avatarUrl: barber.avatarUrl },
    earned: mine.filter(({ row }) => row.state.relationship.barberId === barberId).map(({ row }) => row.id),
    clients: mine.map(({ row }) => row.id),
    book: { conditions, wonBack },
    funnel: funnelFor(visited),
    scorecard: { ...cohortWindowOf(now), observeDays: OBSERVE_DAYS, own, shop },
    left,
    came,
    people,
  };
}

export const portfolioHandlers = [
  http.get(`${BASE}/customers-v2/portfolio`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const asked = new URL(request.url).searchParams.get("barbero");
    // El barbero solo ve la suya, pida lo que pida; quien gestiona, la de quien diga.
    const barberId = isBarber(session) ? session.memberId : isManager(session) ? asked : null;
    if (!barberId) return isManager(session) ? HttpResponse.json({ code: "validation", message: "Di de qué barbero." }, { status: 422 }) : forbidden("La cartera la ve el barbero o quien gestiona.");
    const report = portfolioOf(barberId);
    if (!report) return HttpResponse.json({ code: "not_found", message: "Ese barbero no existe." }, { status: 404 });
    return HttpResponse.json(report);
  }),
];
