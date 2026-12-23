import { expect, test } from "vitest";
import { chartNumber } from "./chartNumber";

test("escribe los miles y los decimales como en español", () => {
  expect(chartNumber(1240000, "es-CO")).toBe("1.240.000");
  expect(chartNumber(3.5, "es-CO")).toBe("3,5");
});
