#!/usr/bin/env node
/**
 * Los tokens de la web en un JSON neutro (formato de la Design Tokens Community Group, 2025.10),
 * para que la app móvil —y cualquier plataforma que venga— lea exactamente los mismos valores.
 *
 * La fuente sigue siendo el CSS de la web: `src/styles/tokens.css` (`:root`) y el mapa semántico de
 * `src/styles/globals.css` (`:root` y `.dark` dentro de `@layer base`). Este script los lee y escribe
 * `src/styles/tokens.json`. No se edita a mano; `tokensJson.test.ts` falla si quedó viejo.
 *
 *   npm run tokens:json
 *
 * Los valores van tal cual están en el CSS (con sus `var(--…)`): quien los usa los resuelve, igual
 * que el navegador. El tema elegido (`buildThemeTokens`) se pinta encima, como en la web.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const TOKENS_JSON_PATH = join(ROOT, "src/styles/tokens.json");

/** El cuerpo `{ … }` que abre en `open` (índice de la llave), contando llaves anidadas. */
function blockBody(css, open) {
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error("Llave sin cerrar en el CSS de tokens");
}

/** El primer bloque cuyo selector es exactamente `selector`, buscando desde `from`. */
function findBlock(css, selector, from = 0) {
  const re = new RegExp(`(^|[\\s}])${selector.replace(".", "\\.")}\\s*\\{`, "g");
  re.lastIndex = from;
  const match = re.exec(css);
  if (!match) throw new Error(`No encontré el bloque «${selector}»`);
  return blockBody(css, match.index + match[0].length - 1);
}

/** `--nombre: valor;` de un bloque, sin comentarios. Solo el primer nivel: lo anidado no cuenta. */
function declarations(body) {
  const flat = body.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let top = "";
  for (const ch of flat) {
    if (ch === "{") depth += 1;
    else if (ch === "}") depth -= 1;
    else if (depth === 0) top += ch;
  }
  const out = {};
  for (const decl of top.split(";")) {
    const m = /^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(decl);
    if (m) out[m[1]] = m[2].replace(/\s+/g, " ").replace(/\s*!important$/, "");
  }
  return out;
}

/** El tipo DTCG que mejor describe el valor tal como está escrito. */
function typeOf(name, value) {
  if (/^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|hsl|color-mix)\(/.test(value)) return "color";
  if (/^\d+(\.\d+)?%? \d+(\.\d+)?% \d+(\.\d+)?%$/.test(value)) return "color"; // canales HSL de shadcn
  if (/^-?\d+(\.\d+)?(px|rem)$/.test(value)) return "dimension";
  if (/^\d+(\.\d+)?m?s$/.test(value)) return "duration";
  if (/^cubic-bezier\(/.test(value)) return "cubicBezier";
  if (/^-?\d+(\.\d+)?$/.test(value)) return "number";
  if (name.startsWith("--font-")) return "fontFamily";
  if (name.startsWith("--shadow-")) return "shadow";
  return "string";
}

const toGroup = (vars) =>
  Object.fromEntries(Object.entries(vars).map(([name, value]) => [name, { $type: typeOf(name, value), $value: value }]));

export function buildTokensJson() {
  const tokensCss = readFileSync(join(ROOT, "src/styles/tokens.css"), "utf8");
  const globalsCss = readFileSync(join(ROOT, "src/styles/globals.css"), "utf8");
  const baseLayer = globalsCss.indexOf("@layer base");
  if (baseLayer < 0) throw new Error("globals.css no tiene @layer base");

  const base = declarations(findBlock(tokensCss, ":root"));
  const semanticLight = declarations(findBlock(globalsCss, ":root", baseLayer));
  const semanticDark = declarations(findBlock(globalsCss, ".dark", baseLayer));

  return {
    $description:
      "Tokens de Vaho generados desde src/styles/tokens.css y globals.css (npm run tokens:json). No se editan a mano.",
    light: toGroup({ ...base, ...semanticLight }),
    dark: toGroup(semanticDark),
  };
}

export function tokensJsonText() {
  return `${JSON.stringify(buildTokensJson(), null, 2)}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(TOKENS_JSON_PATH, tokensJsonText());
  const json = buildTokensJson();
  console.log(`tokens.json escrito: ${Object.keys(json.light).length} en claro, ${Object.keys(json.dark).length} que cambian en oscuro.`);
}
