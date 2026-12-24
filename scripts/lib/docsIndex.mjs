/**
 * Lo que dice cada sección de las páginas de la doc (Fundamentos, Empezar y Patrones), para que el
 * buscador llegue a cualquier frase y no solo al título de la página. Lee el código con el parser de
 * TypeScript: encuentra las secciones (`{ id, title, lead?, content }`), sigue los componentes y los
 * datos que usa su `content` dentro de `src/docs` y junta el texto que lee una persona.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { proseStrings } from "./ui-literals.mjs";

export const DOCS_INDEX_FILE = "src/docs/search/pageSections.json";
const APP_FILE = "src/docs/DocsApp.tsx";
/** Hasta dónde se siguen los componentes de una sección. */
const MAX_DEPTH = 5;
/** Texto por sección: suficiente para encontrarla sin que el índice pese. */
const MAX_TEXT = 6000;
/** Y de lo que solo se busca copiado tal cual: el código y los ejemplos de lo que no va. */
const MAX_VERBATIM = 4000;
/** Piezas compartidas del marco: su texto no es de la sección. */
const SHARED = /^src\/docs\/(components|registry|mobile|mobileNotes|search)\/|\/dos\/(DosBits|DosDocLayout|contrastKit|contrastMeasure|LivePreview)\.tsx?$/;
/** Las guías de Empezar arman sus partes con esta pieza en vez del molde de las fichas. */
const GUIDE_PART = "GuidePart";
/** Claves con el texto en otro idioma. */
const OTHER_LOCALE = "en";

const readerOf = (root) => {
  const cache = new Map();
  return (file) => {
    if (!cache.has(file)) {
      const text = readFileSync(join(root, file), "utf8");
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      cache.set(file, { file, text, source, ...namesOf(source) });
    }
    return cache.get(file);
  };
};

/** Lo que un archivo declara arriba del todo y lo que importa, por nombre. */
function namesOf(source) {
  const locals = new Map();
  const imports = new Map();
  for (const node of source.statements) {
    if (ts.isVariableStatement(node)) for (const item of node.declarationList.declarations) if (ts.isIdentifier(item.name)) locals.set(item.name.text, node);
    if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) && node.name) locals.set(node.name.text, node);
    if (ts.isImportDeclaration(node) && node.importClause && !node.importClause.isTypeOnly) {
      const from = node.moduleSpecifier.text;
      const bindings = node.importClause.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) for (const item of bindings.elements) imports.set(item.name.text, { from, name: (item.propertyName ?? item.name).text });
    }
  }
  return { locals, imports };
}

/** El archivo de un import que vive en `src/docs`; lo demás no se sigue. */
function resolveImport(root, from, fromFile) {
  const base = from.startsWith("@/docs/") ? join("src", from.slice(2)) : from.startsWith(".") ? join(dirname(fromFile), from) : undefined;
  if (!base || !base.startsWith("src/docs/")) return undefined;
  return [`${base}.tsx`, `${base}.ts`, join(base, "index.ts"), join(base, "index.tsx")].find((file) => existsSync(join(root, file)));
}

const propOf = (object, name) => object.properties.find((item) => ts.isPropertyAssignment(item) && item.name.getText().replace(/["']/g, "") === name)?.initializer;

/** Un texto escrito de cualquiera de las maneras de la doc: cadena, `{ es, en }`, `tr({ es, en })` o condición de idioma. */
function textOf(node) {
  if (!node) return undefined;
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => span.literal.text).join("…");
  if (ts.isObjectLiteralExpression(node)) return textOf(propOf(node, "es"));
  if (ts.isCallExpression(node)) return node.arguments.map(textOf).find(Boolean);
  if (ts.isConditionalExpression(node)) return textOf(node.whenTrue) ?? textOf(node.whenFalse);
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node)) return textOf(node.expression);
  return undefined;
}

/** Una lista de clases de Tailwind también son palabras separadas por espacios; no es texto. */
function isClassList(text) {
  if (/[\p{Lu}áéíóúñ¿¡«]/u.test(text)) return false;
  const words = text.split(/\s+/);
  return words.filter((word) => /[-:[/]/.test(word)).length / words.length >= 0.4;
}

/** Cadenas que no se ven en la página: clases, rutas, ids. */
const HIDDEN_PROP = /^(className|class|style|href|to|src|id|key|type|role|variant|size|tone|side|align|icon|name|htmlFor|rel|target|testId|data-[\w-]+)$/;

/** Lo que se ve y no es prosa: bloques de código, nombres sueltos y los ejemplos de lo que no va. */
function verbatimStrings(node, source, known) {
  const out = [];
  const visit = (child) => {
    if (ts.isImportDeclaration(child)) return;
    if (ts.isJsxAttribute(child) && HIDDEN_PROP.test(child.name.getText(source))) return;
    if (ts.isPropertyAssignment(child) && HIDDEN_PROP.test(child.name.getText(source).replace(/["']/g, ""))) return;
    if (ts.isPropertyAssignment(child) && child.name.getText(source) === OTHER_LOCALE) return;
    if (ts.isStringLiteralLike(child) || ts.isJsxText(child)) {
      const value = child.text.replace(/\s+/g, " ").trim();
      if (value.length > 5 && /\p{L}{3}/u.test(value) && /[^\p{L}\d_-]/u.test(value) && !known.has(value) && !isClassList(value)) out.push(value);
    }
    ts.forEachChild(child, visit);
  };
  visit(node);
  return out;
}

/** El texto que lee la gente dentro de un nodo y de todo lo que usa. */
function collectText(root, read, startFile, startNode, startText) {
  const seen = new Set();
  const out = [];
  const extra = [];
  const visit = (file, node, depth) => {
    const { source, locals, imports } = read(file);
    const slice = depth === 0 && startText ? startText : node.getText(source);
    for (const item of proseStrings(ts, "slice.tsx", ts.isStatement(node) ? slice : `(${slice})`)) if (item.prop !== OTHER_LOCALE && !isClassList(item.text)) out.push(item.text);
    extra.push(...verbatimStrings(node, source, new Set(out)));
    if (depth >= MAX_DEPTH) return;
    const names = new Set();
    const walk = (child) => {
      if (ts.isIdentifier(child)) names.add(child.text);
      ts.forEachChild(child, walk);
    };
    walk(node);
    for (const name of names) {
      if (locals.has(name)) follow(file, name, depth);
      else if (imports.has(name)) {
        const { from, name: original } = imports.get(name);
        const target = resolveImport(root, from, file);
        if (target && !SHARED.test(target)) follow(target, original, depth);
      }
    }
  };
  const follow = (file, name, depth) => {
    const key = `${file}#${name}`;
    if (seen.has(key)) return;
    seen.add(key);
    const { locals, source } = read(file);
    const node = locals.get(name);
    if (node) return visit(file, node, depth + 1);
    // Un índice que solo reexporta: `export { X } from "./X"`.
    for (const item of source.statements) {
      if (!ts.isExportDeclaration(item) || !item.moduleSpecifier) continue;
      const hit = !item.exportClause || (ts.isNamedExports(item.exportClause) && item.exportClause.elements.some((element) => element.name.text === name));
      const target = hit && resolveImport(root, item.moduleSpecifier.text, file);
      if (target && !SHARED.test(target)) follow(target, name, depth);
    }
  };
  visit(startFile, startNode, 0);
  const upTo = (texts, max) => {
    let size = 0;
    return [...new Set(texts)].filter((text) => (size += text.length) <= max);
  };
  const seenText = new Set(out);
  return { text: upTo(out, MAX_TEXT), verbatim: upTo(extra.filter((text) => !seenText.has(text)), MAX_VERBATIM).join(" · ") };
}

/** Las secciones de una página, en el orden en que se leen. */
function sectionsOf(root, read, file) {
  const sections = [];
  const seenFiles = new Set();
  const scan = (current) => {
    if (seenFiles.has(current)) return;
    seenFiles.add(current);
    const { source, imports } = read(current);
    const visit = (node) => {
      if (ts.isObjectLiteralExpression(node) && propOf(node, "content") && propOf(node, "id")) {
        const id = textOf(propOf(node, "id"));
        const title = textOf(propOf(node, "title"));
        if (id && title && !sections.some((section) => section.id === id)) {
          sections.push({ id, title, lead: textOf(propOf(node, "lead")) ?? "", ...collectText(root, read, current, propOf(node, "content")) });
          return;
        }
      }
      if (ts.isJsxElement(node) && node.openingElement.tagName.getText(source) === GUIDE_PART) {
        const attr = (name) => node.openingElement.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.getText(source) === name)?.initializer?.text ?? "";
        const inside = `<>${node.children.map((child) => child.getText(source)).join("")}</>`;
        sections.push({ id: attr("id"), title: attr("title"), lead: attr("lead"), ...collectText(root, read, current, node, inside) });
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    // Hay páginas que traen un grupo entero de otro archivo (`glassGroup`, `colorGroups`).
    for (const [name, { from }] of imports) {
      const target = /[gG]roup|[sS]ection/.test(name) && resolveImport(root, from, current);
      if (target && !SHARED.test(target)) scan(target);
    }
  };
  scan(file);
  return sections;
}

/** Qué archivo pinta cada página, leído del propio `DocsApp`. */
function pagesOf(read) {
  const { text, imports } = read(APP_FILE);
  const pages = [];
  for (const kind of ["guide", "foundation"]) {
    const start = text.indexOf(`case "${kind}":`);
    const block = text.slice(start, text.indexOf("default:", start));
    for (const [, id, component] of block.matchAll(/case "([\w-]+)":\s+return <(\w+)/g)) pages.push({ kind, id, from: imports.get(component)?.from });
  }
  // Botón es la única ficha con página propia: sus secciones no están en el registro.
  return [...pages, { kind: "component", id: "button", from: "./pages/dos/DosButton" }];
}

export function buildDocsIndex(root) {
  const read = readerOf(root);
  const pages = pagesOf(read).map(({ kind, id, from }) => {
    const file = resolveImport(root, from, APP_FILE);
    return { kind, id, sections: file ? sectionsOf(root, read, file) : [] };
  });
  return `${JSON.stringify(pages, null, 1)}\n`;
}
