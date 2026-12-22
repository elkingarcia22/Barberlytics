import { describe, expect, test } from "vitest";
import { ALL_ENTRIES } from "../registry";
import { changeItems, changeWeeks } from "./changeItems";
import { changesByDay } from "./changes";

describe("cambios para la página", () => {
  test("cada cambio sale una vez y con id propio", () => {
    const days = changesByDay(ALL_ENTRIES);
    const items = changeItems(days);
    expect(items).toHaveLength(days.reduce((sum, day) => sum + day.changes.length, 0));
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  });

  test("las semanas van de lunes a domingo y marcan lo que rompe", () => {
    const weeks = changeWeeks([
      { iso: "2026-12-22", kind: "change" },
      { iso: "2026-12-16", kind: "breaking" },
      { iso: "2026-12-16", kind: "new" },
    ]);
    expect(weeks.map((week) => week[0].iso)).toEqual(["2026-12-14", "2026-12-21"]);
    expect(weeks[0][2]).toEqual({ iso: "2026-12-16", count: 2, hasBreaking: true, isOutside: false });
    expect(weeks[0][0].isOutside).toBe(true);
    expect(weeks[1][2].isOutside).toBe(true);
  });

  test("sin cambios no hay semanas", () => {
    expect(changeWeeks([])).toEqual([]);
  });
});
