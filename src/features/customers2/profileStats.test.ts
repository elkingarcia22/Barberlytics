import { describe, expect, it } from "vitest";
import { profileStatsOf } from "./profileStats";
import type { BookVisit } from "./types";

const DAY = 86_400_000;
const at = (day: number) => new Date(Date.UTC(2026, 9, 1) + day * DAY).toISOString();
function visit(day: number, extra: Partial<BookVisit> = {}): BookVisit {
  return { id: `v${day}`, start: at(day), status: "completed", preference: "requested", requestedBarberId: "b1", barberId: "b1", walkIn: false, service: "Fade", total: 40, source: "online", method: "card", bookedAt: at(day - 3), paidWith: [], branchId: null, ...extra };
}

describe("profileStatsOf", () => {
  it("cuenta cumplidas, canceladas y no vino sobre lo que ya pasó, sin las citas por delante", () => {
    // Arrange
    const visits = [visit(0), visit(20, { status: "cancelled", method: null }), visit(30), visit(40, { status: "noShow", method: null }), visit(90, { status: "booked", method: null })];
    // Act
    const stats = profileStatsOf(visits);
    // Assert
    expect(stats.booked).toBe(4);
    expect(stats.completedRate).toBe(50);
    expect(stats.cancelledRate).toBe(25);
    expect(stats.noShowRate).toBe(25);
  });

  it("el ticket promedio sale de las cobradas", () => {
    expect(profileStatsOf([visit(0, { total: 30 }), visit(10, { total: 50 }), visit(20, { status: "cancelled", total: 99 })]).avgTicket).toBe(40);
  });

  it("la anticipación promedia los días entre reservar y venir; sin cita no cuenta", () => {
    const stats = profileStatsOf([visit(0, { bookedAt: at(-2) }), visit(10, { bookedAt: at(6) }), visit(20, { walkIn: true, source: "walkin", bookedAt: at(20) })]);
    expect(stats.leadTimeDays).toBe(3);
  });

  it("vuelve a agendar: de las cobradas con otra visita después, cuántas reservaron la siguiente al salir", () => {
    const first = visit(0);
    const visits = [first, visit(21, { bookedAt: first.start }), visit(42, { bookedAt: at(38) })];
    expect(profileStatsOf(visits).rebookRate).toBe(50);
  });

  it("sin visitas no inventa cifras", () => {
    expect(profileStatsOf([])).toEqual({ booked: 0, completedRate: 0, cancelledRate: 0, noShowRate: 0, avgTicket: null, leadTimeDays: null, rebookRate: null });
  });
});
