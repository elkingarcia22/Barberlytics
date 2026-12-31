import { describe, expect, test } from "vitest";
import { linkCandidates, linkChanges, unlinkChanges, type LinkChange } from "./linkModel";
import type { Appointment } from "./types";

const appt = (id: string, time: string, linkId: string | null = null, status = "scheduled") => ({ id, barberId: "a", clientId: "c", start: `2026-12-23T${time}:00`, durationMin: 30, status, linkId }) as unknown as Appointment;
const pairs = (changes: readonly LinkChange[]) => changes.map(({ item, linkId }) => [item.id, linkId]);

describe("enlazar y separar citas", () => {
  test("se ofrecen las vivas que no van ya con ella, en orden", () => {
    const current = appt("1", "10:00", "x");
    const day = [appt("4", "12:00"), current, appt("2", "11:00", "x"), appt("3", "09:00", "y"), appt("5", "13:00", null, "cancelled")];
    expect(linkCandidates(day, current).map(({ id }) => id)).toEqual(["3", "4"]);
  });

  test("dos sueltas estrenan grupo", () => {
    const [a, b] = [appt("1", "10:00"), appt("2", "11:00")];
    expect(linkChanges([a, b], a, b)).toMatchObject({ count: 2 });
    expect(pairs(linkChanges([a, b], a, b).changes)).toEqual([["1", "lnk_1"], ["2", "lnk_1"]]);
  });

  test("dos grupos quedan en uno, y solo cambian las que venían del otro", () => {
    const day = [appt("1", "10:00", "x"), appt("2", "11:00", "x"), appt("3", "12:00", "y"), appt("4", "13:00", "y")];
    const { changes, count } = linkChanges(day, day[0], day[2]);
    expect(count).toBe(4);
    expect(pairs(changes)).toEqual([["3", "x"], ["4", "x"]]);
  });

  test("de un grupo de tres sale una; de uno de dos, las dos quedan sueltas", () => {
    const three = [appt("1", "10:00", "x"), appt("2", "11:00", "x"), appt("3", "12:00", "x")];
    expect(pairs(unlinkChanges(three, three[1]))).toEqual([["2", null]]);
    expect(pairs(unlinkChanges(three.slice(0, 2), three[1]))).toEqual([["2", null], ["1", null]]);
  });
});
