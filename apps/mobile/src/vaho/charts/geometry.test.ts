import { barPath, compactNumber, formatNumber, indexAt, ringArcs, segmentAt, shareText, signedNumber, valueScale, visibleLabels, waffleOwners, yOf } from "./geometry";
import { figureSize } from "./MetricCard";

const segments = [
  { id: "a", value: 50, color: "#000000" },
  { id: "zero", value: 0, color: "#111111" },
  { id: "b", value: 50, color: "#222222" },
];

describe("la escala de valores", () => {
  test("parte de cero en barras y áreas, y sigue el dato en una línea", () => {
    expect(valueScale([80, 100], true).min).toBe(0);
    expect(valueScale([80, 100], false).min).toBeGreaterThan(0);
  });
  test("con negativos baja de cero y el cero queda dentro del lienzo", () => {
    const scale = valueScale([-600, 3300], true);
    expect(scale.min).toBeLessThan(0);
    expect(yOf(0, scale, 100)).toBeGreaterThan(0);
    expect(yOf(0, scale, 100)).toBeLessThan(100);
  });
  test.each([[[]], [[null, null]], [[0, 0]], [[5, 5]], [[-5]]])("%j no da una escala vacía", (values) => {
    const scale = valueScale(values, false);
    expect(scale.max).toBeGreaterThan(scale.min);
  });
});

test("el dedo cae en su categoría y fuera del lienzo se queda en la orilla", () => {
  expect(indexAt(-20, 100, 5)).toBe(0);
  expect(indexAt(50, 100, 5)).toBe(2);
  expect(indexAt(500, 100, 5)).toBe(4);
  expect(indexAt(10, 0, 5)).toBe(-1);
});

test("los rótulos se saltan a la misma distancia cuando no caben", () => {
  expect(visibleLabels(7, 7)).toHaveLength(7);
  expect(visibleLabels(30, 4)).toEqual([0, 8, 16, 24]);
});

test("una barra más baja que su esquina no se pinta al revés", () => {
  expect(barPath(0, 100, 99, 20, 4)).toBe("M0,100V100Q0,99 1,99H19Q20,99 20,100V100Z");
});

describe("el anillo", () => {
  test("las partes en cero no se pintan", () => {
    expect(ringArcs(segments, 100).map((arc) => arc.id)).toEqual(["a", "b"]);
    expect(ringArcs([{ id: "a", value: 0, color: "#000000" }], 100)).toEqual([]);
  });
  test("tocar da la porción de ese lado, y nada en el centro o en la esquina", () => {
    expect(segmentAt(150, 80, segments, 160, 20, false)).toBe("a");
    expect(segmentAt(10, 80, segments, 160, 20, false)).toBe("b");
    expect(segmentAt(80, 80, segments, 160, 20, false)).toBeNull();
    expect(segmentAt(0, 0, segments, 160, 20, false)).toBeNull();
  });
  test("medio anillo: de izquierda a derecha, y abajo no hay nada", () => {
    expect(segmentAt(12, 70, segments, 160, 20, true)).toBe("a");
    expect(segmentAt(148, 70, segments, 160, 20, true)).toBe("b");
    expect(segmentAt(80, 150, segments, 160, 20, true)).toBeNull();
  });
});

test("el waffle siempre tiene cien celdas", () => {
  const thirds = ["a", "b", "c"].map((id) => ({ id, value: 1, color: "#000000" }));
  expect(waffleOwners(thirds, 10)).toHaveLength(100);
});

test("las cifras se escriben en español", () => {
  expect(formatNumber(1240)).toBe("1.240");
  expect(compactNumber(840_000)).toBe("840 mil");
  expect(compactNumber(1_200_000)).toBe("1,2 M");
  expect(signedNumber(3.2)).toBe("+3,2");
  expect(signedNumber(-4)).toBe("-4");
  expect(shareText(1, 0)).toBe("0 %");
});

test("una cifra larga baja de tamaño solo si no cabe", () => {
  expect(figureSize("$ 24.860.000", 295)).toBe(28);
  expect(figureSize("$ 24.860.000", 125)).toBe(15);
  expect(figureSize("357", 125)).toBe(28);
});
