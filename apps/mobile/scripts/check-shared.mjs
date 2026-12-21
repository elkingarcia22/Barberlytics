#!/usr/bin/env node
/**
 * La app solo importa de la web (`@/…`) lo que lista `src/mobile-shared.json`: código puro que
 * vigila `src/mobileShared.test.ts`. Cualquier otro `@/…` falla aquí.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(APP, "../../src/mobile-shared.json"), "utf8"));
const allowed = new Set(manifest.entries.map((entry) => entry.replace(/\.(ts|tsx|json)$/, "")));
allowed.add("styles/tokens.json");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

const problems = [];
for (const file of walk(join(APP, "src"))) {
  const code = readFileSync(file, "utf8");
  for (const [, spec] of code.matchAll(/from\s+["']@\/([^"']+)["']/g)) {
    if (!allowed.has(spec) && !allowed.has(spec.replace(/\.(ts|tsx|json)$/, ""))) {
      problems.push(`${relative(APP, file)} importa «@/${spec}», que no está en src/mobile-shared.json`);
    }
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("La app solo usa lo compartido de la web.");
