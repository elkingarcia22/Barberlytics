import { describe, expect, it } from "vitest";
import { dropSeverityOf, ratingDropTone, trendVariantOf } from "./clientLabels";

describe("dropSeverityOf", () => {
  it("con la calificación a la vista, manda dónde quedó: desde 4 amarillo, desde 3 naranja, menos rojo", () => {
    // Alejandro: de 5 a 4, ponderado 4,4. Bajó un punto entero, pero sigue siendo un buen cliente.
    expect(dropSeverityOf(-1, 4.4)).toBe("caution");
    expect(dropSeverityOf(-0.4, 4)).toBe("caution");
    expect(dropSeverityOf(-0.6, 3.6)).toBe("warning");
    expect(dropSeverityOf(-1.5, 3)).toBe("warning");
    expect(dropSeverityOf(-0.5, 2.8)).toBe("negative");
  });

  it("sin la calificación, gradúa por el tamaño de la bajada", () => {
    expect(dropSeverityOf(-0.4)).toBe("caution");
    expect(dropSeverityOf(-0.7)).toBe("warning");
    expect(dropSeverityOf(-1)).toBe("negative");
    expect(dropSeverityOf(null)).toBe("negative");
  });
});

describe("trendVariantOf y ratingDropTone", () => {
  it("subir y mantenerse no cambian; bajar usa la gravedad", () => {
    expect(trendVariantOf("up", 0.6, 4.8)).toBe("positive");
    expect(trendVariantOf("steady", 0.1, 4)).toBe("secondary");
    expect(trendVariantOf("down", -1, 4.4)).toBe("caution");
    expect(ratingDropTone(-0.3, 4.1)).toBe("caution");
    expect(ratingDropTone(0.3, 4.1)).toBeUndefined();
  });
});
