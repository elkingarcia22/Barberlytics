/**
 * Texto suelto en el JSX: lo que lee la gente escrito directo en el marcado o en una prop de texto
 * (`label="…"`, `placeholder="…"`), en vez de pasar por `t()`. Fuera del catálogo no lo revisa la
 * voz, no se traduce y no se encuentra al buscar.
 *
 * Deja pasar lo que no es lenguaje: siglas y marcas en mayúsculas («CVC», «VISA»), formatos
 * («MM/AA», «https://»), ejemplos de una sola palabra en minúscula («instagram») y las teclas de un
 * `<Kbd>` («Enter», «Esc»).
 */

/** Props cuyo valor lee una persona. */
const TEXT_PROP = /^(label|placeholder|title|alt|description|aria-label|tooltip|hint|[a-z]+(Label|Text|Title|Description))$/;
/** Elementos cuyo contenido es una tecla o un código, no una frase. */
const CODE_ELEMENTS = new Set(["Kbd", "kbd", "code", "pre"]);

/** ¿Es lenguaje que alguien lee, o un código, una sigla o un formato? */
export function isProse(text) {
  const value = text.replace(/\s+/g, " ").trim();
  if (!/\p{Ll}{2,}/u.test(value)) return false; // siglas, cifras, formatos
  if (/^(https?:\/\/|www\.|@)/.test(value)) return false;
  if (/^[\p{Ll}\d_.-]+$/u.test(value)) return false; // un ejemplo en minúscula: «instagram», «verano»
  return true;
}

/** Los textos sueltos de un archivo `.tsx`, con su línea. `ts` es el compilador de TypeScript. */
export function uiLiterals(ts, file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out = [];
  const lineOf = (node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const tagOf = (node) => (ts.isJsxElement(node) ? node.openingElement.tagName.getText(source) : undefined);

  const visit = (node, insideCode) => {
    if (ts.isJsxText(node) && !insideCode && isProse(node.text)) out.push({ line: lineOf(node), text: node.text.replace(/\s+/g, " ").trim() });
    if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer) && TEXT_PROP.test(node.name.getText(source)) && isProse(node.initializer.text)) {
      out.push({ line: lineOf(node), text: node.initializer.text, prop: node.name.getText(source) });
    }
    const code = insideCode || CODE_ELEMENTS.has(tagOf(node) ?? "");
    ts.forEachChild(node, (child) => visit(child, code));
  };
  visit(source, false);
  return out;
}

/**
 * Claves cuyo valor es, a propósito, un ejemplo de lo que no va («No: Solicitud inválida del usuario»).
 * La voz no las revisa: son la lección.
 */
const LESSON_KEY = /^(bad|before|dont|wrong|instead|avoid|antes|mal|banned|words|match|pattern|regex|code|snippet|usage|importPath|sourcePath|className|href|to|path|id|key|value|name|type|icon|testId)$/;
/** Props de JSX que no son texto para leer: estilos, rutas, ids, datos de prueba. */
const NON_TEXT_PROP = /^(className|class|style|href|to|src|id|key|name|type|role|value|defaultValue|icon|variant|size|tone|side|align|data-[\w-]+|test[\w-]*|for|htmlFor|lang|rel|target|method|action|pattern|accept|autoComplete|inputMode)$/;
/** Comentario que deja pasar la línea siguiente (o la misma): `// voz-ignora: por qué`. */
const IGNORE = /voz-ignora/;

/** ¿Habla alguien? Al menos dos palabras y alguna en minúscula, sin pinta de código. */
function isSentence(text) {
  const value = text.replace(/\s+/g, " ").trim();
  if (!value.includes(" ") || !isProse(value)) return false;
  return !/[{}<>=;]|=>|\b(var|hsl|rgb|calc)\(|^[\w-]+:\s|\.tsx?\b|^\.|^\//.test(value);
}

/** El nombre de la clave o prop que contiene un nodo, si lo tiene. */
function ownerName(ts, node, source) {
  const parent = node.parent;
  if (!parent) return undefined;
  if (ts.isPropertyAssignment(parent) && parent.initializer === node) return parent.name.getText(source).replace(/^["']|["']$/g, "");
  if (ts.isJsxAttribute(parent)) return parent.name.getText(source);
  if (ts.isJsxExpression(parent) && parent.parent && ts.isJsxAttribute(parent.parent)) return parent.parent.name.getText(source);
  if (ts.isArrayLiteralExpression(parent) || ts.isConditionalExpression(parent) || ts.isBinaryExpression(parent) || ts.isParenthesizedExpression(parent)) return ownerName(ts, parent, source);
  return undefined;
}

/** ¿El texto está en un botón? (`<Button>Texto</Button>`), para revisarlo como botón. */
function inButton(ts, node, source) {
  for (let current = node.parent; current; current = current.parent) {
    if (ts.isJsxElement(current)) return /Button$/.test(current.openingElement.tagName.getText(source));
    if (ts.isJsxAttribute(current) || ts.isPropertyAssignment(current)) return false;
  }
  return false;
}

/**
 * Todo el texto que alguien lee en un archivo `.ts` o `.tsx`: el del JSX y el de cualquier cadena (datos de
 * demo, guías de la doc, valores por omisión de un componente). Deja fuera los ejemplos de lo que no va
 * (`LESSON_KEY`), las props técnicas y lo marcado con `voz-ignora`. `button` dice si va en un botón.
 */
export function proseStrings(ts, file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lines = text.split("\n");
  const out = [];
  const visit = (node, insideCode) => {
    const isString = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
    if ((ts.isJsxText(node) && !insideCode) || (isString && !insideCode)) {
      const owner = ownerName(ts, node, source);
      const skipOwner = owner !== undefined && (ts.isJsxText(node) ? false : LESSON_KEY.test(owner) || NON_TEXT_PROP.test(owner));
      const inImport = isString && node.parent && (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent) || ts.isExternalModuleReference(node.parent) || (ts.isCallExpression(node.parent) && /^(t|import|require|tKey|useAppT)$/.test(node.parent.expression.getText(source))));
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      const ignored = IGNORE.test(lines[line - 1] ?? "") || IGNORE.test(lines[line - 2] ?? "");
      if (!skipOwner && !inImport && !ignored && isSentence(node.text)) out.push({ line, text: node.text.replace(/\s+/g, " ").trim(), prop: owner, button: inButton(ts, node, source) });
    }
    const tag = ts.isJsxElement(node) ? node.openingElement.tagName.getText(source) : undefined;
    const code = insideCode || CODE_ELEMENTS.has(tag ?? "") || (ts.isTaggedTemplateExpression(node));
    ts.forEachChild(node, (child) => visit(child, code));
  };
  visit(source, false);
  return out;
}

/** El idioma de un texto suelto, por sus palabras; `undefined` si no se sabe. */
export function guessLocale(text) {
  const es = /[áéíóúñ¿¡]|(?<![\p{L}])(el|la|los|las|del|que|una?|con|para|tus?|sin|por|hay|está)(?![\p{L}])/iu.test(text);
  const en = /(?<![\p{L}])(the|and|you|your|with|this|that|for|is|are|it)(?![\p{L}])/iu.test(text);
  if (es && !en) return "es";
  if (en && !es) return "en";
  return undefined;
}
