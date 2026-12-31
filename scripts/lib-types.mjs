/**
 * Los tipos de la librería (segundo paso de `npm run build:lib`): emite los `.d.ts` junto a cada módulo de
 * `dist-lib/` y cambia el alias `@/`, que solo existe dentro de este repo, por la ruta relativa. Las rutas
 * llevan extensión para que también las resuelva quien usa `moduleResolution: "nodenext"`.
 */
import { execFileSync } from "node:child_process";
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist-lib");
const SPECIFIER = /((?:from|import|module)\s*\(?\s*)(["'])((?:@|\.{1,2})\/[^"']*|\.{1,2})\2/g;
const CSS_IMPORT = /^import\s+["'][^"']+\.css["'];?\n?/gm;

execFileSync(process.execPath, [join(ROOT, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.lib.json"], { cwd: ROOT, stdio: "inherit" });

const missing = [];

function portable(file, specifier) {
  const base = specifier.startsWith("@/") ? join(OUT, specifier.slice(2)) : resolve(dirname(file), specifier);
  const bare = base.replace(/\.(tsx?|js)$/, "");
  const target = [bare, join(bare, "index")].find((path) => existsSync(`${path}.d.ts`));
  if (!target) {
    missing.push(`${relative(OUT, file)}: ${specifier}`);
    return specifier;
  }
  const path = relative(dirname(file), target).split(sep).join("/");
  return `${path.startsWith(".") ? path : `./${path}`}.js`;
}

for (const name of globSync("**/*.d.ts", { cwd: OUT })) {
  const file = join(OUT, name);
  const source = readFileSync(file, "utf8");
  writeFileSync(file, source.replace(CSS_IMPORT, "").replace(SPECIFIER, (_, head, quote, specifier) => `${head}${quote}${portable(file, specifier)}${quote}`));
}

if (missing.length > 0) {
  console.error(`Tipos sin resolver:\n${missing.join("\n")}`);
  process.exit(1);
}
