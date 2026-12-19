import { describe, expect, it } from "vitest";
import { ALL_ENTRIES } from "./index";

describe("enlaces entre fichas", () => {
  it("cada componente relacionado tiene ficha", () => {
    const known = new Set(ALL_ENTRIES.map((entry) => entry.id));
    const broken = ALL_ENTRIES.flatMap((entry) => (entry.related ?? []).filter((id) => !known.has(id)).map((id) => `${entry.id} → ${id}`));
    expect(broken).toEqual([]);
  });

  it("cada alternativa de «Cuándo usarlo» tiene ficha y no es la misma pieza", () => {
    const known = new Set(ALL_ENTRIES.map((entry) => entry.id));
    const broken = ALL_ENTRIES.flatMap((entry) => (entry.choose?.instead ?? []).filter(({ use }) => !known.has(use) || use === entry.id).map(({ use }) => `${entry.id} → ${use}`));
    expect(broken).toEqual([]);
  });

  it.each(["selection", "forms", "overlays", "data-display", "blocks"])("toda ficha de «%s» dice cuándo usarla", (group) => {
    const silent = ALL_ENTRIES.filter((entry) => entry.group === group && !(entry.choose?.when.length && entry.choose.instead.length)).map((entry) => entry.id);
    expect(silent).toEqual([]);
  });
});
