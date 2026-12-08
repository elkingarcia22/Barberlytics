import { describe, expect, it } from "vitest";
import { railSelectionTiers, sharedBy, type RailActionSpec } from "./railActions";

const action = (id: string, extra: Partial<RailActionSpec> = {}): RailActionSpec => ({ id, label: id, icon: null, scope: ["single", "bulk"], ...extra });

describe("sharedBy", () => {
  it("solo es cierto si todos los marcados la admiten", () => {
    expect(sharedBy([1, 2, 3], (n) => n > 0)).toBe(true);
    expect(sharedBy([1, -2, 3], (n) => n > 0)).toBe(false);
  });

  it("sin nada marcado no ofrece nada", () => {
    expect(sharedBy([], () => true)).toBe(false);
  });
});

describe("railSelectionTiers", () => {
  it("pliega lo declarado overflow y lo que pasa del límite", () => {
    const actions = [action("a"), action("b"), action("c", { overflow: true }), action("d"), action("e", { overflow: true })];
    const { inline, folded } = railSelectionTiers(actions, 2, 2);
    expect(inline.map((a) => a.id)).toEqual(["a", "b"]);
    expect(folded.map((a) => a.id)).toEqual(["c", "d", "e"]);
  });

  it("un único sobrante se queda a la vista", () => {
    const actions = [action("a"), action("b", { overflow: true })];
    const { inline, folded } = railSelectionTiers(actions, 2, 3);
    expect(inline.map((a) => a.id)).toEqual(["a", "b"]);
    expect(folded).toEqual([]);
  });
});
