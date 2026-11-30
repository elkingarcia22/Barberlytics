import { describe, expect, it } from "vitest";
import { EMPTY_HISTORY_FILTERS, barberStatsOf, filterHistory, groupByMonth, historyOf, localDay } from "./historyModel";
import { journeyOf } from "./journey";
import type { BookVisit } from "./types";

const NOW = new Date("2026-11-17T12:00:00");
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();
const NAMES: Record<string, string> = { b1: "Andrés Díaz", b2: "Mateo Ruiz" };
const nameOf = (id: string | null) => (id ? NAMES[id] ?? null : null);

let counter = 0;
function visit(days: number, barber = "b1", overrides: Partial<BookVisit> = {}): BookVisit {
  counter += 1;
  return { id: `v${counter}`, start: daysAgo(days), status: "completed", preference: "requested", requestedBarberId: barber, barberId: barber, walkIn: false, service: "Corte clásico", total: 30000, source: "online", method: "card", bookedAt: daysAgo(days + 3), paidWith: [], branchId: null, ...overrides };
}

describe("historyOf", () => {
  it("numera las cobradas, mide la vuelta contra su ritmo y cuelga los hitos de su visita", () => {
    // Arrange: cada 20 días, luego 100 sin venir, y una cancelada entre medias
    const visits = [visit(200), visit(180), visit(160), visit(140), visit(90, "b1", { status: "cancelled" }), visit(40)];
    // Act
    const entries = historyOf(visits, journeyOf(visits, NOW));
    // Assert: de la más nueva a la más vieja
    const [last, cancelled] = entries;
    expect(last).toMatchObject({ number: 5, gapDays: 100, rhythmThen: 20, gapTone: "absence", leadDays: 3 });
    expect(last.milestones.map((event) => event.kind)).toEqual(expect.arrayContaining(["lost", "cameBack"]));
    expect(cancelled).toMatchObject({ number: null, gapDays: null, milestones: [] });
    expect(entries.at(-1)?.milestones.map((event) => event.kind)).toEqual(["firstVisit"]);
  });

  it("marca a tiempo cuando vuelve dentro de su ritmo", () => {
    const visits = [visit(80), visit(60), visit(40), visit(20)];
    expect(historyOf(visits, journeyOf(visits, NOW))[0]).toMatchObject({ gapDays: 20, gapTone: "onTime" });
  });
});

describe("filterHistory", () => {
  const visits = [visit(400, "b2", { service: "Barba" }), visit(40), visit(20, "b2", { status: "noShow" })];
  const entries = historyOf(visits, journeyOf(visits, NOW));

  it("busca por servicio o por barbero sin importar las tildes", () => {
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, query: "andres" }, nameOf)).toHaveLength(1);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, query: "barba" }, nameOf)).toHaveLength(1);
  });

  it("combina estado, barbero, rango de fechas y solo hitos", () => {
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, statuses: ["noShow"] }, nameOf)).toHaveLength(1);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, barberId: "b2" }, nameOf)).toHaveLength(2);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, from: localDay(visits[1].start) }, nameOf)).toHaveLength(2);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, to: localDay(visits[0].start) }, nameOf)).toHaveLength(1);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, from: localDay(visits[1].start), to: localDay(visits[1].start) }, nameOf)).toHaveLength(1);
    expect(filterHistory(entries, { ...EMPTY_HISTORY_FILTERS, milestonesOnly: true }, nameOf).every((entry) => entry.milestones.length > 0)).toBe(true);
  });

  it("agrupa por mes conservando el orden", () => {
    expect(groupByMonth(entries).flatMap((group) => group.entries)).toHaveLength(3);
  });
});

describe("barberStatsOf", () => {
  it("cuenta visitas, parte, pedidas, cubiertas y fallas con cada barbero", () => {
    // Arrange: lo pidió a b1 tres veces (una lo cubrió b2) y faltó una vez con b2
    const visits = [visit(90), visit(60), visit(30, "b2", { requestedBarberId: "b1" }), visit(10, "b2", { status: "noShow", preference: "none", requestedBarberId: null })];
    // Act
    const [first, second] = barberStatsOf(visits);
    // Assert
    expect(first).toMatchObject({ barberId: "b1", completed: 2, requested: 2, covered: 1, isCurrent: false });
    expect(first.share).toBeCloseTo(2 / 3);
    expect(second).toMatchObject({ barberId: "b2", completed: 1, requested: 0, noShow: 1, isCurrent: true, services: [{ service: "Corte clásico", count: 1 }] });
  });
});
