import { describe, expect, test } from "vitest";
import { progressiveCommission, scaleProblem, tierPercent } from "./scale";

const TIERS = [
  { from: 2000, percent: 60 },
  { from: 1000, percent: 50 },
];

describe("comisión por escala", () => {
  test("desde cero: vale el tramo alcanzado y, por debajo del primero, el de partida", () => {
    expect(tierPercent(TIERS, 40, 999)).toBe(40);
    expect(tierPercent(TIERS, 40, 1000)).toBe(50);
    expect(tierPercent(TIERS, 40, 5000)).toBe(60);
  });

  test("por tramos: cada parte de la venta paga lo suyo", () => {
    expect(progressiveCommission(TIERS, 40, 0, 2500)).toBe(1000 * 0.4 + 1000 * 0.5 + 500 * 0.6);
  });

  test("por tramos: partir la venta en citas da lo mismo que de una vez", () => {
    const whole = progressiveCommission(TIERS, 40, 0, 2500);
    const parts = progressiveCommission(TIERS, 40, 0, 900) + progressiveCommission(TIERS, 40, 900, 700) + progressiveCommission(TIERS, 40, 1600, 900);
    expect(parts).toBeCloseTo(whole, 2);
  });

  test("dice qué le falta a una escala", () => {
    expect(scaleProblem([])).toBe("empty");
    expect(scaleProblem([{ from: 0, percent: 120 }])).toBe("invalid");
    expect(scaleProblem([{ from: 100, percent: 40 }, { from: 100, percent: 50 }])).toBe("repeated");
    expect(scaleProblem(TIERS)).toBeNull();
  });
});
