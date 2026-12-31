import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

/**
 * Lo que el sistema le pide al producto, se lo pide a sí mismo: tamaños, capas y tiempos con nombre, botones con
 * `type` y textos por `useT`. `npm run check` no mira dentro de `src/components`; esto sí.
 */
const ROOT = "src/components";

/** Demos y escenas: su texto y sus medidas son el contenido, no la interfaz. */
const NOT_INTERFACE = /\/atmosphere\/|activity-dropdown-demo|appShellData/;
/** Nombres propios, teclas y la fecha de ejemplo de Novedades. Los `DEFAULT_LABELS` se cambian con la prop `labels`. */
const NOT_TRANSLATED = new Set(["Clipper", "Enter", "Esc", "Agosto 2026"]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return path.endsWith(".tsx") && !path.endsWith(".test.tsx") ? [path] : [];
  });
}

const FILES = walk(ROOT).filter((file) => !NOT_INTERFACE.test(file)).map((file) => ({ file, text: readFileSync(file, "utf8") }));

function matches(pattern: RegExp): string[] {
  return FILES.flatMap(({ file, text }) => text.split("\n").flatMap((line, index) => (pattern.test(line) ? [`${file}:${index + 1}`] : [])));
}

const TEXT_ATTRIBUTE = /^(title|heading|label|aria-label|placeholder|alt|description|hint|tooltip|\w+(Label|Text|Title|Placeholder|Message))$/;
const looksLikeText = (value: string) => /\p{L}{3}/u.test(value) && /^[\p{Lu}¿¡]/u.test(value.trim()) && !NOT_TRANSLATED.has(value.trim());

/** Nombres de tecla y de evento del navegador: son código, no texto. */
const IS_CODE = /^(Arrow\w+|Escape|Enter|Home|End|Tab|Page(Up|Down))$/;
function isFallback(node: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral): boolean {
  if (IS_CODE.test(node.text)) return false;
  const parent = node.parent;
  if (ts.isConditionalExpression(parent)) return parent.condition !== node;
  return ts.isBinaryExpression(parent) && parent.right === node && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(parent.operatorToken.kind);
}

function scan({ file, text }: { file: string; text: string }) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const untranslated: string[] = [];
  const untyped: string[] = [];
  const at = (node: ts.Node) => `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
  const visit = (node: ts.Node): void => {
    if (ts.isJsxText(node) && looksLikeText(node.text)) untranslated.push(`${at(node)} ${node.text.trim()}`);
    if (ts.isJsxAttribute(node) && TEXT_ATTRIBUTE.test(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer) && looksLikeText(node.initializer.text)) {
      untranslated.push(`${at(node)} ${node.initializer.text}`);
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === "button") {
      const typed = node.attributes.properties.some((attribute) => ts.isJsxSpreadAttribute(attribute) || attribute.name.getText() === "type");
      if (!typed) untyped.push(at(node));
    }
    // El texto de reserva: `label ?? "Abrir"`, `isOpen ? "Cerrar" : "Abrir"`.
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && looksLikeText(node.text) && isFallback(node)) untranslated.push(`${at(node)} ${node.text}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { untranslated, untyped };
}

describe("los componentes cumplen las reglas del sistema", () => {
  test("la letra sale de los tamaños con nombre (text-micro, text-caption, text-ui…)", () => {
    expect(matches(/\btext-\[[\d.]+px\]/)).toEqual([]);
  });

  test("las capas salen de los tokens z-*; `z-[1]` solo ordena dentro de una pieza", () => {
    expect(matches(/(?<![\w-])z-(?:\[(?!1\])\d+\]|\d+)(?![\w\]])/)).toEqual([]);
  });

  test("los tiempos salen de los tokens duration-*", () => {
    expect(matches(/(?<![\w-])duration-\d+/).filter((where) => !where.includes("CoverHero.tsx"))).toEqual([]);
  });

  test("nada anima «todo»: se nombra qué cambia (`transition`, `transition-colors`, `transition-[width]`)", () => {
    const product = [ROOT, "src/features", "src/app", "src/themes", "src/help"].flatMap(walk);
    expect(product.filter((file) => /(?<![\w-])transition-all\b/.test(readFileSync(file, "utf8")))).toEqual([]);
  });

  test("todo texto fijo pasa por useT y todo botón lleva type", () => {
    const found = FILES.map(scan);
    expect(found.flatMap((result) => result.untranslated)).toEqual([]);
    expect(found.flatMap((result) => result.untyped)).toEqual([]);
  });
});
