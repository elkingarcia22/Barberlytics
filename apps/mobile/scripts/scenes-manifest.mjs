// Lee `src/demos/scenes/*.tsx` y escribe `src/docs/mobile/nativeScenes.json`: qué escenas tiene cada pieza,
// con el código que se copia. Sale del archivo, así el código que enseña la ficha es el que se ve.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const APP = resolve(fileURLToPath(import.meta.url), "../..");
const FOLDER = resolve(APP, "src/demos/scenes");
export const MANIFEST = resolve(APP, "../../src/docs/mobile/nativeScenes.json");

const nameOf = (prop) => (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : undefined);

/** Quita la sangría común: la primera línea ya viene sin ella. */
function dedent(text) {
  const [first, ...rest] = text.split("\n");
  const indent = Math.min(...rest.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return [first, ...rest.map((line) => line.slice(Number.isFinite(indent) ? indent : 0))].join("\n").trim();
}

export function readScenes(path) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const functions = new Map();
  let root;
  source.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name) functions.set(node.name.text, node);
    if (!ts.isVariableStatement(node)) return;
    for (const item of node.declarationList.declarations) {
      const value = item.initializer;
      if (value && ts.isCallExpression(value) && value.expression.getText() === "defineScenes") root = value.arguments[0];
      else if (value && ts.isArrowFunction(value)) functions.set(item.name.getText(), value);
    }
  });
  if (!root) throw new Error(`${path}: falta «defineScenes({…})».`);

  const objectOf = (node, where) => {
    if (!ts.isObjectLiteralExpression(node)) throw new Error(`${path}: «${where}» va escrito como objeto, no calculado.`);
    return node.properties.map((prop) => {
      const name = ts.isPropertyAssignment(prop) ? nameOf(prop) : undefined;
      if (!name) throw new Error(`${path}: «${where}» tiene un nombre calculado o repartido.`);
      return [name, prop.initializer];
    });
  };
  /** La cabecera la enciende la escena para que se vea en la ficha; en una pantalla ya está puesta. */
  const withoutHeader = (text) => text.replace(/^[ \t]*<(?:Stack\.Screen options=\{(?:HEADER|\{ headerShown: true \})\}|SystemHeader) \/>\n/gm, "");
  /** El JSX de la escena; si la pinta un componente del archivo, ese componente. */
  const codeOf = (node) => {
    if (ts.isIdentifier(node) && functions.has(node.text)) return dedent(functions.get(node.text).getText());
    if (!ts.isArrowFunction(node)) return dedent(node.getText());
    let body = node.body;
    while (ts.isParenthesizedExpression(body)) body = body.expression;
    if (ts.isJsxSelfClosingElement(body)) {
      const used = functions.get(body.tagName.getText());
      if (used && !body.attributes.properties.length) return dedent(used.getText());
    }
    return dedent(body.getText());
  };
  const textOf = (node) => (ts.isStringLiteralLike(node) ? node.text : node.kind === ts.SyntaxKind.TrueKeyword);

  return objectOf(root, "defineScenes").map(([piece, sections]) => [
    piece,
    Object.fromEntries(
      objectOf(sections, piece).map(([section, scenes]) => [
        section,
        objectOf(scenes, `${piece}.${section}`).map(([id, scene]) => {
          const fields = objectOf(scene, `${piece}.${section}.${id}`);
          return { id, ...Object.fromEntries(fields.map(([key, value]) => (key === "render" ? ["code", withoutHeader(codeOf(value))] : [key, textOf(value)]))) };
        }),
      ]),
    ),
  ]);
}

export function buildManifest() {
  const files = readdirSync(FOLDER).filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx")).sort();
  const pieces = files.flatMap((name) => readScenes(resolve(FOLDER, name)));
  const repeated = pieces.map(([id]) => id).filter((id, index, all) => all.indexOf(id) !== index);
  if (repeated.length) throw new Error(`Piezas con escenas en dos archivos: ${repeated.join(", ")}.`);
  return Object.fromEntries(pieces);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = buildManifest();
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 1)}\n`);
  console.log(`Escenas: ${Object.keys(manifest).length} piezas → ${MANIFEST}`);
}
