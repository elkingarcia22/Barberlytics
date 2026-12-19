import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { cn } from "@/lib/utils";
import { BARBER_CURSOR_IDS, BARBER_CURSORS, barberCursorSvg, buildCursorTokens, CURSOR_SIZE_PX } from "./cursors";

describe("punteros de la barbería", () => {
  test("cada token lleva el dibujo, su punto de clic y un puntero del sistema al final", () => {
    const tokens = buildCursorTokens("#0C5BEF");
    for (const id of BARBER_CURSOR_IDS) {
      const { hotspot, fallback } = BARBER_CURSORS[id];
      expect(tokens[`--cursor-${id}`]).toMatch(/^url\("data:image\/svg\+xml,[^"]+"\) \d+ \d+, (pointer|zoom-in)$/);
      expect(tokens[`--cursor-${id}`].endsWith(`${hotspot.join(" ")}, ${fallback}`)).toBe(true);
      for (const point of hotspot) expect(point).toBeLessThan(CURSOR_SIZE_PX);
    }
  });

  test("el acento sigue al tema y el SVG es válido", () => {
    for (const id of BARBER_CURSOR_IDS) {
      const svg = barberCursorSvg(id, "#34d399");
      expect(svg).toContain("#34d399");
      expect(new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror")).toBeNull();
    }
  });

  test("tokens.css declara los cuatro con su respaldo, también para quien pide más contraste", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8");
    for (const id of BARBER_CURSOR_IDS) {
      expect(css).toContain(`--cursor-${id}: ${BARBER_CURSORS[id].fallback};`);
      expect(css).toContain(`--cursor-${id}: ${BARBER_CURSORS[id].fallback} !important;`);
    }
  });

  test("una clase de puntero propia reemplaza a la anterior", () => {
    expect(cn("cursor-pointer", "cursor-book")).toBe("cursor-book");
    expect(cn("cursor-seat", "cursor-not-allowed")).toBe("cursor-not-allowed");
  });
});
