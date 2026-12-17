import { describe, expect, it } from "vitest";
import { appointmentsOfDay, isSeededDay, noteAppended } from "./dayIndex";
import type { MockAppointment } from "./seed";

const at = (id: string, branchId: string, start: string) => ({ id, branchId, start }) as unknown as MockAppointment;

describe("dayIndex", () => {
  it("devuelve las citas del día y la sucursal, en el orden de la agenda", () => {
    const agenda = [at("a", "b1", "2026-10-20T09:00:00"), at("b", "b2", "2026-10-20T09:00:00"), at("c", "b1", "2026-10-20T11:00:00"), at("d", "b1", "2026-10-21T09:00:00")];
    expect(appointmentsOfDay(agenda, "b1", "2026-10-20").map((item) => item.id)).toEqual(["a", "c"]);
    expect(appointmentsOfDay(agenda, "b1", "2026-10-22")).toEqual([]);
  });

  it("se rehace cuando la agenda se reemplaza", () => {
    const first = [at("a", "b1", "2026-10-20T09:00:00")];
    expect(appointmentsOfDay(first, "b1", "2026-10-20")).toHaveLength(1);
    const replaced = first.map((item) => ({ ...item, start: "2026-10-21T09:00:00" }));
    expect(appointmentsOfDay(replaced, "b1", "2026-10-20")).toEqual([]);
    expect(appointmentsOfDay(replaced, "b1", "2026-10-21")).toHaveLength(1);
  });

  it("ve lo que se empuja al final, avisado o no", () => {
    const agenda = [at("a", "b1", "2026-10-20T09:00:00")];
    appointmentsOfDay(agenda, "b1", "2026-10-20");
    const added = [at("b", "b1", "2026-10-20T10:00:00")];
    agenda.push(...added);
    noteAppended(agenda, added);
    expect(appointmentsOfDay(agenda, "b1", "2026-10-20").map((item) => item.id)).toEqual(["a", "b"]);
    agenda.push(at("c", "b1", "2026-10-20T12:00:00"));
    expect(appointmentsOfDay(agenda, "b1", "2026-10-20").map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("no deja que quien recibe las citas cambie el índice", () => {
    const agenda = [at("a", "b1", "2026-10-20T09:00:00")];
    appointmentsOfDay(agenda, "b1", "2026-10-20").pop();
    expect(appointmentsOfDay(agenda, "b1", "2026-10-20")).toHaveLength(1);
  });

  it("sabe qué días ya se generaron aunque la lista crezca", () => {
    const seeded = ["b1:2026-10-20"];
    expect(isSeededDay(seeded, "b1", "2026-10-20")).toBe(true);
    expect(isSeededDay(seeded, "b1", "2026-10-21")).toBe(false);
    seeded.push("b1:2026-10-21");
    expect(isSeededDay(seeded, "b1", "2026-10-21")).toBe(true);
  });
});
