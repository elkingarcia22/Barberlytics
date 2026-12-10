import { describe, expect, it } from "vitest";
import type { RetentionPerson, RetentionReport } from "../retentionTypes";
import { adviceOf, barberRowsOf, cohortCellOf, funnelOf, matureOf, nextBarberSort, parseScope, parseCompare, pulseOf, sortBarbers, valueOf } from "./retentionModel";

function person(yearValue: number, overrides: Partial<RetentionPerson> = {}): RetentionPerson {
  return { name: "Cliente", avatarUrl: null, branchId: "ri", stage: "repeat", condition: "onRhythm", lastVisitAt: null, yearValue, barberId: null, nextAt: null, firstVisitAt: null, firstBarberId: null, source: null, ...overrides };
}

function report(overrides: Partial<RetentionReport> = {}): RetentionReport {
  return {
    asOf: "2026-11-27T12:00:00.000Z",
    months: 6,
    range: null,
    branch: null,
    branches: ["ri"],
    options: { barbers: [], sources: [], services: [] },
    avgTicket: 50,
    book: { conditions: { onRhythm: ["a", "b"], due: ["c"], learning: [], late: ["d"], slipping: ["e"], lost: ["f"], none: ["g"] }, wonBack: [] },
    trend: [
      { month: "2026-10", total: 10, active: 5, atRisk: 3, lost: 2 },
      { month: "2026-11", total: 6, active: 3, atRisk: 2, lost: 1 },
    ],
    cohorts: [],
    mature: { from: "", to: "", observeDays: 90, buckets: { sameRequested: ["a"], sameUnrequested: [], other: [], none: ["f"] } },
    funnel: [
      { stage: "new", from: 1, reached: 6, inProgress: 0, stuck: ["f"] },
      { stage: "retained", from: 2, reached: 5, inProgress: 0, stuck: [] },
      { stage: "repeat", from: 3, reached: 5, inProgress: 2, stuck: ["e", "x"] },
      { stage: "vip", from: 6, reached: 1, inProgress: 1, stuck: [] },
    ],
    barbers: [],
    people: { a: person(100), b: person(100), c: person(100), d: person(300), e: person(200), f: person(40), g: person(0) },
    ...overrides,
  };
}

describe("pulseOf", () => {
  it("parte la clientela con visitas en activos, en riesgo y perdidos, con lo que dejaban", () => {
    const pulse = pulseOf(report());
    expect(pulse.total).toBe(6);
    expect(pulse.active).toEqual(["a", "b", "c"]);
    expect(pulse.atRisk).toEqual(["d", "e"]);
    expect(pulse.activeShare).toBe(50);
    expect(pulse.atRiskValue).toBe(500);
    expect(pulse.lostValue).toBe(40);
  });

  it("compara los activos con el cierre del mes anterior, en puntos", () => {
    expect(pulseOf(report()).activeDelta).toBe(0);
    expect(pulseOf(report({ trend: [{ month: "2026-11", total: 6, active: 3, atRisk: 2, lost: 1 }] })).activeDelta).toBeNull();
  });

  it("compara con el cierre que se elija: el mes pasado, hace 3 meses o el inicio del periodo", () => {
    // Arrange: seis cierres; los alejados y perdidos suben con el tiempo
    const trend = [
      { month: "2026-06", total: 10, active: 8, atRisk: 1, lost: 1 },
      { month: "2026-07", total: 10, active: 8, atRisk: 1, lost: 1 },
      { month: "2026-08", total: 10, active: 7, atRisk: 2, lost: 1 },
      { month: "2026-09", total: 10, active: 6, atRisk: 2, lost: 2 },
      { month: "2026-10", total: 10, active: 6, atRisk: 3, lost: 1 },
      { month: "2026-11", total: 10, active: 5, atRisk: 3, lost: 2 },
    ];
    // Act / Assert
    expect(pulseOf(report({ trend }), "month")).toMatchObject({ activeDelta: -10, atRiskDelta: 0, lostDelta: 1 });
    expect(pulseOf(report({ trend }), "quarter")).toMatchObject({ activeDelta: -20, atRiskDelta: 1, lostDelta: 1 });
    expect(pulseOf(report({ trend }), "period")).toMatchObject({ activeDelta: -30, atRiskDelta: 2, lostDelta: 1 });
    expect(parseCompare(new URLSearchParams("comparar=quarter"))).toBe("quarter");
    expect(parseCompare(new URLSearchParams("comparar=otra"))).toBe("month");
  });
});

describe("valueOf", () => {
  it("ignora ids que no están en el informe", () => {
    expect(valueOf(["a", "zz"], report().people)).toBe(100);
  });
});

describe("cohortCellOf", () => {
  const cohort = { month: "2026-08", ids: ["a", "b", "c"], windows: [{ days: 30, eligible: 2, returned: ["a"], missed: ["b"] }, { days: 90, eligible: 0, returned: [], missed: [] }], active: ["a"] };

  it("da el porcentaje sobre quienes ya tuvieron esos días", () => {
    expect(cohortCellOf(cohort, 30)).toMatchObject({ value: 50, eligible: 2 });
  });

  it("sin nadie con esos días todavía, no hay valor", () => {
    expect(cohortCellOf(cohort, 90).value).toBeNull();
    expect(cohortCellOf(cohort, 60).value).toBeNull();
  });
});

describe("matureOf", () => {
  it("suma los cuatro destinos y cuenta los que no volvieron", () => {
    expect(matureOf(report())).toEqual({ size: 2, returned: 1, share: 50, notReturned: ["f"] });
  });
});

describe("funnelOf", () => {
  it("la conversión mira solo a quienes ya se definieron: pasaron a la siguiente o se quedaron", () => {
    const { steps, leak } = funnelOf(report());
    expect(steps[0].conversion).toBe(83.3);
    expect(steps[1].conversion).toBe(100);
    expect(steps[2].conversion).toBe(33.3);
    expect(steps[3].conversion).toBeNull();
    expect(leak).toBe("repeat");
  });
});

describe("barberRowsOf y su orden", () => {
  const barbers = [
    { id: "b1", name: "Bruno", avatarUrl: null, branchIds: ["ri"], earned: ["a", "d", "f"], atRisk: ["d"], lost: ["f"], firstTimers: 4, keptFirstTimers: 1, shopServed: 2, leftTo: {}, cameFrom: {} },
    { id: "b2", name: "Ana", avatarUrl: null, branchIds: ["ma"], earned: [], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 5, leftTo: {}, cameFrom: {} },
  ];

  it("calcula su parte activa, lo que tiene en riesgo y cuántos nuevos se quedan con él", () => {
    const [bruno, ana] = barberRowsOf(report({ barbers }));
    expect(bruno).toMatchObject({ activeShare: 33.3, atRiskValue: 300, keepRate: 25 });
    expect(ana).toMatchObject({ activeShare: null, keepRate: null });
  });

  it("ordena y deja lo que no tiene dato al final", () => {
    const rows = barberRowsOf(report({ barbers }));
    expect(sortBarbers(rows, { key: "keepRate", dir: "asc" }).map((row) => row.id)).toEqual(["b1", "b2"]);
    expect(sortBarbers(rows, { key: "barber", dir: "asc" }).map((row) => row.id)).toEqual(["b2", "b1"]);
    expect(nextBarberSort(null, "earned")).toEqual({ key: "earned", dir: "desc" });
    expect(nextBarberSort({ key: "earned", dir: "desc" }, "earned")).toEqual({ key: "earned", dir: "asc" });
  });
});

describe("adviceOf", () => {
  it("ordena por lo que está en juego y manda a Seguimiento con su motivo", () => {
    const advice = adviceOf(report());
    expect(advice.map((item) => item.id)).toEqual(["atRisk", "secondVisit", "lost"]);
    expect(advice[0]).toMatchObject({ count: 2, value: 500, followUp: "slipping" });
    expect(advice[1]).toMatchObject({ count: 1, value: 50, share: 50, followUp: "noSecond" });
  });

  it("señala al barbero con quien vuelven bastantes menos nuevos que en la barbería", () => {
    const barbers = [
      { id: "b1", name: "Bruno", avatarUrl: null, branchIds: ["ri"], earned: [], atRisk: [], lost: [], firstTimers: 4, keptFirstTimers: 0, shopServed: 0, leftTo: {}, cameFrom: {} },
      { id: "b2", name: "Ana", avatarUrl: null, branchIds: ["ma"], earned: [], atRisk: [], lost: [], firstTimers: 6, keptFirstTimers: 6, shopServed: 0, leftTo: {}, cameFrom: {} },
    ];
    const barber = adviceOf(report({ barbers })).find((item) => item.id === "barber");
    expect(barber).toMatchObject({ barberId: "b1", share: 0, shopShare: 60, count: 4 });
  });

  it("sin nada que atender dice que la clientela va a su ritmo", () => {
    const calm = report({
      book: { conditions: { onRhythm: ["a"], due: [], learning: [], late: [], slipping: [], lost: [], none: [] }, wonBack: [] },
      mature: { from: "", to: "", observeDays: 90, buckets: { sameRequested: ["a"], sameUnrequested: [], other: [], none: [] } },
    });
    expect(adviceOf(calm).map((item) => item.id)).toEqual(["steady"]);
  });
});

describe("parseScope", () => {
  it("lee sede y meses, y descarta meses que no se ofrecen", () => {
    expect(parseScope(new URLSearchParams("sede=ri&meses=12"))).toEqual({ branch: "ri", months: 12, from: null, to: null });
    expect(parseScope(new URLSearchParams("meses=7"))).toEqual({ branch: null, months: 6, from: null, to: null });
    // 1, 2 y 3 meses (el trimestre) también; y un rango a mano, si viene completo y en orden
    expect(parseScope(new URLSearchParams("meses=3")).months).toBe(3);
    expect(parseScope(new URLSearchParams("desde=2026-09-01&hasta=2026-10-15"))).toMatchObject({ from: "2026-09-01", to: "2026-10-15" });
    expect(parseScope(new URLSearchParams("desde=2026-10-15&hasta=2026-09-01"))).toMatchObject({ from: null, to: null });
  });
});

describe("cambios de barbero en la cartera", () => {
  it("cuenta los que se fueron y llegaron, y avisa a quien se le va bastante más que a la barbería", () => {
    // Arrange: Bruno tiene 3 ganados y se le fueron 3 (50 %); Ana, 9 ganados y se le fue 1 (10 %). La barbería, 25 %.
    const rows = barberRowsOf(
      report({
        barbers: [
          { id: "b1", name: "Bruno", avatarUrl: null, branchIds: ["ri"], earned: ["a", "b", "c"], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 0, leftTo: { b2: ["x", "y", "w"] }, cameFrom: {} },
          { id: "b2", name: "Ana", avatarUrl: null, branchIds: ["ri"], earned: ["d", "e", "f", "g", "h", "i", "j", "k", "l"], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 0, leftTo: { b1: ["z"] }, cameFrom: { b1: ["x", "y", "w"] } },
        ],
      })
    );
    // Assert: se marca desde el 35 % (25 + 10)
    expect(rows.map((row) => [row.id, row.left, row.came, row.leftShare, row.switchWarn, row.switchLimit])).toEqual([
      ["b1", 3, 0, 50, true, 35],
      ["b2", 1, 3, 10, false, 35],
    ]);
  });

  it("con menos de tres que se fueron no avisa, aunque sea mucha parte de una cartera chica", () => {
    // Arrange: a Bruno se le fueron 2 de 4 (50 %)
    const rows = barberRowsOf(
      report({
        barbers: [
          { id: "b1", name: "Bruno", avatarUrl: null, branchIds: ["ri"], earned: ["a", "b"], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 0, leftTo: { b2: ["x", "y"] }, cameFrom: {} },
          { id: "b2", name: "Ana", avatarUrl: null, branchIds: ["ri"], earned: ["d", "e", "f", "g", "h", "i", "j", "k", "l", "m"], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 0, leftTo: {}, cameFrom: { b1: ["x", "y"] } },
        ],
      })
    );
    // Assert
    expect(rows[0].switchWarn).toBe(false);
  });
});
