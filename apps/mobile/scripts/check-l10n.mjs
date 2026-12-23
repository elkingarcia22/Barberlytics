#!/usr/bin/env node
/**
 * Los textos de la app en inglés (`npm run check:l10n`): cada texto en español del código tiene el suyo en
 * `src/l10n/en.json`, con los mismos huecos, y no sobra ninguno. Con `--write` quita los que sobran y apunta los que
 * faltan con el inglés vacío, para escribirlo.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { transformSync } = require("@babel/core");
const spanishText = require("./spanish-text.cjs");

const SRC = fileURLToPath(new URL("../src", import.meta.url));
const WEB = fileURLToPath(new URL("../../../src", import.meta.url));
const DICTIONARY = join(SRC, "l10n/en.json");

const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(" ");

export function wrapTexts(code, filename, collect) {
  const plugins = ["typescript", ...(filename.endsWith("x") ? ["jsx"] : [])];
  return transformSync(code, { filename, configFile: false, babelrc: false, parserOpts: { plugins }, plugins: [[spanishText, { collect }]] })?.code ?? "";
}

function textsInApp() {
  const texts = new Set();
  const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".d.ts"));
  for (const file of files) wrapTexts(readFileSync(join(SRC, file), "utf8"), join(SRC, file), texts);
  for (const name of spanishText.SHARED) {
    const file = join(WEB, `${name}.ts`);
    wrapTexts(readFileSync(file, "utf8"), file, texts);
  }
  return texts;
}

const english = JSON.parse(readFileSync(DICTIONARY, "utf8"));
const texts = textsInApp();
const missing = [...texts].filter((text) => !english[text]);
const extra = Object.keys(english).filter((text) => !texts.has(text));
const uneven = Object.entries(english).filter(([spanish, text]) => text && holes(spanish) !== holes(text)).map(([spanish]) => spanish);

if (process.argv.includes("--write")) {
  const next = [...texts].sort((a, b) => a.localeCompare(b, "es")).map((text) => [text, english[text] ?? ""]);
  writeFileSync(DICTIONARY, `${JSON.stringify(Object.fromEntries(next), null, 2)}\n`);
  console.log(`en.json: ${missing.length} por traducir, ${extra.length} quitados.`);
}

const problems = [
  ["Sin inglés", missing],
  ["Ya no están en la app", extra],
  ["Los huecos no coinciden", uneven],
].filter(([, list]) => list.length);
for (const [title, list] of problems) console.error(`${title} (${list.length}):\n${list.map((text) => `  «${text}»`).join("\n")}`);
if (problems.length && !process.argv.includes("--write")) {
  console.error("\nEscribe el inglés en src/l10n/en.json. `npm run check:l10n -- --write` pone al día la lista.");
  process.exit(1);
}
if (!problems.length) console.log(`Los ${texts.size} textos de la app tienen su inglés.`);
