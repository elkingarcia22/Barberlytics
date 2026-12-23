import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";
import { describe, expect, it } from "vitest";

import manifest from "./mobile-shared.json";

/**
 * La frontera con la app móvil: lo que `apps/mobile` lee de `src/` tiene que poder correr fuera del
 * navegador. Se recorre todo lo que importan las entradas de `mobile-shared.json`.
 */
const SRC = join(__dirname);
const BROWSER_API = /\b(window|document|localStorage|sessionStorage|navigator)\s*\.|\bmatchMedia\s*\(/;

function resolveLocal(fromFile: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : join(dirname(fromFile), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")]) {
    if (existsSync(candidate) && !candidate.endsWith("/")) {
      try {
        readFileSync(candidate);
        return normalize(candidate);
      } catch {
        /* es carpeta */
      }
    }
  }
  return null;
}

interface Problem {
  file: string;
  issue: string;
}

function walk(): { files: string[]; problems: Problem[] } {
  const seen = new Set<string>();
  const problems: Problem[] = [];
  const queue = manifest.entries.map((entry) => join(SRC, entry));
  while (queue.length) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const rel = relative(SRC, file);
    if (!existsSync(file)) {
      problems.push({ file: rel, issue: "no existe" });
      continue;
    }
    if (file.endsWith(".json")) continue;
    if (file.endsWith(".tsx")) problems.push({ file: rel, issue: "es .tsx: lo compartido no pinta" });
    const code = readFileSync(file, "utf8");
    const exceptions = manifest.browserApiExceptions as Record<string, string>;
    if (!(rel in exceptions)) {
      const withoutComments = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
      if (BROWSER_API.test(withoutComments)) problems.push({ file: rel, issue: "usa una API del navegador" });
    }
    const imports = code.matchAll(/^\s*(import|export)\s+(type\s+)?[^;=]*?\sfrom\s+["']([^"']+)["']/gm);
    for (const [, , typeOnly, spec] of imports) {
      if (spec.startsWith(".") || spec.startsWith("@/")) {
        const target = resolveLocal(file, spec);
        if (!target) problems.push({ file: rel, issue: `no resuelvo «${spec}»` });
        else queue.push(target);
        continue;
      }
      const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (manifest.packages.includes(pkg)) continue;
      if (typeOnly && manifest.typeOnlyPackages.includes(pkg)) continue;
      problems.push({ file: rel, issue: `importa «${spec}», que no está en la lista de paquetes compartidos` });
    }
  }
  return { files: [...seen].map((file) => relative(SRC, file)).sort(), problems };
}

describe("lo que comparte la app móvil", () => {
  it("es puro: sin navegador, sin React DOM y solo con los paquetes de la lista", () => {
    const { problems } = walk();
    expect(problems).toEqual([]);
  });
});

describe("textos que la app lee de la web", () => {
  it("todo texto del calendario, la caja y su revisión que usa la lógica compartida está en un diccionario que la app carga", () => {
    const loader = readFileSync(join(SRC, "../apps/mobile/src/i18n.ts"), "utf8");
    const dictionaries = [...loader.matchAll(/"@\/(app\/i18n\/[^"]+\.es)"/g)].map(([, file]) => readFileSync(join(SRC, `${file}.ts`), "utf8"));
    const known = new Set(dictionaries.flatMap((code) => [...code.matchAll(/^\s*"([\w.]+)":/gm)].map(([, key]) => key)));
    const missing = walk()
      .files.filter((file) => /^features\/(calendar|transactions|review)\//.test(file))
      .flatMap((file) => [...readFileSync(join(SRC, file), "utf8").matchAll(/"((?:calendar|transactions|review)\.[\w.]+)"/g)].map(([, key]) => ({ file, key })))
      .filter(({ key }) => !known.has(key));
    expect(missing).toEqual([]);
  });
});
