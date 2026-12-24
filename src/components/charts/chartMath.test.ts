import { describe, expect, test } from "vitest";
import { GOLD_MIX, goldRamp } from "./chartMath";

describe("escala dorada", () => {
  test("un reparto de siete partes no repite ningún color, en claro ni en oscuro", () => {
    for (const surface of ["#ffffff", "#141414"]) {
      const ramp = goldRamp("#b8862f", surface);
      expect(ramp).toHaveLength(GOLD_MIX.length);
      expect(new Set(ramp).size).toBe(7);
    }
  });
});
