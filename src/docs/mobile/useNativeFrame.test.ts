import { expect, it } from "vitest";

import { SCREEN_HEIGHT } from "./nativePreview";
import { nextSize, type NativeFrameSize } from "./useNativeFrame";

const REST: NativeFrameSize = { piece: "select", height: 100, fullScreen: false, content: SCREEN_HEIGHT, open: false, lifted: false, floating: false, screen: false, leaving: false };
const OPEN = { type: "vaho:abierto", open: true, floating: false, screen: true } as const;

it("con una pantalla encima, el hueco de la pieza no cambia", () => {
  const open = nextSize(REST, OPEN, true);
  expect(open.lifted).toBe(true);
  expect(nextSize(open, { type: "vaho:alto", piece: "select", height: 48, fullScreen: false }, true)).toBe(open);
});

it("lo que nadie tocó no flota", () => {
  expect(nextSize(REST, OPEN, false).lifted).toBe(false);
});

it("la pantalla se despide y, si se queda, vuelve", () => {
  const leaving = nextSize(nextSize(REST, OPEN, true), { type: "vaho:sale" }, true);
  expect(leaving.leaving).toBe(true);
  expect(nextSize(leaving, OPEN, true)).toMatchObject({ open: true, lifted: true, leaving: false });
});

it("lo que se desplaza por dentro solo hace crecer el marco", () => {
  const grown = nextSize(REST, { type: "vaho:contenido", height: 900 }, false);
  expect(grown.content).toBe(900);
  expect(nextSize(grown, { type: "vaho:contenido", height: 700 }, false)).toBe(grown);
});

it("otra pieza empieza cerrada", () => {
  const next = nextSize(nextSize(REST, OPEN, true), { type: "vaho:alto", piece: "button", height: 60, fullScreen: false }, true);
  expect(next).toMatchObject({ piece: "button", height: 60, open: false, lifted: false });
});
