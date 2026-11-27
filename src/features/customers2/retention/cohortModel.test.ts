import { describe, expect, it } from "vitest";
import type { RetentionPerson, RetentionReport } from "../retentionTypes";
import { cohortFilterOptionsOf, cohortGroupsOf, outcomesOf, parseCohortView } from "./cohortModel";

function person(overrides: Partial<RetentionPerson>): RetentionPerson {
  return { name: "Cliente", avatarUrl: null, branchId: "ri", stage: "new", condition: "learning", lastVisitAt: null, yearValue: 0, barberId: null, nextAt: null, firstVisitAt: null, firstBarberId: "b1", source: "instagram", ...overrides };
}

const window = (days: number, returned: string[], missed: string[]) => ({ days, eligible: returned.length + missed.length, returned, missed });

const report = {
  cohorts: [
    { month: "2026-08", ids: ["a", "b"], windows: [window(30, ["a"], ["b"]), window(60, ["a"], ["b"]), window(90, ["a", "b"], [])], active: ["a"] },
    { month: "2026-09", ids: [], windows: [window(30, [], []), window(60, [], []), window(90, [], [])], active: [] },
    { month: "2026-10", ids: ["c"], windows: [window(30, [], ["c"]), window(60, [], []), window(90, [], [])], active: ["c"] },
  ],
  people: {
    a: person({ firstBarberId: "b1", branchId: "ri", source: "instagram" }),
    b: person({ firstBarberId: "b2", branchId: "ma", source: null }),
    c: person({ firstBarberId: "b1", branchId: "ri", source: "instagram" }),
  },
} as unknown as RetentionReport;

describe("outcomesOf", () => {
  it("dice por persona si volvió en cada ventana, o si aún no tuvo esos días", () => {
    const c = outcomesOf(report).get("c");
    expect(c?.month).toBe("2026-10");
    expect(c?.windows.get(30)).toBe(false);
    expect(c?.windows.get(60)).toBeNull();
    expect(c?.active).toBe(true);
  });
});

describe("cohortGroupsOf", () => {
  it("por mes conserva todos los meses en orden, también los vacíos", () => {
    const groups = cohortGroupsOf(report, "month");
    expect(groups.map((group) => group.id)).toEqual(["2026-08", "2026-09", "2026-10"]);
    expect(groups[1].ids).toEqual([]);
    expect(groups[0].windows[0]).toMatchObject({ days: 30, returned: ["a"], missed: ["b"] });
  });

  it("por barbero de la primera visita reagrupa a la gente de todos los meses, del grupo más grande al más chico", () => {
    const groups = cohortGroupsOf(report, "barber");
    expect(groups.map((group) => [group.id, group.ids])).toEqual([
      ["b1", ["a", "c"]],
      ["b2", ["b"]],
    ]);
    expect(groups[0].windows[0]).toMatchObject({ returned: ["a"], missed: ["c"] });
    expect(groups[0].windows[1]).toMatchObject({ returned: ["a"], missed: [] });
  });

  it("por origen, quien no lo dijo cae en «sin dato»", () => {
    expect(cohortGroupsOf(report, "source").map((group) => group.id)).toEqual(["instagram", "unknown"]);
  });

  it("los filtros dejan solo a quien cumple, sin cambiar los meses que se muestran", () => {
    const groups = cohortGroupsOf(report, "month", { barber: "b1", source: null });
    expect(groups.map((group) => group.ids)).toEqual([["a"], [], ["c"]]);
    expect(cohortGroupsOf(report, "branch", { barber: null, source: "unknown" }).map((group) => group.id)).toEqual(["ma"]);
  });
});

describe("cohortFilterOptionsOf y parseCohortView", () => {
  it("ofrece los barberos y orígenes que aparecen", () => {
    expect(cohortFilterOptionsOf(report)).toEqual({ barbers: ["b1", "b2"], sources: ["instagram", "unknown"] });
  });

  it("lee la vista y los filtros de la URL y descarta una vista que no existe", () => {
    expect(parseCohortView(new URLSearchParams("verPor=barber&barberoInicial=b1"))).toEqual({ view: "barber", filters: { barber: "b1", source: null } });
    expect(parseCohortView(new URLSearchParams("verPor=foo")).view).toBe("month");
  });
});
