import { describe, expect, test } from "vitest";
import { apcaContrast, contrastRatio, hexToChannels, hexToHsl, hexToRgb, hslToHex, luminous, mix, readableForeground, rgbToHex, shiftLightness } from "./color";

describe("hexToRgb / rgbToHex", () => {
  test("parses a 6-digit hex", () => {
    expect(hexToRgb("#0C5BEF")).toEqual([12, 91, 239]);
  });

  test("expands a 3-digit hex", () => {
    expect(hexToRgb("#fff")).toEqual([255, 255, 255]);
  });

  test("throws on an invalid value", () => {
    expect(() => hexToRgb("#zzz")).toThrow(/inválido/);
  });

  test("round-trips through rgbToHex", () => {
    expect(rgbToHex(...hexToRgb("#0c5bef"))).toBe("#0c5bef");
  });
});

describe("hexToHsl / hslToHex", () => {
  test("converts the Thema brand blue to its documented channels", () => {
    // el azul de marca hasta diciembre de 2026
    expect(hexToChannels("#0C5BEF")).toBe("219 90.4% 49.2%");
  });

  test("treats grays as zero saturation", () => {
    expect(hexToHsl("#808080")).toMatchObject({ h: 0, s: 0 });
  });

  test("round-trips a saturated color within one unit per channel", () => {
    const [r, g, b] = hexToRgb(hslToHex(hexToHsl("#E11D48")));
    expect(Math.abs(r - 0xe1)).toBeLessThanOrEqual(1);
    expect(Math.abs(g - 0x1d)).toBeLessThanOrEqual(1);
    expect(Math.abs(b - 0x48)).toBeLessThanOrEqual(1);
  });
});

describe("shiftLightness", () => {
  test("darkens with a negative delta", () => {
    expect(hexToHsl(shiftLightness("#0C5BEF", -8)).l).toBeCloseTo(hexToHsl("#0C5BEF").l - 8, 0);
  });

  test("clamps at the ends of the range", () => {
    expect(shiftLightness("#ffffff", 20)).toBe("#ffffff");
    expect(shiftLightness("#000000", -20)).toBe("#000000");
  });
});

describe("mix", () => {
  test("returns the endpoints at t=0 and t=1", () => {
    expect(mix("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mix("#000000", "#ffffff", 1)).toBe("#ffffff");
  });

  test("blends halfway", () => {
    expect(mix("#000000", "#ffffff", 0.5)).toBe("#808080");
  });
});

describe("contrast", () => {
  test("black on white is 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });

  test("picks white text on the brand blue and dark text on a pale yellow", () => {
    expect(readableForeground("#0C5BEF")).toBe("#ffffff");
    expect(readableForeground("#FBBF24")).toBe("#111827");
  });
});

describe("apcaContrast", () => {
  test("matches the APCA reference values for black and white", () => {
    expect(apcaContrast("#000000", "#ffffff")).toBeCloseTo(106.04, 1);
    expect(apcaContrast("#ffffff", "#000000")).toBeCloseTo(-107.88, 1);
  });

  test("is zero for the same color and grows with distance", () => {
    expect(apcaContrast("#777777", "#777777")).toBe(0);
    expect(Math.abs(apcaContrast("#ffffff", "#2d5cf7"))).toBeGreaterThan(Math.abs(apcaContrast("#111827", "#2d5cf7")));
  });
});

describe("luminous", () => {
  test("enciende un marrón sin cambiarle el matiz", () => {
    const [before, after] = [hexToHsl("#855F1E"), hexToHsl(luminous("#855F1E"))];
    expect(Math.abs(after.h - before.h)).toBeLessThanOrEqual(1);
    expect(after.l).toBeGreaterThan(before.l + 15);
  });

  test("deja igual un gris y el negro", () => {
    expect(luminous("#777777").toLowerCase()).toBe("#777777");
    expect(luminous("#000000")).toBe("#000000");
  });
});
