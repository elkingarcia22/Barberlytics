import { describe, expect, test } from "vitest";
import { splitMulti } from "./formulaFields";
import { cutFormulaSchema, formulaLine } from "./loyalty";

describe("fórmulas", () => {
  test("una fórmula vieja de texto libre se lee como corte, sin campos vacíos", () => {
    // Arrange / Act
    const formula = cutFormulaSchema.parse({ tool: "Clipper", guard: "1 a los lados", fade: "", beard: "", products: "Cera mate", notes: "Remolino" });
    // Assert
    expect(formula).toEqual({ service: "haircut", fields: { tool: "Clipper", guard: "1 a los lados", products: "Cera mate" }, notes: "Remolino" });
    expect(formulaLine(formula)).toBe("Clipper · 1 a los lados · Cera mate");
  });

  test("una fórmula nueva conserva su servicio; uno desconocido queda como otro", () => {
    expect(cutFormulaSchema.parse({ service: "color", fields: { developer: "20 vol" }, notes: "" }).service).toBe("color");
    expect(cutFormulaSchema.parse({ service: "manicure", fields: {}, notes: "" }).service).toBe("other");
  });

  test("las opciones varias se separan como se guardan", () => {
    expect(splitMulti("Cera mate, Spray,  ")).toEqual(["Cera mate", "Spray"]);
  });
});
