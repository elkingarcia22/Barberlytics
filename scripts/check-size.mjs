#!/usr/bin/env node
/**
 * Que el JavaScript no vuelva a crecer sin que nadie se entere: mide `dist/` con gzip y falla si se pasa.
 *
 *   npm run build && npm run check:size
 *   npm run check:size -- otra/carpeta
 *
 * Nació de una importación de la doc que añadía 1,3 MB a todas las rutas. Si un cambio necesita pasarse de
 * verdad, se sube el límite aquí, en el mismo commit, para que se vea.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

/** KB con gzip. Al ponerlos: abrir la app, 711; su trozo mayor, 354; la doc, 1.553. */
export const LIMITS = { app: 780, chunk: 400, docs: 1700 };

/** La doc va entera en su trozo y solo se baja en `/docs`: lleva su propio límite. */
const isDocs = (name) => /^DocsApp-/.test(name);
const STATIC_IMPORT = /(?:from|import)\s*"\.\/([^"]+\.js)"/g;

/** Lo que se baja sí o sí al pedir `roots`: ellos y todo lo que importan sin `import()`. */
export function staticClosure(roots, sources) {
  const seen = new Set();
  const queue = [...roots];
  while (queue.length > 0) {
    const name = queue.pop();
    if (seen.has(name) || !(name in sources)) continue;
    seen.add(name);
    for (const [, next] of sources[name].matchAll(STATIC_IMPORT)) queue.push(next);
  }
  return [...seen];
}

/** `{ failures, lines }` de un build: `html` es su index y `sources`, sus trozos por nombre. */
export function reviewSize(html, sources, limits = LIMITS) {
  const kb = Object.fromEntries(Object.entries(sources).map(([name, code]) => [name, gzipSync(code).length / 1024]));
  const entries = Object.keys(sources).filter((name) => html.includes(name));
  const app = Object.keys(sources).filter((name) => /^App-/.test(name));
  // Sin estas piezas no hay nada que medir: mejor fallar que dar por bueno un cero.
  if (entries.length === 0 || app.length === 0) return { lines: [], failures: ["No encuentro la entrada o el trozo App-*.js: ¿cambió el nombre de los trozos?"] };
  const opening = staticClosure([...entries, ...app], sources).reduce((sum, name) => sum + kb[name], 0);
  const rows = [["Abrir la app", opening, limits.app], ...Object.entries(kb).map(([name, size]) => [name, size, isDocs(name) ? limits.docs : limits.chunk])];
  const text = ([label, size, limit]) => `${label}: ${Math.round(size)} KB de ${limit}`;
  const largest = rows.slice(1).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { lines: [rows[0], ...largest].map(text), failures: rows.filter(([, size, limit]) => size > limit).map(text) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = resolve(process.argv[2] ?? "dist");
  const assets = join(dist, "assets");
  if (!existsSync(assets)) {
    console.error(`No hay build en ${dist}. Corre antes: npm run build`);
    process.exit(1);
  }
  const sources = Object.fromEntries(readdirSync(assets).filter((name) => name.endsWith(".js")).map((name) => [name, readFileSync(join(assets, name), "utf8")]));
  const { lines, failures } = reviewSize(readFileSync(join(dist, "index.html"), "utf8"), sources);
  for (const line of lines) console.log(line);
  if (failures.length > 0) {
    console.error(`\nSe pasa del límite (KB con gzip):\n${failures.map((line) => `  ${line}`).join("\n")}\nMira qué importación lo trajo; si hace falta de verdad, sube el límite en scripts/check-size.mjs.`);
    process.exit(1);
  }
}
