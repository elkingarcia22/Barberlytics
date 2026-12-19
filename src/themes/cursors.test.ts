import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { cn } from "@/lib/utils";
import { BARBER_CURSOR_IDS, BARBER_CURSORS, barberCursorSvg, buildCursorTokens, CURSOR_SIZE_PX } from "./cursors";

describe("tijeras de la agenda", () => {
  test("cada token lleva el dibujo, su punto de clic y un puntero del sistema al final", () => {
    const tokens = buildCursorTokens();
    for (const id of BARBER_CURSOR_IDS) {
      const { hotspot, fallback } = BARBER_CURSORS[id];
      expect(tokens[`--cursor-${id}`]).toMatch(/^url\("data:image\/svg\+xml,[^"]+"\) \d+ \d+, pointer$/);
      expect(tokens[`--cursor-${id}`].endsWith(`${hotspot.join(" ")}, ${fallback}`)).toBe(true);
      for (const point of hotspot) expect(point).toBeLessThan(CURSOR_SIZE_PX);
    }
  });

  test("va en tinta y claro, y el SVG es válido", () => {
    for (const id of BARBER_CURSOR_IDS) {
      const svg = barberCursorSvg(id);
      // Como los del sistema: solo tinta y claro, sin el color del tema.
      expect(new Set(svg.match(/#[0-9a-f]{6}/gi))).toEqual(new Set(["#16181d", "#ffffff"]));
      expect(new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror")).toBeNull();
    }
  });

  test("tokens.css las declara con su respaldo, también para quien pide más contraste", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8");
    for (const id of BARBER_CURSOR_IDS) {
      expect(css).toContain(`--cursor-${id}: ${BARBER_CURSORS[id].fallback};`);
      expect(css).toContain(`--cursor-${id}: ${BARBER_CURSORS[id].fallback} !important;`);
    }
  });

  test("una clase de puntero propia reemplaza a la anterior", () => {
    expect(cn("cursor-pointer", "cursor-book")).toBe("cursor-book");
    expect(cn("cursor-book", "cursor-not-allowed")).toBe("cursor-not-allowed");
  });
});
