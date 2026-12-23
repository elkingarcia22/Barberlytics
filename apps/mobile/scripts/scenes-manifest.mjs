// Lee `src/demos/scenes/*.tsx` y escribe `src/docs/mobile/nativeScenes.json`: qué escenas tiene cada pieza,
// con el código que se copia. Sale del archivo, así el código que enseña la ficha es el que se ve.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const APP = resolve(fileURLToPath(import.meta.url), "../..");
const FOLDER = resolve(APP, "src/demos/scenes");
export const MANIFEST = resolve(APP, "../../src/docs/mobile/nativeScenes.json");

/** La doc no enseña el código de estas secciones. */
const WITHOUT_CODE = new Set(["tamanos", "anatomia"]);

const nameOf = (prop) => (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : undefined);

/** En «Código» se copia el uso entero: con las constantes y funciones del archivo que nombra. */
const WHOLE_CODE = new Set(["ejemplos", "datos"]);

/** Las fotos de muestra son dibujos largos: el código las nombra y avisa de que van las de quien copia. */
const SAMPLE_PHOTO = /_PHOTO$/;

/** La hoja es una ruta: con botón, su cuerpo es `FormSheet`; sin él, mide lo que mide su contenido. */
function sheetCode(code) {
  const open = code.slice(0, code.indexOf(">") + 1);
  const detent = /\stall\b/.test(open) ? "full" : "fit";
  const route = `// En el _layout de la pila\n<Stack.Screen name="hoja" options={sheetScreenOptions({ detents: ["${detent}"] })} />\n\n// app/hoja.tsx`;
  const body = code.replace(/\s+tall\b/, "");
  if (!open.includes("submitLabel")) {
    const text = (name) => open.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
    const head = [`<Text size="lg" weight="semibold">${text("title")}</Text>`, ...(text("description") ? [`<Text size="sm" tone="secondary">${text("description")}</Text>`] : [])];
    return `${route}\n<ScrollView contentContainerClassName="gap-4 p-4">\n  ${head.join("\n  ")}${open.endsWith("/>") ? "\n</ScrollView>" : `\n  ${body.slice(body.indexOf(">") + 1).replace("</PhoneSheet>", "\n</ScrollView>")}`}`;
  }
  return `${route}\n${body.replaceAll("PhoneSheet", "FormSheet").replace("<FormSheet", "<FormSheet onSubmit={save}")}`;
}

/** Un detalle es una pantalla con «Atrás», no una hoja. */
function screenCode(code) {
  const action = code.match(/ action="([^"]*)"/)?.[1];
  const body = code.replaceAll("PhoneScreen", "ModuleScreen").replace(/ action="[^"]*"/, "").replace(/ menu=\{([A-Z_]+)\}/, " menu={{ items: $1, onSelect }}");
  return action ? `${body}\n<ActionFooter actions={[{ id: "next", label: "${action}", onSelect: next }]} />` : body;
}

/** La hoja ya abierta (`SheetPhone`) es solo para verla en la ficha: lo que se copia es la pieza que la abre. */
function openedBy(piece, code) {
  if (code.startsWith("<PhoneSheet")) return sheetCode(code);
  if (code.startsWith("<PhoneScreen")) return screenCode(code);
  if (!code.startsWith("<SheetPhone")) return code;
  const props = code.replace(/^<SheetPhone/, "").replace(/\s*\/>$/, "");
  const onSelect = props.includes("\n") ? "\n  onSelect={onSelect}" : " onSelect={onSelect}";
  if (piece === "context-menu") return `<ContextMenu${props}${onSelect}\n>\n  <ListItem title="Andrés Gómez" onPress={openAppointment} />\n</ContextMenu>`;
  return `<Menu${props}${onSelect}${props.includes("\n") ? "\n" : " "}/>`;
}

/** `Live` solo da estado a la muestra: lo que se copia es la pieza que lleva dentro. */
function textOf(node) {
  const wrappers = [];
  const visit = (child) => {
    if (ts.isJsxElement(child) && child.openingElement.tagName.getText() === "Live") {
      let body = child.children.find(ts.isJsxExpression).expression.body;
      while (ts.isParenthesizedExpression(body)) body = body.expression;
      wrappers.push({ from: child.getStart(), to: child.end, text: textOf(body) });
    } else child.forEachChild(visit);
  };
  visit(node);
  return wrappers.reduceRight((text, item) => text.slice(0, item.from - node.getStart()) + item.text + text.slice(item.to - node.getStart()), node.getText());
}

/** Quita la sangría común: la primera línea ya viene sin ella. */
function dedent(text) {
  const [first, ...rest] = text.split("\n");
  const indent = Math.min(...rest.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return [first, ...rest.map((line) => line.slice(Number.isFinite(indent) ? indent : 0))].join("\n").trim();
}

export function readScenes(path) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const functions = new Map();
  /** Lo que el archivo declara arriba, en su orden: nombre → instrucción. */
  const declared = new Map();
  let root;
  source.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name) functions.set(node.name.text, node);
    if ((ts.isFunctionDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name) declared.set(node.name.text, node);
    if (!ts.isVariableStatement(node)) return;
    for (const item of node.declarationList.declarations) {
      const value = item.initializer;
      if (ts.isIdentifier(item.name)) declared.set(item.name.text, node);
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
    if (ts.isIdentifier(node) && functions.has(node.text)) return dedent(textOf(functions.get(node.text)));
    if (!ts.isArrowFunction(node)) return dedent(textOf(node));
    let body = node.body;
    while (ts.isParenthesizedExpression(body)) body = body.expression;
    if (ts.isJsxSelfClosingElement(body)) {
      const used = functions.get(body.tagName.getText());
      if (used && !body.attributes.properties.length) return dedent(textOf(used));
    }
    return dedent(textOf(body));
  };
  /** Las declaraciones del archivo que usa un nodo, y las que usan ellas. */
  const usedBy = (node, found = new Set()) => {
    const visit = (child) => {
      const used = ts.isIdentifier(child) && !(ts.isPropertyAccessExpression(child.parent) && child.parent.name === child) && !((ts.isPropertyAssignment(child.parent) || ts.isJsxAttribute(child.parent)) && child.parent.name === child) ? declared.get(child.text) : undefined;
      if (used && !SAMPLE_PHOTO.test(child.text) && !found.has(used)) {
        found.add(used);
        usedBy(used, found);
      }
      child.forEachChild(visit);
    };
    visit(node);
    return found;
  };
  const wholeCodeOf = (node) => {
    const main = codeOf(node);
    const parts = [...usedBy(node)].sort((a, b) => a.pos - b.pos).map((item) => dedent(textOf(item))).filter((text) => text !== main);
    const code = [...parts, main].join("\n\n");
    return /\b[A-Z_]+_PHOTO\b/.test(code) ? `// Las constantes _PHOTO son las direcciones de tus fotos.\n${code}` : code;
  };
  const valueOf = (node, where) => {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isArrayLiteralExpression(node)) return node.elements.map((item) => valueOf(item, where));
    if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(objectOf(node, where).map(([key, value]) => [key, valueOf(value, where)]));
    if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) return node.kind === ts.SyntaxKind.TrueKeyword;
    throw new Error(`${path}: «${where}» va escrito tal cual, no calculado.`);
  };

  return objectOf(root, "defineScenes").map(([piece, sections]) => [
    piece,
    Object.fromEntries(
      objectOf(sections, piece).map(([section, scenes]) => [
        section,
        objectOf(scenes, `${piece}.${section}`).map(([id, scene]) => {
          const where = `${piece}.${section}.${id}`;
          const all = objectOf(scene, where);
          // Una receta va dentro de su marco («Que falle»): lo que se copia es el componente de `source`.
          const hasSource = all.some(([key]) => key === "source");
          const fields = all.filter(([key]) => key !== "render" || !(hasSource || WITHOUT_CODE.has(section)));
          return { id, ...Object.fromEntries(fields.map(([key, value]) => (key === "render" || key === "source" ? ["code", openedBy(piece, withoutHeader(WHOLE_CODE.has(section) ? wholeCodeOf(value) : codeOf(value)))] : [key, valueOf(value, where)]))) };
        }),
      ]),
    ),
  ]);
}

export function buildManifest() {
  const files = readdirSync(FOLDER).filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx")).sort();
  const pieces = files.flatMap((name) => readScenes(resolve(FOLDER, name)));
  // Una pieza puede repartir sus secciones en dos archivos (`ui.tsx` y `ui.parts.tsx`), pero no la misma dos veces.
  return pieces.reduce((all, [id, sections]) => {
    const repeated = Object.keys(sections).filter((section) => all[id]?.[section]);
    if (repeated.length) throw new Error(`«${id}» tiene ${repeated.join(", ")} en dos archivos.`);
    return { ...all, [id]: { ...all[id], ...sections } };
  }, {});
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const manifest = buildManifest();
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 1)}\n`);
  console.log(`Escenas: ${Object.keys(manifest).length} piezas → ${MANIFEST}`);
}
