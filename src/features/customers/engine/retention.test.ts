import { describe, expect, it } from "vitest";
import { barberStatsOf, cohortWindowOf, inCohort, returnedAfter, returnedToOf } from "./retention";
import type { EngineVisit } from "./types";

const NOW = new Date("2026-11-17T12:00:00");
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();

function visit(days: number, barber = "b1", overrides: Partial<EngineVisit> = {}): EngineVisit {
  return { start: daysAgo(days), status: "completed", preference: "requested", requestedBarberId: barber, barberId: barber, walkIn: false, ...overrides };
}

describe("la cohorte", () => {
  it("entran quienes vinieron por primera vez hace entre 90 y 180 días: ya tuvieron 90 para volver", () => {
    const window = cohortWindowOf(NOW);
    expect(window.from).toBe(daysAgo(180));
    expect(window.to).toBe(daysAgo(90));
    expect(inCohort(daysAgo(120), NOW)).toBe(true);
    expect(inCohort(daysAgo(60), NOW)).toBe(false);
    expect(inCohort(daysAgo(200), NOW)).toBe(false);
    expect(inCohort(null, NOW)).toBe(false);
  });
});

describe("returnedToOf", () => {
  it("no volvió si la segunda visita no llegó en 90 días", () => {
    expect(returnedToOf([visit(150)])).toBe("none");
    expect(returnedToOf([visit(150), visit(20)])).toBe("none");
  });

  it("volvió al mismo barbero pidiéndolo", () => {
    expect(returnedToOf([visit(150), visit(120)])).toBe("sameRequested");
  });

  it("volvió al mismo barbero sin pedirlo", () => {
    expect(returnedToOf([visit(150), visit(120, "b1", { preference: "none", requestedBarberId: null })])).toBe("sameUnrequested");
  });

  it("volvió con otro barbero", () => {
    expect(returnedToOf([visit(150), visit(120, "b2")])).toBe("other");
  });

  it("cuenta solo visitas completadas", () => {
    expect(returnedToOf([visit(150), visit(120, "b1", { status: "noShow" })])).toBe("none");
  });
});

describe("returnedAfter", () => {
  const sent = daysAgo(20);

  it("volvió si vino en los 14 días siguientes al mensaje", () => {
    expect(returnedAfter([visit(10)], sent, 14)).toBe(true);
    expect(returnedAfter([visit(2)], sent, 14)).toBe(false);
  });

  it("reservar después del mensaje también cuenta", () => {
    expect(returnedAfter([visit(-3, "b1", { status: "booked" })], sent, 14)).toBe(true);
  });

  it("lo de antes del mensaje no cuenta", () => {
    expect(returnedAfter([visit(25)], sent, 14)).toBe(false);
  });
});

describe("barberStatsOf", () => {
  const clients = [
    // Llegó con b1 y volvió con b1: ganado.
    { visits: [visit(200), visit(170), visit(140)], relationship: { kind: "barber" as const, barberId: "b1" } },
    // Llegó con b1 y volvió con b2.
    { visits: [visit(160), visit(130, "b2")], relationship: { kind: "shop" as const, barberId: null } },
    // Llegó con b1 hace poco: todavía no cuenta para «se quedan con él».
    { visits: [visit(30)], relationship: { kind: "shop" as const, barberId: null } },
    // De la barbería; b1 lo atendió hace poco.
    { visits: [visit(300, "b2"), visit(40, "b1", { preference: "none", requestedBarberId: null })], relationship: { kind: "shop" as const, barberId: null } },
  ];

  it("cuenta sus ganados, sus primerizos maduros, cuántos se quedan con él y los de la barbería que atiende", () => {
    expect(barberStatsOf(clients, "b1", NOW)).toEqual({ earned: 1, firstTimers: 2, keptFirstTimers: 1, shopServed: 2 });
  });
});
