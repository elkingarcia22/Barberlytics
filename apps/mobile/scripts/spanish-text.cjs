/**
 * Los textos de la app se escriben en español, tal cual, en el código. Al compilar, este paso envuelve cada uno en
 * `s("…")` (`src/l10n`), que devuelve su inglés si el teléfono está en inglés. Una plantilla pasa a tener huecos:
 * `Faltan ${left} citas` es `s("Faltan {left} citas", { left })`.
 *
 * El inglés va en `src/l10n/en.json`, con el texto en español de clave. `npm run check:l10n` falla si falta alguno.
 * No se traducen las demostraciones de la doc ni las pantallas de prueba.
 */

/** Carpetas y archivos sin textos para la gente que usa la app. */
const SKIPPED = /\/src\/(demos|embed|test|l10n|i18n|vaho\/theme|vaho\/icons)[/.]|\/src\/app\/(piezas|plantillas|detalle|panel|nota-prueba|formulario-prueba|hoja-prueba|filtros)|\/session\/demoSession|\/widgets\/previews|\.test\./;

/** De lo que la app comparte con la web, lo que trae textos escritos a mano y no por clave (`t()`). */
const SHARED = ["lib/api/errors", "features/auth/types", "components/action-rail/railTiers", "components/feedback-loop/feedbackText", "components/upload/uploadUtils", "components/forms/phoneCountries"];
const SHARED_FILE = new RegExp(`/src/(${SHARED.join("|")})\\.ts$`);

/** Una palabra suelta en minúscula puede ser un identificador; estas se leen. */
const WORDS = new Set("visita visitas citas atendida atendidas billete moneda cambio cambios espera esperan puesto puestos caracteres resultado resultados archivos plantillas fechas tema temas caso casos apagada activa".split(" "));

/** Nombres de cosas contadas («3 clientes»): solo dentro de una frase o en `noun`, porque fuera son identificadores. */
const NOUNS = new Set(["cliente", "clientes", "fecha"]);
const NOUN_NAMES = /^noun(Plural)?$/;

/** Props y campos que llevan un valor, no un texto. */
const VALUE_NAMES = /^(\w*[cC]lassName|testID|name|icon|role|style|accessibilityRole|variant|tone|size|id|key|href|pathname|keyboardType|autoComplete|textContentType|type|native|sf|md|channelId)$/;
const VALUE_CALLS = /^(cn|cva|require|haptic|format|startsWith|endsWith|includes|indexOf|split|replace|replaceAll|getItem|setItem|removeItem|join|get|has|setNotificationChannelAsync)$/;
const LOG_OBJECTS = new Set(["console", "jest"]);
const NOT_TEXT = /(flex|text-|bg-|px-|gap-|min-|border|items-|rounded|url\(|https?:|rotate\(|\bMMM)/;

function isText(value) {
  const text = value.trim();
  if (text.length < 2 || NOT_TEXT.test(text)) return false;
  if (/^[a-zñ]+$/.test(text)) return WORDS.has(text) || /ñ/.test(text);
  if (/^[\w.-]*\/[\w./[\]-]*$/.test(text)) return false;
  return /[áéíóúñ¿¡«]/i.test(text) || /^[A-ZÁÉÍÓÚ][a-zñáéíóú]+([ ,.:…]|$)/.test(text) || /^[a-zñáéíóú]+( [\wñáéíóú,.%()]+)+$/i.test(text);
}

/** Una plantilla se lee si tiene una palabra y algún espacio: `{n} tarde` sí, `calendar.{key}.title` y un trazo de SVG no. «{a} o {b}» también. */
const isTemplateText = (value) => /^\{\w+\} [oye] \{\w+\}$/.test(value) || (!NOT_TEXT.test(value) && !/^[ML][\d{]/.test(value) && /\s|[áéíóúñ«]/i.test(value) && /[a-záéíóúñ]{2,}/i.test(value.replace(/\{\w+\}/g, " ")));

const calleeName = (t, node) => (t.isIdentifier(node) ? node.name : t.isMemberExpression(node) && t.isIdentifier(node.property) ? node.property.name : "");

function isValue(t, path, file = "") {
  const { node, parent } = path;
  if (t.isObjectProperty(parent)) {
    if (parent.key === node && !parent.computed) return true;
    const key = parent.key.name ?? parent.key.value ?? "";
    // En la lista de países, `name` es lo que se lee.
    if (key === "name" && file.endsWith("/phoneCountries.ts")) return false;
    if (VALUE_NAMES.test(key)) return true;
  }
  if (t.isBinaryExpression(parent) && parent.operator !== "+") return true;
  if (t.isSwitchCase(parent) || t.isMemberExpression(parent) || t.isNewExpression(parent) && /Error$/.test(calleeName(t, parent.callee))) return true;
  if (t.isCallExpression(parent) && LOG_OBJECTS.has(parent.callee.object?.name)) return true;
  // Lo que envuelve al texto, hasta la instrucción o la prop donde está.
  let inCallee = false;
  for (let up = path.parentPath; up && !up.isStatement(); up = up.parentPath) {
    if (up.isTSType() || up.isTaggedTemplateExpression() || up.isDirective() || up.isImportDeclaration()) return true;
    if (up.isJSXAttribute()) return VALUE_NAMES.test(up.node.name.name);
    if (up.isCallExpression() && !inCallee && VALUE_CALLS.test(calleeName(t, up.node.callee))) return true;
    // En `[texto].join(" ")` el texto está a la izquierda del punto: no es un argumento.
    inCallee = up.key === "callee" || (inCallee && up.isMemberExpression());
    if (up.isFunction()) break;
  }
  return false;
}

/** El hueco lleva el nombre de lo que pone: `${row.total}` y `${money(row.total)}` son `{total}`. */
function holeName(t, node) {
  if (t.isIdentifier(node)) return node.name;
  if (t.isMemberExpression(node) && t.isIdentifier(node.property) && !node.computed) return node.property.name;
  // `from.getDate()`, `total.toLocaleString(LOCALE)`: lo que importa es a qué se le pide.
  if (t.isCallExpression(node) && t.isMemberExpression(node.callee) && /^(to|get)[A-Z]/.test(calleeName(t, node.callee))) return holeName(t, node.callee.object);
  if (t.isCallExpression(node)) return node.arguments.length ? holeName(t, node.arguments[0]) : calleeName(t, node.callee) || null;
  if (t.isTSNonNullExpression(node)) return holeName(t, node.expression);
  return null;
}

function holeNames(t, expressions) {
  const used = new Set();
  return expressions.map((node) => {
    const base = holeName(t, node) ?? "value";
    let name = base;
    for (let n = 2; used.has(name); n += 1) name = `${base}${n}`;
    used.add(name);
    return name;
  });
}

module.exports = function spanishText({ types: t }, options = {}) {
  /** Con `collect`, además de envolver, apunta cada texto. */
  const note = (text) => options.collect?.add(text);
  const visitor = (id, file, onUse) => {
    const wrap = (text, params) => {
      note(text);
      onUse();
      return t.callExpression(t.identifier(id), params ? [t.stringLiteral(text), params] : [t.stringLiteral(text)]);
    };
    /** Ya es la clave de un `s("…")`: lo que se acaba de envolver se vuelve a visitar. */
    const isWrapped = ({ node, parent }) => t.isCallExpression(parent) && parent.arguments[0] === node && t.isIdentifier(parent.callee, { name: id });
    const isNoun = (path) =>
      NOUNS.has(path.node.value) &&
      (NOUN_NAMES.test(path.parent.name?.name ?? path.parent.key?.name ?? "") || Boolean(path.findParent((up) => up.isTemplateLiteral() || (t.isCallExpression(up.node) && t.isIdentifier(up.node.callee, { name: id })))));
    return {
      // Los widgets y las animaciones corren fuera de la app: allí no existe el diccionario.
      Function(path) {
        if (path.node.body.directives?.some((item) => /^(widget|worklet)$/.test(item.value.value))) path.skip();
      },
      JSXText(path) {
        const text = path.node.value.replace(/\s+/g, " ");
        if (!isText(text)) return;
        const keeps = (part) => (part && !part.includes("\n") ? [t.jsxText(" ")] : []);
        const [, before, after] = /^(\s*)[\s\S]*?(\s*)$/.exec(path.node.value);
        path.replaceWithMultiple([...keeps(before), t.jsxExpressionContainer(wrap(text.trim())), ...keeps(after)]);
      },
      StringLiteral(path) {
        if (isWrapped(path) || !(isText(path.node.value) || isNoun(path)) || isValue(t, path, file)) return;
        const call = wrap(path.node.value);
        path.replaceWith(t.isJSXAttribute(path.parent) ? t.jsxExpressionContainer(call) : call);
      },
      TemplateLiteral(path) {
        const { quasis, expressions } = path.node;
        const names = holeNames(t, expressions);
        const text = quasis.map((part, index) => part.value.cooked + (index < names.length ? `{${names[index]}}` : "")).join("");
        if (!(expressions.length ? isTemplateText(text) : isText(text)) || isValue(t, path, file)) return;
        path.replaceWith(wrap(text, expressions.length ? t.objectExpression(names.map((name, index) => t.objectProperty(t.identifier(name), expressions[index]))) : undefined));
      },
    };
  };
  return {
    name: "spanish-text",
    visitor: {
      Program(program, state) {
        const file = (state.filename ?? "").replaceAll("\\", "/");
        const isApp = file.includes("/apps/mobile/src/");
        if (isApp ? SKIPPED.test(file) : !SHARED_FILE.test(file)) return;
        const id = program.scope.generateUid("s");
        let used = false;
        program.traverse(visitor(id, file, () => (used = true)));
        if (used) program.unshiftContainer("body", t.importDeclaration([t.importSpecifier(t.identifier(id), t.identifier("s"))], t.stringLiteral("~/l10n")));
      },
    },
  };
};

module.exports.SHARED = SHARED;
