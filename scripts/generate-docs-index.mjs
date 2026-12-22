#!/usr/bin/env node
/**
 * npm run docs:index — lo que dice cada sección de los fundamentos y las guías, para el buscador de la
 * doc (`src/docs/search/pageSections.json`). `npm run catalog` lo corre también. No se edita a mano:
 * `pageSections.test.ts` falla si quedó viejo.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDocsIndex, DOCS_INDEX_FILE } from "./lib/docsIndex.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = buildDocsIndex(ROOT);
writeFileSync(join(ROOT, DOCS_INDEX_FILE), json);
const pages = JSON.parse(json);
process.stdout.write(`${DOCS_INDEX_FILE}: ${pages.length} páginas, ${pages.reduce((sum, page) => sum + page.sections.length, 0)} secciones.\n`);
