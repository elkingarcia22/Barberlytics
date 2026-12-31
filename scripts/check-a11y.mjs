/**
 * Pasa axe (WCAG 2.2 A y AA) por la ficha de cada componente en un navegador de verdad:
 *
 *   npm run check:a11y                          todas, Premium oscuro
 *   npm run check:a11y -- button day-strip      solo esas
 *   npm run check:a11y -- --mode light --preset thema
 *   npm run check:a11y -- --rules color-contrast --json salida.json
 *
 * El contraste sobre degradados y vidrio axe no lo puede medir y lo salta; con `--flat` se quitan esos
 * fondos y se mide contra el color liso de debajo.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const PAGES = 3;
const FLAT_CSS = "*,*::before,*::after{background-image:none!important;backdrop-filter:none!important}canvas{display:none!important}";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    mode: { type: "string", default: "dark" },
    preset: { type: "string", default: "premium" },
    rules: { type: "string" },
    json: { type: "string" },
    url: { type: "string" },
    flat: { type: "boolean", default: false },
  },
});

const catalog = JSON.parse(readFileSync(resolve(ROOT, "ai-tools/catalog.json"), "utf8")).components.map((component) => component.id);
const unknown = positionals.filter((id) => !catalog.includes(id));
if (unknown.length > 0) {
  console.error(`No existe la ficha: ${unknown.join(", ")}`);
  process.exit(1);
}
const queue = positionals.length > 0 ? [...positionals] : [...catalog];
const total = queue.length;

// Con `--url` se usa una compilación ya servida (más rápido); sin ella se levanta el servidor de desarrollo.
let server;
if (!values.url) {
  process.env.VITE_USE_MOCKS = "true";
  server = await createServer({ root: ROOT, server: { port: 0 }, logLevel: "error" });
  await server.listen();
}
const base = values.url ?? server.resolvedUrls.local[0].replace(/\/$/, "");
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const runOnly = values.rules ? values.rules.split(",") : WCAG;
const results = [];
const browser = await chromium.launch();

async function worker() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript((theme) => localStorage.setItem("thema-theme", JSON.stringify(theme)), { preset: values.preset, mode: values.mode, radius: "md", density: "normal" });
  // Fuentes e imágenes de fuera no cambian el resultado y sí pueden colgar la página.
  await context.route((url) => url.hostname !== "localhost", (route) => route.abort());
  const page = await context.newPage();
  await page.goto(`${base}/docs`);
  await page.locator("main").first().waitFor({ timeout: 60_000 });
  await page.evaluate(axe);
  if (values.flat) await page.addStyleTag({ content: FLAT_CSS });
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      await page.evaluate((hash) => { location.hash = hash; }, `#/components/${id}`);
      await page.waitForFunction((hash) => location.hash === hash && document.querySelector("main h1"), `#/components/${id}`);
      await page.waitForTimeout(350);
      const violations = await page.evaluate(async (only) => {
        const report = await window.axe.run(document.querySelector("main"), { runOnly: only, resultTypes: ["violations"] });
        return report.violations.map((violation) => ({
          id: violation.id,
          nodes: violation.nodes.map((node) => ({ target: node.target.join(" "), html: node.html.slice(0, 220), why: (node.any[0] ?? node.all[0] ?? node.none[0])?.message ?? "" })),
        }));
      }, runOnly);
      results.push({ id, violations });
    } catch (error) {
      results.push({ id, violations: [], error: error.message.split("\n")[0] });
    }
  }
  await context.close();
}

await Promise.all(Array.from({ length: Math.min(PAGES, total) }, worker));
await browser.close();
await server?.close();

results.sort((a, b) => a.id.localeCompare(b.id));
if (values.json) writeFileSync(values.json, JSON.stringify(results, null, 1));
const failing = results.filter((result) => result.violations.length > 0 || result.error);
for (const { id, violations, error } of failing) {
  console.log(`\n${id}${error ? `  no se pudo medir: ${error}` : ""}`);
  for (const violation of violations) {
    console.log(`  ${violation.id} (${violation.nodes.length})`);
    for (const node of violation.nodes.slice(0, 3)) console.log(`    ${node.why}\n      ${node.html}`);
  }
}
console.log(`\n${total - failing.length} de ${total} fichas sin fallos (${values.preset}, ${values.mode}).`);
process.exit(failing.length > 0 ? 1 : 0);
