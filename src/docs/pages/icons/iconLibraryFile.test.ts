import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import * as hugeicons from "@hugeicons/core-free-icons";
import { iconRegistry } from "@/icons";
import { uniqueIcons } from "../../../../scripts/lib/iconLibrary.mjs";

const SRC = join(import.meta.dirname, "../../..");
/** `import("…")`, `import * as x from "…"` o `export * from "…"` del paquete entero. */
const WHOLE_PACKAGE = /(?:import\s*\(\s*|\*\s*(?:as\s+\w+\s+)?from\s+)["']@hugeicons\/core-free-icons["']/;

describe("la librería de iconos de la doc", () => {
  test("ningún archivo de la app importa el paquete entero: acabaría en todas las pantallas", () => {
    const offenders = readdirSync(SRC, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .filter((file) => WHOLE_PACKAGE.test(readFileSync(join(SRC, file), "utf8")));
    expect(offenders).toEqual([]);
  });

  test("tras pasar por JSON, los iconos del registro se siguen reconociendo por su dibujo", () => {
    const drawings = new Set((JSON.parse(JSON.stringify(uniqueIcons(hugeicons))) as [string, unknown][]).map(([, data]) => JSON.stringify(data)));
    const missing = Object.entries(iconRegistry).filter(([, data]) => !drawings.has(JSON.stringify(data)));
    // El bigote es propio (`customIcons.ts`): Hugeicons no lo trae.
    expect(missing.map(([name]) => name)).toEqual(["mustache"]);
  });
});
