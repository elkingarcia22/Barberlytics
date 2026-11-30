import { describe, expect, it } from "vitest";
import { ALL_TIME, scopeVisits, type VisitFilters } from "../visitStats";
import type { BookDetail, BookVisit } from "../types";
import { isScoped, scopeDetail } from "./metricsScope";

const NOW = new Date(2026, 10, 25, 12);
const NONE: VisitFilters = { range: ALL_TIME, barberId: null, branchId: null, services: [] };
let counter = 0;
function visit(daysAgo: number, overrides: Partial<BookVisit> = {}): BookVisit {
  counter += 1;
  const start = new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString();
  return { id: `v${counter}`, start, status: "completed", preference: "requested", requestedBarberId: "b1", barberId: "b1", walkIn: false, service: "Corte", total: 50, source: "online", method: "card", bookedAt: start, paidWith: [], branchId: "ma", ...overrides };
}

describe("el filtro de Métricas", () => {
  const visits = [visit(90), visit(60, { branchId: "nc", barberId: "b2", total: 80 }), visit(30, { status: "cancelled" }), visit(20, { branchId: "nc", status: "noShow" }), visit(10)];

  it("sin nada puesto no filtra", () => {
    expect(isScoped(NONE)).toBe(false);
    expect(isScoped({ ...NONE, branchId: "nc" })).toBe(true);
    expect(isScoped({ ...NONE, range: { from: NOW, to: null } })).toBe(true);
  });

  it("la sede deja solo las visitas de esa sede", () => {
    expect(scopeVisits(visits, { ...NONE, branchId: "nc" }).map((item) => item.branchId)).toEqual(["nc", "nc"]);
    expect(scopeVisits(visits, { ...NONE, barberId: "b2" })).toHaveLength(1);
  });

  it("las cifras de siempre pasan a contar solo lo filtrado", () => {
    const detail = { item: { ltv: 999, state: { completedVisits: 3, cancellations: 1, noShows: 1 } }, visits, barbers: [] } as unknown as BookDetail;
    const scoped = scopeDetail(detail, scopeVisits(visits, { ...NONE, branchId: "nc" }), NOW);
    expect(scoped.item.ltv).toBe(80);
    expect(scoped.item.state).toMatchObject({ completedVisits: 1, cancellations: 0, noShows: 1 });
    expect(scoped.visits).toHaveLength(2);
  });
});
