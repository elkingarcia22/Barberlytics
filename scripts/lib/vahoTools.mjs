/**
 * Lo que sabe hacer el servidor MCP de Vaho, sin el protocolo: funciones puras sobre `ai-tools/catalog.json`.
 * El protocolo está en `scripts/mcp-server.mjs`.
 */
import ts from "typescript";
import { FOREIGN_UI, RAW_COLOR, RAW_FONT_SIZE, RAW_PALETTE, RAW_SVG, RAW_Z, RULE_MESSAGES } from "./design-rules.mjs";

const STOP_WORDS = new Set("a al algo como con cual cuando de del desde donde el ella en entre es esta este esto la las lo los mas me mi muy necesito para pero por que quiero se si sin sobre su sus the to un una uno unos unas varios varias y ya o u e hay tiene tener hacer no".split(" "));
/** Cuánto pesa encontrar la palabra en cada sitio. La necesidad escrita en otra ficha («es otra pieza si…») es la pista más fiable. */
const WEIGHTS = { name: 8, need: 7, when: 5, tags: 4, pitfalls: 3, description: 3, examples: 2 };
const DEFAULT_LIMIT = 6;
/** Cómo lo dice quien pregunta → cómo lo dicen las fichas. Solo lo que la raíz de la palabra no resuelve. */
const SYNONYMS = { foto: "imagen archivo", fotos: "imagen archivo", subir: "upload archivo", resultados: "vacia", vacio: "vacia", cargando: "carga skeleton", tabla: "lista", popup: "modal", ventana: "modal dialogo", cajon: "drawer", borrar: "eliminar", aviso: "alerta", notificacion: "toast", desplegable: "select", interruptor: "switch" };

const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Lo común de una palabra y sus variantes: «filtros», «filtrar» y «filtro» quedan igual. */
const stem = (word) => (word.length > 4 ? word.replace(/(aciones|acion|arlas|arlos|arla|arlo|ando|iendo|adas|ados|ada|ado|ar|er|ir|es|as|os|a|e|o|s)$/, "") : word);

export function words(text) {
  return [...new Set((normalize(text.replace(/([a-z])([A-Z])/g, "$1 $2")).match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 1 && !STOP_WORDS.has(word)).map(stem))];
}

function fieldsOf(component, needs) {
  return {
    name: words(component.name),
    need: words(needs.join(" ")),
    when: words((component.choose?.when ?? []).join(" ")),
    pitfalls: words((component.choose?.pitfalls ?? []).join(" ")),
    tags: words(component.tags.join(" ")),
    description: words(component.description),
    examples: words(component.examples.map((example) => example.title).join(" ")),
  };
}

/** Las piezas que mejor responden a una necesidad escrita con palabras normales, de mejor a peor. */
export function searchPieces(catalog, query, limit = DEFAULT_LIMIT) {
  const terms = (normalize(query).match(/[a-z0-9]+/g) ?? []).filter((term) => !STOP_WORDS.has(term));
  const asked = words([query, ...terms.map((term) => (Object.hasOwn(SYNONYMS, term) ? SYNONYMS[term] : ""))].join(" "));
  if (asked.length === 0) return [];
  const needs = new Map();
  for (const component of catalog.components) for (const { need, use } of component.choose?.instead ?? []) needs.set(use, [...(needs.get(use) ?? []), need]);

  const indexed = catalog.components.map((component) => ({ component, fields: fieldsOf(component, needs.get(component.id) ?? []) }));
  // Una palabra que sale en casi todas las fichas («lista», «datos») dice poco; una rara, mucho.
  const rarity = new Map(asked.map((word) => [word, Math.log(1 + indexed.length / (1 + indexed.filter(({ fields }) => Object.values(fields).some((list) => list.includes(word))).length))]));
  const exact = normalize(query).replace(/[^a-z0-9]/g, "");

  return indexed
    .map(({ component, fields }) => {
      const score = asked.reduce((sum, word) => sum + rarity.get(word) * Object.entries(WEIGHTS).reduce((total, [field, weight]) => total + (fields[field].includes(word) ? weight : 0), 0), 0);
      // Responder a toda la pregunta vale más que repetir mucho una de sus palabras.
      const covered = asked.filter((word) => Object.values(fields).some((list) => list.includes(word))).length / asked.length;
      const isNamed = normalize(component.name) === exact || component.id.replaceAll("-", "") === exact;
      return { component, score: isNamed ? Infinity : (score * covered) / (component.status === "legacy" ? 2 : 1) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name))
    .slice(0, limit)
    .map(({ component }) => component);
}

/** Una pieza por su id o por su nombre (`data-list-block`, `DataListBlock`). */
export function findPiece(catalog, idOrName) {
  const asked = normalize(idOrName).replace(/[^a-z0-9]/g, "");
  return catalog.components.find((component) => component.id.replaceAll("-", "") === asked || normalize(component.name) === asked) ?? null;
}

const STANDARD_PROP = /^(key|ref|id|className|style|children|role|title|tabIndex|htmlFor|dir|lang|hidden|type|name|form|href|target|rel|src|alt|autoFocus|autoComplete|autoCapitalize|spellCheck|list|placeholder|required|readOnly|disabled|value|defaultValue|checked|defaultChecked|min|max|step|rows|cols|maxLength|minLength|pattern|inputMode|accept|multiple|width|height|loading|on[A-Z]\w*|(aria|data)-[\w-]+)$/;

/** Los valores de un tipo como `"sm" | "default"`; `null` si admite algo más que esos textos. */
function literalValues(type) {
  const parts = type.split("|").map((part) => part.trim());
  return parts.every((part) => /^"[^"]*"$/.test(part) || part === "undefined" || part === "null") ? parts.filter((part) => part.startsWith('"')).map((part) => part.slice(1, -1)) : null;
}

const importsOf = (statement) => [...statement.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)].flatMap(([, names, source]) => names.split(",").map((name) => ({ name: name.trim().split(" as ")[0], source }))).filter(({ name }) => name);

/**
 * Qué ficha cuenta un nombre importable. Puede haber dos piezas con el mismo (hay dos `StatusBadge`): gana la
 * de la misma ruta y, si no, la que lo lleva como nombre propio y no es vieja.
 */
function pieceLookup(catalog) {
  const byName = new Map();
  for (const component of catalog.components) for (const { name, source } of importsOf(component.import)) byName.set(name, [...(byName.get(name) ?? []), { component, source }]);
  return (name, source) => {
    const options = byName.get(name) ?? [];
    const rank = (option) => (option.source === source ? 4 : 0) + (option.component.name === name ? 2 : 0) + (option.component.status === "legacy" ? 0 : 1);
    // Sin ruta y con dos piezas del mismo nombre no se sabe cuál es: mejor callar que acusar de más.
    if (!source && options.filter((option) => option.component.import.includes(`{ ${name} }`)).length > 1) return undefined;
    return [...options].sort((a, b) => rank(b) - rank(a))[0]?.component;
  };
}

/** El código como árbol. Un fragmento con varias piezas sueltas no es un archivo: se lee dentro de `<>…</>`. */
function parse(code) {
  const read = (text) => ts.createSourceFile("codigo.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const file = read(code);
  if (file.parseDiagnostics.length === 0) return file;
  const fragment = read(`<>${code}</>`);
  return fragment.parseDiagnostics.length === 0 ? fragment : file;
}

const LINE_RULES = [
  ["libreria-ajena", (line) => FOREIGN_UI.some((rule) => rule.test(line))],
  ["color-a-mano", (line) => RAW_COLOR.test(line)],
  ["paleta-cruda", (line) => RAW_PALETTE.test(line)],
  ["letra-a-mano", (line) => RAW_FONT_SIZE.test(line)],
  ["z-a-mano", (line) => RAW_Z.test(line)],
  ["svg-pegado", (line) => RAW_SVG.test(line)],
];

function checkImport(node, at, pieceFor, report, imported) {
  const source = node.moduleSpecifier.text;
  const bindings = node.importClause?.namedBindings;
  if (!source.startsWith("@/components/") && source !== "@/icons") return;
  if (!bindings || !ts.isNamedImports(bindings) || node.importClause.isTypeOnly) return;
  for (const element of bindings.elements) {
    const name = (element.propertyName ?? element.name).text;
    if (element.isTypeOnly || !/^[A-Z][a-z]/.test(name)) continue;
    const piece = pieceFor(name, source);
    imported.set(element.name.text, { name, piece });
    if (!piece) report(at(element), "aviso", "sin-ficha", `\`${name}\` no tiene ficha. Comprueba que exista en \`${source}\`.`);
    else if (piece.status === "legacy" && piece.name === name) report(at(element), "aviso", "pieza-vieja", `\`${name}\` es una pieza vieja. Mira «Es otra pieza si» en su ficha (\`${piece.id}\`).`);
  }
}

function checkElement(node, at, { icons, imported, report }) {
  const tag = node.tagName.getText();
  const used = imported.get(tag);
  if (!used?.piece) return;
  const isMain = used.piece.name === used.name;
  // Con `vocabulary`, `StatusBadge` acepta los estados que declare cada módulo.
  const hasOwnValues = node.attributes.properties.some((item) => ts.isJsxAttribute(item) && item.name.getText() === "vocabulary");
  for (const attribute of node.attributes.properties) {
    if (!ts.isJsxAttribute(attribute)) continue;
    const prop = attribute.name.getText();
    const raw = attribute.initializer;
    const literal = raw && ts.isStringLiteral(raw) ? raw.text : raw && ts.isJsxExpression(raw) && raw.expression && ts.isStringLiteral(raw.expression) ? raw.expression.text : null;
    if (tag === "ThemaIcon" && prop === "name" && literal !== null && !icons.has(literal)) {
      report(at(attribute), "error", "icono-inexistente", `El registro no tiene el icono \`${literal}\`.`);
      continue;
    }
    if (!isMain) continue;
    const row = used.piece.props.find((item) => item.name === prop);
    const isGrouped = used.piece.props.some((item) => (`${item.name} ${item.type}`.match(/[\w-]+\*?/g) ?? []).some((word) => word === prop || (word.endsWith("*") && prop.startsWith(word.slice(0, -1)))));
    if (!row && !isGrouped && !STANDARD_PROP.test(prop)) report(at(attribute), "aviso", "prop-sin-contar", `\`${tag}\` no cuenta la prop \`${prop}\`. Revisa su ficha (\`${used.piece.id}\`).`);
    const allowed = row && !(hasOwnValues && prop === "status") ? literalValues(row.type) : null;
    if (allowed?.length && literal !== null && !allowed.includes(literal)) report(at(attribute), "error", "valor-inexistente", `\`${tag} ${prop}\` no admite «${literal}». Vale: ${allowed.join(", ")}.`);
  }
}

/** Repasa un trozo de código contra el sistema. Cada hallazgo: `line`, `level` (`error` | `aviso`), `rule` y `message`. */
export function reviewCode(catalog, code) {
  const findings = [];
  const report = (line, level, rule, message) => findings.push({ line, level, rule, message });

  code.split("\n").forEach((line, index) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const [rule, breaks] of LINE_RULES) if (breaks(line)) report(index + 1, "error", rule, RULE_MESSAGES[rule]);
  });

  const source = parse(code);
  const at = (node) => source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
  // Solo el primero: los demás suelen ser consecuencia de ese.
  const [problem] = source.parseDiagnostics;
  if (problem) report(source.getLineAndCharacterOfPosition(problem.start ?? 0).line + 1, "aviso", "no-se-entiende", `No se pudo leer entero: ${ts.flattenDiagnosticMessageText(problem.messageText, " ")}`);
  const pieceFor = pieceLookup(catalog);
  const icons = new Set(catalog.icons);
  const imported = new Map();
  // Los imports van primero: un trozo puede usar la pieza antes de importarla.
  source.statements.filter(ts.isImportDeclaration).forEach((node) => checkImport(node, at, pieceFor, report, imported));
  const isLoose = !source.statements.some(ts.isImportDeclaration);
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      // Sin import a la vista (un fragmento suelto) se toma la pieza que lleva ese nombre.
      if (isLoose && !imported.has(tag)) imported.set(tag, { name: tag, piece: pieceFor(tag) });
      checkElement(node, at, { icons, imported, report });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings.sort((a, b) => a.line - b.line);
}

/** Los cambios desde una fecha (`2026-12-01`), de todo el sistema o de una pieza. */
export function changesSince(catalog, { since, pieceId } = {}) {
  return catalog.changes
    .filter((day) => !since || day.iso >= since)
    .map((day) => ({ ...day, changes: pieceId ? day.changes.filter((change) => change.pieces.some((piece) => piece.id === pieceId)).map((change) => ({ ...change, pieces: change.pieces.filter((piece) => piece.id === pieceId) })) : day.changes }))
    .filter((day) => day.changes.length > 0);
}
