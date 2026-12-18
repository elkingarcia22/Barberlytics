/**
 * Clases que no pintan nada.
 *
 * Tailwind no avisa cuando una clase no existe: la ignora. Aquí conviven piezas escritas con la sintaxis
 * de Tailwind 4 y un compilador 3.4, así que el fallo es fácil y silencioso (el rojo de una casilla con
 * error estuvo meses sin verse). Este módulo lee las clases del JSX y de `cn()`/`cva()` y le pregunta al
 * propio Tailwind, con la configuración del repo, si cada una genera alguna regla.
 *
 * Lo que no ve: clases armadas con plantillas (`bg-${tono}`) o guardadas en una constante suelta.
 */
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Clases que no son de Tailwind ni de nuestras hojas, con su motivo. */
const KNOWN = new Set([
  "toaster", // la hoja de estilos de sonner
]);

const CLASS_HELPERS = new Set(["cn", "clsx", "twMerge", "cva"]);
const MARKER = /^(group|peer)(\/|$)/;

function cssFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) cssFiles(full, out);
    else if (entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

/** Los textos de un archivo que son clases, con su línea. Salta condiciones y opciones de variantes. */
export function classLiterals(ts, file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const collect = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      found.push({ text: node.text, line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1 });
    } else if (ts.isConditionalExpression(node)) {
      collect(node.whenTrue);
      collect(node.whenFalse);
    } else if (ts.isBinaryExpression(node)) {
      const kind = node.operatorToken.kind;
      if (kind === ts.SyntaxKind.AmpersandAmpersandToken) collect(node.right);
      else if (kind === ts.SyntaxKind.BarBarToken || kind === ts.SyntaxKind.QuestionQuestionToken) {
        collect(node.left);
        collect(node.right);
      }
    } else if (ts.isParenthesizedExpression(node) || ts.isJsxExpression(node) || ts.isAsExpression(node)) {
      if (node.expression) collect(node.expression);
    } else if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach(collect);
    } else if (ts.isCallExpression(node)) {
      collectCall(node);
    }
  };
  const collectVariants = (node) => {
    if (!ts.isObjectLiteralExpression(node)) return;
    for (const group of node.properties) {
      if (!ts.isPropertyAssignment(group)) continue;
      const name = group.name.getText(source);
      if (name === "variants" && ts.isObjectLiteralExpression(group.initializer)) {
        for (const variant of group.initializer.properties) {
          if (!ts.isPropertyAssignment(variant) || !ts.isObjectLiteralExpression(variant.initializer)) continue;
          for (const option of variant.initializer.properties) if (ts.isPropertyAssignment(option)) collect(option.initializer);
        }
      }
      if (name === "compoundVariants" && ts.isArrayLiteralExpression(group.initializer)) {
        for (const item of group.initializer.elements) {
          if (!ts.isObjectLiteralExpression(item)) continue;
          for (const prop of item.properties) {
            if (ts.isPropertyAssignment(prop) && /^(class|className)$/.test(prop.name.getText(source))) collect(prop.initializer);
          }
        }
      }
    }
  };
  const collectCall = (node) => {
    const name = node.expression.getText(source);
    if (!CLASS_HELPERS.has(name)) return;
    if (name === "cva") {
      if (node.arguments[0]) collect(node.arguments[0]);
      if (node.arguments[1]) collectVariants(node.arguments[1]);
      return;
    }
    for (const arg of node.arguments) {
      if (!ts.isObjectLiteralExpression(arg)) collect(arg);
      else for (const prop of arg.properties) if (prop.name && ts.isStringLiteral(prop.name)) collect(prop.name);
    }
  };
  const visit = (node) => {
    if (ts.isJsxAttribute(node) && /^(className|\w+ClassName)$/.test(node.name.getText(source))) {
      if (node.initializer) collect(node.initializer);
      // Dentro de una función (`className={({ isActive }) => cn(…)}`) las llamadas se recogen al bajar.
      if (node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isArrowFunction(node.initializer.expression)) visit(node.initializer.expression);
      return;
    }
    if (ts.isCallExpression(node) && CLASS_HELPERS.has(node.expression.getText(source))) return collectCall(node);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** Devuelve `(clase) => boolean`: si con la configuración del repo la clase no genera ninguna regla. */
export async function createDeadClassTest(root = process.cwd()) {
  const require = createRequire(join(root, "package.json"));
  const resolveConfig = require("tailwindcss/resolveConfig");
  const { createContext } = require("tailwindcss/lib/lib/setupContextUtils");
  const { generateRules } = require("tailwindcss/lib/lib/generateRules");
  const config = (await import(pathToFileURL(join(root, "tailwind.config.js")).href)).default;
  const context = createContext(resolveConfig(config));

  const css = cssFiles(join(root, "src"))
    .map((file) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""))
    .join("\n");
  const own = new Set([...css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map((match) => match[1]));

  const cache = new Map();
  return (name) => {
    if (cache.has(name)) return cache.get(name);
    const base = name.replace(/^.*:/, "").replace(/^!/, "");
    const isOurs = own.has(base) || KNOWN.has(base) || MARKER.test(base);
    // De una clase de nuestras hojas con variante (`hover:p-card`) solo se comprueba que la variante exista.
    const probe = isOurs ? name.slice(0, name.length - base.length).replace(/!$/, "") + "flex" : name;
    const dead = generateRules(new Set([probe]), context).length === 0;
    cache.set(name, dead);
    return dead;
  };
}
