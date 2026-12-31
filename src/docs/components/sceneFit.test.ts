import { describe, expect, test } from "vitest";
import { fitScene } from "./sceneFit";

const STAGE = { w: 470, h: 530 };
const TILT = { x: 50, z: -14, lift: 80, perspective: 1400 };

describe("fitScene", () => {
  test("una pieza plana que ya cabe se queda centrada y a su tamaño", () => {
    expect(fitScene({ w: 200, h: 100 }, STAGE)).toMatchObject({ scale: 1, x: -0, y: -0 });
  });

  test("una pieza chica crece solo hasta el tope", () => {
    expect(fitScene({ w: 80, h: 40 }, STAGE, TILT, { max: 1.6 }).scale).toBe(1.6);
  });

  test("una pieza grande y girada se encoge hasta caber con su margen", () => {
    const { scale } = fitScene({ w: 470, h: 400 }, STAGE, TILT, { pad: 28 });
    expect(scale).toBeLessThan(1);
    expect(scale).toBeGreaterThan(0.5);
  });

  test("la capa levantada baja el conjunto para que quede en el centro", () => {
    expect(fitScene({ w: 300, h: 200 }, STAGE, TILT).y).toBeGreaterThan(0);
  });

  test("sin medidas todavía, no toca nada", () => {
    expect(fitScene({ w: 0, h: 0 }, STAGE, TILT)).toEqual({ scale: 1, x: 0, y: 0 });
  });
});
