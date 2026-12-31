import { describe, expect, test } from "vitest";
import type { Absence } from "@/features/team/workforce";
import type { TimeBlock } from "../types";
import { countFilters, filterTimeOff, NO_FILTERS, timeOffRows } from "./timeOffFilters";

const TODAY = "2026-12-31";
const absence = (id: string, over: Partial<Absence>) => ({ id, memberId: "b1", kind: "vacation", status: "pending", startDate: "2027-01-04", endDate: "2027-01-08", affected: [], ...over }) as Absence;
const block = (id: string, over: Partial<TimeBlock> = {}) => ({ id, barberId: "b2", category: "lunch", startDate: "2027-01-02", endDate: "2027-01-02", ...over }) as TimeBlock;

const rows = timeOffRows(
  [
    absence("lejos", { startDate: "2027-03-01", endDate: "2027-03-02" }),
    absence("con-citas", { affected: [{ id: "c1", start: "2027-01-05T11:00:00", client: "Gael" }] }),
    absence("rechazada", { status: "rejected" }),
    absence("pasada", { startDate: "2026-12-01", endDate: "2026-12-02" }),
  ],
  [block("almuerzo"), block("blk_abs_x")],
  TODAY
);
const ids = (filters: Partial<typeof NO_FILTERS>) => filterTimeOff(rows, { ...NO_FILTERS, ...filters }, TODAY).map((row) => row.id);

describe("la lista de ausencias y bloqueos", () => {
  test("junta lo vigente por fecha, sin rechazadas, pasadas ni el bloqueo que deja una ausencia", () => {
    expect(rows.map((row) => row.id)).toEqual(["almuerzo", "con-citas", "lejos"]);
  });

  test("filtra por tipo, barbero y cuándo", () => {
    expect(ids({ kind: "block" })).toEqual(["almuerzo"]);
    expect(ids({ barberId: "b1" })).toEqual(["con-citas", "lejos"]);
    expect(ids({ when: "week" })).toEqual(["almuerzo", "con-citas"]);
    expect(ids({ when: "later" })).toEqual(["lejos"]);
  });

  test("por citas solo cuenta ausencias: de un bloqueo no se sabe", () => {
    expect(ids({ booked: "with" })).toEqual(["con-citas"]);
    expect(ids({ booked: "without" })).toEqual(["lejos"]);
  });

  test("dice cuántos filtros hay puestos", () => {
    expect(countFilters(NO_FILTERS)).toBe(0);
    expect(countFilters({ ...NO_FILTERS, kind: "sick", booked: "with" })).toBe(2);
  });
});
