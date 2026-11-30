import { describe, expect, it } from "vitest";
import { ALL_TIME, countBy, defaultVisitFilters, favoriteSlotOf, filterVisits, monthlyOf, serviceStatsOf, slotOf, totalsOf, weekGridOf } from "./visitStats";
import type { BookVisit } from "./types";

const NOW = new Date(2026, 10, 25, 12);
const DEFAULT_VISIT_FILTERS = defaultVisitFilters(NOW);
let counter = 0;
function visit(date: Date, overrides: Partial<BookVisit> = {}): BookVisit {
  counter += 1;
  return { id: `v${counter}`, start: date.toISOString(), status: "completed", preference: "requested", requestedBarberId: "b1", barberId: "b1", walkIn: false, service: "Corte", total: 50, source: "online", method: "card", bookedAt: date.toISOString(), paidWith: [], branchId: null, ...overrides };
}

describe("filterVisits", () => {
  const visits = [
    visit(new Date(2026, 10, 3, 10)),
    visit(new Date(2026, 9, 3, 15), { barberId: "b2", service: "Barba" }),
    visit(new Date(2025, 5, 3, 18)),
    visit(new Date(2026, 10, 10, 10), { status: "cancelled" }),
  ];

  it("deja las cobradas del periodo, del barbero y de los servicios elegidos", () => {
    expect(filterVisits(visits, DEFAULT_VISIT_FILTERS, NOW)).toHaveLength(2);
    expect(filterVisits(visits, { ...DEFAULT_VISIT_FILTERS, range: ALL_TIME }, NOW)).toHaveLength(3);
    expect(filterVisits(visits, { ...DEFAULT_VISIT_FILTERS, barberId: "b2" }, NOW)).toHaveLength(1);
    expect(filterVisits(visits, { ...DEFAULT_VISIT_FILTERS, services: ["Corte"] }, NOW)).toHaveLength(1);
  });

  it("arma los meses del periodo aunque estén vacíos", () => {
    const range = { from: new Date(2026, 8, 1), to: null };
    const months = monthlyOf(filterVisits(visits, { ...DEFAULT_VISIT_FILTERS, range }, NOW), range, NOW);
    expect(months.map((row) => row.month)).toEqual(["2026-09", "2026-10", "2026-11"]);
    expect(months[2]).toMatchObject({ visits: 1, total: 50 });
  });

  it("corta en los dos extremos del rango, con el día entero incluido", () => {
    const range = { from: new Date(2026, 9, 3), to: new Date(2026, 9, 31) };
    expect(filterVisits(visits, { ...DEFAULT_VISIT_FILTERS, range }, NOW)).toHaveLength(1);
    expect(monthlyOf([], range, NOW).map((row) => row.month)).toEqual(["2026-10"]);
  });
});

describe("agregados", () => {
  const visits = [visit(new Date(2026, 10, 3, 10)), visit(new Date(2026, 10, 10, 10), { total: 80, source: "internal", method: "cash" }), visit(new Date(2026, 10, 11, 18), { service: "Barba", barberId: "b2" })];

  it("cuenta la grilla de día y franja y encuentra la favorita", () => {
    expect(slotOf(9)).toBe("morning");
    expect(slotOf(19)).toBe("evening");
    expect(weekGridOf(visits)).toHaveLength(28);
    expect(favoriteSlotOf(visits)).toMatchObject({ weekday: 1, slot: "morning", count: 2 });
  });

  it("resume los servicios con su parte, ticket y barberos", () => {
    const [cut, beard] = serviceStatsOf(visits);
    expect(cut).toMatchObject({ service: "Corte", count: 2, total: 130, avgTicket: 65, barbers: [{ barberId: "b1", count: 2 }] });
    expect(cut.share).toBeCloseTo(2 / 3);
    expect(beard.service).toBe("Barba");
  });

  it("saca las cifras de arriba y los repartos", () => {
    expect(totalsOf(visits, 2)).toMatchObject({ visits: 3, total: 180, avgTicket: 60, minTicket: 50, maxTicket: 80, perMonth: 90, onlineShare: 67 });
    expect(totalsOf([], 3)).toMatchObject({ visits: 0, avgTicket: null, onlineShare: 0 });
    expect(countBy(visits, (item) => item.source)).toEqual([{ id: "online", count: 2 }, { id: "internal", count: 1 }]);
  });
});
