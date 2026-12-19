import { describe, expect, it } from "vitest";
import { ALL_ENTRIES } from "./index";

describe("enlaces entre fichas", () => {
  it("cada componente relacionado tiene ficha", () => {
    const known = new Set(ALL_ENTRIES.map((entry) => entry.id));
    const broken = ALL_ENTRIES.flatMap((entry) => (entry.related ?? []).filter((id) => !known.has(id)).map((id) => `${entry.id} → ${id}`));
    expect(broken).toEqual([]);
  });
});
