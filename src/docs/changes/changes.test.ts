import { describe, expect, test } from "vitest";
import { ALL_ENTRIES, findEntry, type DocEntry } from "../registry";
import { RETIRED, changesByDay, parseChangeDate } from "./changes";

const entry = (id: string, history: NonNullable<NonNullable<DocEntry["visual"]>["history"]>): DocEntry => ({ id, name: id.toUpperCase(), group: "ui", description: "", importPath: "", examples: [], visual: { history } }) as DocEntry;

describe("cambios del sistema", () => {
  test("lee la fecha como se escribe en las fichas", () => {
    expect(parseChangeDate("8 oct 2026")).toBe("2026-10-08");
    expect(parseChangeDate("8 de octubre")).toBeNull();
  });

  test("ordena los días del más nuevo al más viejo y junta las piezas nuevas", () => {
    const days = changesByDay([entry("b", [{ date: "20 sep 2026", title: "Nace B", body: "" }]), entry("a", [{ date: "2 oct 2026", title: "Más ancho", body: "x" }, { date: "20 sep 2026", title: "Nace A", body: "" }])], []);
    expect(days.map((day) => day.iso)).toEqual(["2026-10-02", "2026-09-20"]);
    expect(days[1].changes).toEqual([{ kind: "new", title: "Piezas nuevas", body: "", pieces: [{ id: "a", name: "A" }, { id: "b", name: "B" }] }]);
  });

  test("un cambio contado igual en dos fichas sale una vez con las dos", () => {
    const same = { date: "2 oct 2026", title: "Más ancho", body: "x" };
    const [day] = changesByDay([entry("a", [same]), entry("b", [same])], []);
    expect(day.changes).toHaveLength(1);
    expect(day.changes[0].pieces.map((piece) => piece.id)).toEqual(["a", "b"]);
  });

  test("lo que rompe va primero y dice qué hacer", () => {
    const [day] = changesByDay([entry("a", [{ date: "2 oct 2026", title: "Otro", body: "" }, { date: "2 oct 2026", title: "Sin `tone`", body: "", breaking: "Usa `variant`." }])], []);
    expect(day.changes[0]).toMatchObject({ kind: "breaking", action: "Usa `variant`." });
  });

  test("todas las fechas de las fichas y de lo retirado se entienden", () => {
    const dates = [...ALL_ENTRIES.flatMap((item) => (item.visual?.history ?? []).map((change) => `${item.id}: ${change.date}`)), ...RETIRED.map((item) => `retirado: ${item.date}`)];
    expect(dates.filter((line) => !parseChangeDate(line.split(": ")[1]))).toEqual([]);
  });

  test("cada pieza que sustituye a una retirada existe", () => {
    expect(RETIRED.flatMap((item) => item.use).filter((id) => !findEntry(id))).toEqual([]);
  });
});
