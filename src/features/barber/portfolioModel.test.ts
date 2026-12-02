import { describe, expect, it } from "vitest";
import { activeShareOf, pathOf, scorecardOf } from "./portfolioModel";
import type { Portfolio } from "./portfolioTypes";

const conditions = (counts: Partial<Record<keyof Portfolio["book"]["conditions"], number>>) =>
  Object.fromEntries((["onRhythm", "due", "learning", "late", "slipping", "lost", "none"] as const).map((id) => [id, Array.from({ length: counts[id] ?? 0 }, (_, index) => `${id}${index}`)])) as Portfolio["book"]["conditions"];

describe("Mi cartera", () => {
  it("el camino: qué parte pasa a la siguiente etapa y dónde se le pierden más", () => {
    const { steps, leak } = pathOf([
      { stage: "new", from: 1, reached: 10, inProgress: 2, stuck: ["a", "b"] },
      { stage: "retained", from: 2, reached: 6, inProgress: 1, stuck: ["c", "d", "e"] },
      { stage: "repeat", from: 3, reached: 2, inProgress: 2, stuck: [] },
      { stage: "vip", from: 6, reached: 0, inProgress: 0, stuck: [] },
    ]);
    // Recurrente → VIP: nadie se ha definido todavía (0 pasaron, 0 se quedaron), así que no hay porcentaje.
    expect(steps.map((step) => step.conversion)).toEqual([75, 40, null, null]);
    expect(leak).toBe("retained");
  });

  it("el scorecard compara su reparto con el de la barbería", () => {
    const { rows, total } = scorecardOf({ from: "", to: "", observeDays: 90, own: { sameRequested: ["a", "b"], sameUnrequested: ["c"], other: [], none: ["d"] }, shop: { sameRequested: 10, sameUnrequested: 10, other: 10, none: 20 } });
    expect(total).toBe(4);
    expect(rows.map((row) => [row.id, row.share, row.shopShare])).toEqual([
      ["sameRequested", 50, 20],
      ["sameUnrequested", 25, 20],
      ["other", 0, 20],
      ["none", 25, 40],
    ]);
  });

  it("siguen viniendo: los que van a su ritmo, les toca o aprenden su ritmo, entre los que tienen visitas", () => {
    const portfolio = { book: { conditions: conditions({ onRhythm: 2, due: 1, learning: 1, late: 1, slipping: 0, lost: 1, none: 3 }), wonBack: [] } } as unknown as Portfolio;
    expect(activeShareOf(portfolio)).toBe(66.7);
  });
});
