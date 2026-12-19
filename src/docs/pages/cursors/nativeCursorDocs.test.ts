import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { BARBER_CURSOR_IDS, cursorSvg } from "@/themes";
import { NATIVE_CURSOR_ART, NATIVE_CURSOR_IDS } from "./nativeCursorArt";
import { UNUSED_CURSOR_IDS, USED_CURSOR_IDS } from "./nativeCursorDocs";

/** Los que el navegador pone solo, sin clase: nadie los escribe en el código. */
const IMPLICIT = ["auto"];

/** Todo `cursor-x` o `cursor: x` escrito en el producto; la doc no cuenta. */
function cursorsInProduct(): Set<string> {
  const files = ["src/components", "src/features", "src/app", "src/styles"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => /\.(tsx|css)$/.test(file) && !file.includes(".test.")).map((file) => join(dir, file))
  );
  const found = files.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/(?:(?<![\w-])cursor-|(?<![\w-])cursor: ?["']?)([a-z]+(?:-[a-z]+)*)/g)].map((match) => match[1]));
  return new Set(found.filter((name) => (NATIVE_CURSOR_IDS as string[]).includes(name)));
}

describe("la página de punteros", () => {
  test("cuenta los 36 de CSS, sin repetir ni dejar fuera", () => {
    expect([...USED_CURSOR_IDS, ...UNUSED_CURSOR_IDS].sort()).toEqual([...NATIVE_CURSOR_IDS].sort());
    expect(NATIVE_CURSOR_IDS).toHaveLength(36);
  });

  test("«los que usamos» son exactamente los que están en el producto", () => {
    expect([...cursorsInProduct(), ...IMPLICIT].sort()).toEqual([...USED_CURSOR_IDS].sort());
  });

  test("todos los dibujos son SVG válidos y ninguno se llama como los de la barbería", () => {
    for (const id of NATIVE_CURSOR_IDS) {
      const art: { strokes: Parameters<typeof cursorSvg>[0]; rotate?: number } = NATIVE_CURSOR_ART[id];
      expect(new DOMParser().parseFromString(cursorSvg(art.strokes, "#34d399", art.rotate), "image/svg+xml").querySelector("parsererror")).toBeNull();
      expect(BARBER_CURSOR_IDS as string[]).not.toContain(id);
    }
  });
});
