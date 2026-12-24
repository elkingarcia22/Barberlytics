import { clampView, coverScale, cropArea, guideIn, MAX_ZOOM, turned } from "./cropMath";

const PHOTO = { width: 900, height: 600 };
const GUIDE = { width: 300, height: 300 };

test("la foto cubre la guía por su lado corto", () => {
  expect(coverScale(PHOTO, GUIDE)).toBe(0.5);
});

test("un giro de 90 grados cambia el ancho por el alto", () => {
  expect(turned(PHOTO, 90)).toEqual({ width: 600, height: 900 });
  expect(turned(PHOTO, 180)).toEqual(PHOTO);
});

test("la foto no se puede arrastrar hasta dejar un hueco en la guía", () => {
  expect(clampView({ x: 999, y: 999, zoom: 1 }, PHOTO, GUIDE)).toEqual({ x: 75, y: 0, zoom: 1 });
  expect(clampView({ x: 0, y: 0, zoom: 99 }, PHOTO, GUIDE).zoom).toBe(MAX_ZOOM);
});

test("el trozo recortado sale en píxeles de la foto y dentro de ella", () => {
  expect(cropArea({ x: 0, y: 0, zoom: 1 }, PHOTO, GUIDE)).toEqual({ x: 150, y: 0, width: 600, height: 600 });
  expect(cropArea({ x: 75, y: 0, zoom: 1 }, PHOTO, GUIDE)).toEqual({ x: 0, y: 0, width: 600, height: 600 });
});

test("la guía respeta la proporción y cabe en el lienzo", () => {
  expect(guideIn(340, 16 / 9, 10).height).toBeCloseTo(180);
  expect(guideIn(340, 1, 10)).toEqual({ width: 320, height: 320 });
});
