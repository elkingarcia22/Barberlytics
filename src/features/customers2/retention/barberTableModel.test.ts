import { describe, expect, it } from "vitest";
import type { BarberRow } from "./retentionModel";
import { NO_BARBER_FILTERS, activeBucketOf, countBarbers, earnedBucketOf, keepBucketOf, matchesBarber, needsAttention, parseBarberFilters, parseBarberSort } from "./barberTableModel";

function row(overrides: Partial<BarberRow>): BarberRow {
  return { id: "b", name: "Barbero", avatarUrl: null, branchIds: ["ri"], earned: [], atRisk: [], lost: [], firstTimers: 0, keptFirstTimers: 0, shopServed: 0, leftTo: {}, cameFrom: {}, activeShare: null, atRiskValue: 0, keepRate: null, left: 0, came: 0, leftShare: null, switchWarn: false, switchLimit: 20, ...overrides };
}

const bruno = row({ id: "b1", earned: ["a", "b", "c"], atRisk: ["a"], activeShare: 66.7, firstTimers: 4, keptFirstTimers: 1, keepRate: 25 });
const ana = row({ id: "b2", branchIds: ["ma"], earned: ["d"], activeShare: 100, firstTimers: 2, keptFirstTimers: 2, keepRate: 100 });
const nadie = row({ id: "b3" });

describe("tramos de cada columna", () => {
  it("clientes suyos: sin clientes, 1 o 2, 3 o más", () => {
    expect([bruno, ana, nadie].map(earnedBucketOf)).toEqual(["many", "few", "none"]);
  });

  it("siguen viniendo: todos, la mayoría, menos de la mitad o sin clientes", () => {
    expect([ana, bruno, row({ activeShare: 20 }), nadie].map(activeBucketOf)).toEqual(["all", "most", "few", "none"]);
  });

  it("volvieron con él se compara con la barbería", () => {
    expect(keepBucketOf(bruno, 50)).toBe("below");
    expect(keepBucketOf(ana, 50)).toBe("above");
    expect(keepBucketOf(nadie, 50)).toBe("none");
  });
});

describe("matchesBarber", () => {
  it("cruza los filtros de columna y los del panel", () => {
    const rows = [bruno, ana, nadie];
    const pick = (filters: Partial<typeof NO_BARBER_FILTERS>) => rows.filter((item) => matchesBarber(item, { ...NO_BARBER_FILTERS, ...filters }, 50)).map((item) => item.id);
    expect(pick({ atRisk: "yes" })).toEqual(["b1"]);
    expect(pick({ keep: "above" })).toEqual(["b2"]);
    expect(pick({ branch: "ma" })).toEqual(["b2"]);
    expect(pick({ attention: "yes" })).toEqual(["b1"]);
    expect(pick({ firstTimers: "no" })).toEqual(["b3"]);
  });

  it("atender incluye a quien perdió clientes aunque le vuelvan los nuevos", () => {
    expect(needsAttention(row({ lost: ["x"], keepRate: 90 }), 50)).toBe(true);
  });
});

describe("countBarbers y la URL", () => {
  it("cuenta cuántos caen en cada tramo", () => {
    expect(countBarbers([bruno, ana, nadie], earnedBucketOf)).toEqual(new Map([["many", 1], ["few", 1], ["none", 1]]));
  });

  it("lee filtros y orden de la URL y descarta lo que no existe", () => {
    const params = new URLSearchParams("carteraAlejan=yes&carteraVienen=raro&carteraSede=ri&carteraAtender=yes&carteraOrden=keepRate&carteraDir=asc");
    expect(parseBarberFilters(params)).toMatchObject({ atRisk: "yes", active: null, branch: "ri", attention: "yes" });
    expect(parseBarberSort(params)).toEqual({ key: "keepRate", dir: "asc" });
    expect(parseBarberSort(new URLSearchParams("carteraOrden=foo"))).toEqual({ key: "earned", dir: "desc" });
  });
});
