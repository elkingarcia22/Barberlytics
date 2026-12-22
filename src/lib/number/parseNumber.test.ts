import { describe, expect, test } from "vitest";

import { parseNumber } from "./parseNumber";

describe("parseNumber", () => {
  test.each([
    ["25.000", 0, 25000],
    ["1.250.000", 0, 1250000],
    ["1.250,50", 2, 1250.5],
    ["-3.000", 0, -3000],
    ["12,5", 1, 12.5],
    ["12.5", 1, 12.5],
    ["25 000", 0, 25000],
    ["1.125", 3, 1.125],
    ["0.125", 0, 0.125],
    ["3,", 1, 3],
  ])("«%s» con %i decimales es %d", (raw, decimals, expected) => {
    expect(parseNumber(raw, decimals)).toBe(expected);
  });

  test.each(["", "-", ".", "abc", "1.2.3"])("«%s» no es un número", (raw) => {
    expect(parseNumber(raw)).toBeNull();
  });
});
