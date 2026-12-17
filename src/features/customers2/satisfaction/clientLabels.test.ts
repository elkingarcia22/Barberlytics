import { describe, expect, it } from "vitest";
import { ratingDropTone, trendVariantOf } from "./clientLabels";

describe("trendVariantOf", () => {
  it("una bajada leve sale en amarillo, una media en naranja y una fuerte en rojo", () => {
    expect(trendVariantOf("down", -0.4)).toBe("caution");
    expect(trendVariantOf("down", -0.5)).toBe("warning");
    expect(trendVariantOf("down", -0.9)).toBe("warning");
    expect(trendVariantOf("down", -1)).toBe("negative");
    expect(trendVariantOf("down", -2.3)).toBe("negative");
  });

  it("sin el tamaño del cambio una bajada sigue en rojo; subir y mantenerse no cambian", () => {
    expect(trendVariantOf("down", null)).toBe("negative");
    expect(trendVariantOf("up", 0.6)).toBe("positive");
    expect(trendVariantOf("steady", 0.1)).toBe("secondary");
  });
});

describe("ratingDropTone", () => {
  it("gradúa la bajada del promedio y deja el resto al signo", () => {
    expect(ratingDropTone(-0.4)).toBe("caution");
    expect(ratingDropTone(-0.7)).toBe("warning");
    expect(ratingDropTone(-1.2)).toBe("negative");
    expect(ratingDropTone(0.3)).toBeUndefined();
  });
});
