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
