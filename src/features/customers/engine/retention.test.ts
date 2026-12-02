import { describe, expect, it } from "vitest";
import { barberStatsOf, barberSwitchOf, cohortWindowOf, healthOf, inCohort, isStuck, monthKeyOf, monthsBack, returnedAfter, returnedToOf, returnedWithin, stateAt, yearValueOf } from "./retention";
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

describe("returnedWithin", () => {
  it("volvió a tiempo si la segunda visita llegó dentro de la ventana", () => {
    expect(returnedWithin([visit(150), visit(130)], 30, NOW)).toBe(true);
    expect(returnedWithin([visit(150), visit(100)], 30, NOW)).toBe(false);
    expect(returnedWithin([visit(150), visit(100)], 60, NOW)).toBe(true);
  });

  it("no se juzga a quien todavía no tuvo esos días", () => {
    expect(returnedWithin([visit(20)], 30, NOW)).toBeNull();
    expect(returnedWithin([visit(40)], 30, NOW)).toBe(false);
  });

  it("si ya volvió se cuenta aunque la ventana siga abierta", () => {
    expect(returnedWithin([visit(20), visit(5)], 30, NOW)).toBe(true);
  });

  it("sin visitas no hay nada que juzgar", () => {
    expect(returnedWithin([], 30, NOW)).toBeNull();
  });
});

describe("stateAt", () => {
  it("mira solo las visitas que tenía ese día", () => {
    const visits = [visit(120), visit(100), visit(80), visit(5)];
    const then = new Date(NOW.getTime() - 60 * DAY);
    expect(stateAt(visits, then).completedVisits).toBe(3);
    expect(stateAt(visits, NOW).completedVisits).toBe(4);
  });
});

describe("healthOf", () => {
  it("agrupa las condiciones en activo, en riesgo y perdido", () => {
    expect(healthOf("onRhythm")).toBe("active");
    expect(healthOf("due")).toBe("active");
    expect(healthOf("learning")).toBe("active");
    expect(healthOf("late")).toBe("atRisk");
    expect(healthOf("slipping")).toBe("atRisk");
    expect(healthOf("lost")).toBe("lost");
    expect(healthOf(null)).toBeNull();
  });
});

describe("yearValueOf", () => {
  it("suma lo cobrado en el último año, sin citas por delante ni lo de antes", () => {
    const visits = [
      { start: daysAgo(400), status: "completed" as const, total: 100 },
      { start: daysAgo(200), status: "completed" as const, total: 40 },
      { start: daysAgo(20), status: "completed" as const, total: 50 },
      { start: daysAgo(10), status: "noShow" as const, total: 50 },
      { start: daysAgo(-5), status: "booked" as const, total: 50 },
    ];
    expect(yearValueOf(visits, NOW)).toBe(90);
  });
});

describe("isStuck", () => {
  it("se quedó en su etapa si se está yendo o se perdió", () => {
    expect(isStuck({ condition: { kind: "lost", expectedAt: daysAgo(1) } })).toBe(true);
    expect(isStuck({ condition: { kind: "slipping", expectedAt: daysAgo(1) } })).toBe(true);
    expect(isStuck({ condition: { kind: "late", expectedAt: daysAgo(1) } })).toBe(false);
    expect(isStuck({ condition: null })).toBe(false);
  });
});

describe("monthsBack", () => {
  it("devuelve los meses del más viejo al en curso, cortando el último en hoy", () => {
    const months = monthsBack(NOW, 3);
    expect(months.map((month) => month.key)).toEqual(["2026-09", "2026-10", "2026-11"]);
    expect(months[2].to).toBe(NOW.toISOString());
    expect(new Date(months[0].from).getDate()).toBe(1);
    expect(monthKeyOf(months[1].to)).toBe("2026-10");
  });

  it("cruza el año", () => {
    expect(monthsBack(new Date("2026-02-10T12:00:00"), 3).map((month) => month.key)).toEqual(["2025-12", "2026-01", "2026-02"]);
  });
});

describe("barberSwitchOf", () => {
  const usual = [visit(150, "a"), visit(120, "a"), visit(90, "a")];

  it("se cambió si pidió al nuevo por nombre o si sus dos últimas visitas fueron con él", () => {
    expect(barberSwitchOf([...usual, visit(30, "b")], NOW)).toEqual({ from: "a", to: "b", at: daysAgo(30) });
    expect(barberSwitchOf([...usual, visit(60, "b", { preference: "none", requestedBarberId: null }), visit(30, "b", { preference: "none", requestedBarberId: null })], NOW)).toEqual({ from: "a", to: "b", at: daysAgo(60) });
  });

  it("una visita con otro sin pedirlo es que lo cubrió, no un cambio", () => {
    expect(barberSwitchOf([...usual, visit(30, "b", { preference: "none", requestedBarberId: null })], NOW)).toBeNull();
  });

  it("sin un barbero de antes (menos de dos visitas con él) o con el cambio hace más de 90 días, no cuenta", () => {
    expect(barberSwitchOf([visit(120, "a"), visit(30, "b")], NOW)).toBeNull();
    expect(barberSwitchOf([visit(300, "a"), visit(250, "a"), visit(200, "b")], NOW)).toBeNull();
    expect(barberSwitchOf([...usual, visit(30, "a")], NOW)).toBeNull();
  });
});
