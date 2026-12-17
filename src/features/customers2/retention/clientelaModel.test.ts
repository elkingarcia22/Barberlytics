import { describe, expect, it } from "vitest";
import type { BookClientState, BookRow } from "../types";
import { avgYearOf, clientelaOf } from "./clientelaModel";

const baseState: BookClientState = {
  stage: "repeat",
  completedVisits: 4,
  cancellations: 0,
  noShows: 0,
  firstVisitAt: "2026-06-01T10:00:00.000Z",
  lastVisitAt: "2026-10-01T10:00:00.000Z",
  rhythmDays: 21,
  condition: { kind: "onRhythm", expectedAt: "2026-10-22T10:00:00.000Z" },
  relationship: { kind: "barber", barberId: "b1", since: "2026-08-01T10:00:00.000Z" },
  wonBackAt: null,
  nextAppointment: null,
};

function row(id: string, state: Partial<BookClientState> = {}, extra: Partial<BookRow> = {}): BookRow {
  return { id, name: id, phone: "3000000000", avatarUrl: null, email: "", branchId: "ma", preferredBarberId: null, medicalNotes: 0, tags: [], source: null, ltv: 100, restrictions: [], promo: null, experience: null, moment: null, ...extra, state: { ...baseState, ...state } };
}

const report = { branch: null, cohorts: [{ month: "2026-11", ids: ["a", "ghost"], windows: [], active: [] }] };

describe("clientelaOf", () => {
  const rows = [
    row("a", { completedVisits: 1, rhythmDays: null, stage: "new", noShows: 1 }, { ltv: 50, source: "instagram" }),
    row("b", { completedVisits: 3, rhythmDays: 14, cancellations: 1, nextAppointment: { start: "2026-12-20", barberId: null, newToBarber: false } }, { ltv: 300 }),
    row("c", { completedVisits: 12, rhythmDays: 30, stage: "vip", relationship: { kind: "shop", barberId: null, since: null } }, { ltv: 1000, branchId: "lp" }),
    row("d", { completedVisits: 0, rhythmDays: null, stage: "none" }, { ltv: 0 }),
  ];

  it("cuenta solo a quien tiene visitas cobradas y deja fuera a los nuevos que no están", () => {
    const numbers = clientelaOf(rows, report);
    expect(numbers.clients).toEqual(["a", "b", "c"]);
    expect(numbers.newcomers).toEqual(["a"]);
  });

  it("lee ritmo, visitas, cumplimiento y próxima cita como la ficha", () => {
    const numbers = clientelaOf(rows, report);
    expect(numbers.medianRhythm).toBe(22);
    expect(numbers.avgVisits).toBeCloseTo(16 / 3);
    // 16 cumplidas de 18 reservadas.
    expect(numbers.reliability).toBe(88.9);
    expect(numbers.noShowers).toEqual(["a"]);
    expect(numbers.withNext).toEqual(["b"]);
    expect(numbers.shopOnly).toEqual(["c"]);
  });

  it("reparte por ritmo, visitas y etapa", () => {
    const numbers = clientelaOf(rows, report);
    expect(numbers.rhythm.find((bucket) => bucket.id === "w2")?.ids).toEqual(["b"]);
    expect(numbers.rhythm.find((bucket) => bucket.id === "w6")?.ids).toEqual(["c"]);
    expect(numbers.visits.map((bucket) => bucket.ids)).toEqual([["a"], ["b"], [], ["c"]]);
    expect(numbers.stages.find((stage) => stage.id === "vip")?.ids).toEqual(["c"]);
  });

  it("dice cuánto del valor deja el grupo que más deja", () => {
    const numbers = clientelaOf(rows, report);
    expect(numbers.value[0].ids).toEqual(["c"]);
    expect(numbers.topShare).toBe(74.1);
    expect(numbers.sources[0]).toEqual({ id: "unknown", ids: ["b", "c"] });
  });

  it("respeta la sede del informe", () => {
    expect(clientelaOf(rows, { ...report, branch: "lp" }).clients).toEqual(["c"]);
  });
});

describe("avgYearOf", () => {
  it("promedia lo del último año de quienes están en el informe", () => {
    const people = { a: { yearValue: 100 }, b: { yearValue: 300 } } as never;
    expect(avgYearOf({ people }, ["a", "b", "x"])).toBe(200);
  });
});
