/**
 * Compara las props que cuenta una ficha con las que de verdad acepta el componente.
 * Lee los tipos con el compilador de TypeScript a partir del `import` de cada ficha, así que una
 * prop renombrada o nueva se nota sin abrir el archivo.
 */
import { join } from "node:path";
import ts from "typescript";

const VIRTUAL_FILE = "src/__entry-props.ts";
/** Las llevan casi todas las piezas y se explican una vez en la doc, no en cada ficha. */
const COMMON = new Set(["className", "children"]);

const importedNames = (statement) =>
  [...statement.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)].flatMap(([, names, source]) =>
    names
      .split(",")
      .map((name) => name.trim().split(" as ")[0])
      .filter((name) => name && !name.startsWith("type "))
      .map((name) => ({ name, source }))
  );

function createProgram(root, code) {
  const file = join(root, VIRTUAL_FILE);
  const { options, fileNames } = ts.parseJsonConfigFileContent(ts.readConfigFile(join(root, "tsconfig.app.json"), ts.sys.readFile).config, ts.sys, root);
  const base = ts.createCompilerHost(options);
  const host = {
    ...base,
    fileExists: (path) => path === file || base.fileExists(path),
    readFile: (path) => (path === file ? code : base.readFile(path)),
    getSourceFile: (path, language, ...rest) => (path === file ? ts.createSourceFile(path, code, language, true) : base.getSourceFile(path, language, ...rest)),
  };
  const program = ts.createProgram([file, ...fileNames.filter((name) => name.endsWith(".d.ts"))], { ...options, noEmit: true }, host);
  return { checker: program.getTypeChecker(), source: program.getSourceFile(file) };
}

/** Las props del primer parámetro de un componente, o `null` si no es una función con props. */
function propsOf(checker, source, identifier) {
  const type = checker.getTypeAtLocation(identifier);
  const signature = [...type.getCallSignatures(), ...type.getConstructSignatures()][0];
  const parameter = signature?.getParameters()[0];
  if (!parameter) return null;
  const propsType = checker.getTypeOfSymbolAtLocation(parameter, source);
  const parts = propsType.isUnion() ? propsType.types : [propsType];
  return new Map(parts.flatMap((part) => checker.getPropertiesOfType(part).map((symbol) => [symbol.name, symbol])));
}

/** ¿Alguna fila de la tabla la nombra? Vale sola, agrupada («a / b»), dentro del tipo o con comodín (`show*`). */
function isDocumented(rows, prop) {
  const words = rows.flatMap((row) => `${row.name} ${row.type}`.match(/[\w-]+\*?/g) ?? []);
  return words.some((word) => word === prop || (word.endsWith("*") && prop.startsWith(word.slice(0, -1))));
}

/**
 * @param entries fichas con `id`, `importPath` y `props: { name, type }[]`.
 * @returns `unknown`: props contadas que el componente no tiene; `missing`: propias del componente
 *   principal que la ficha no cuenta; `checked`: fichas que se pudieron comparar.
 */
export function compareEntryProps(entries, root = process.cwd()) {
  const imports = entries.map((entry) => importedNames(entry.importPath));
  const alias = (entry, index) => `e${entry}_${index}`;
  const code = imports.flatMap((names, entry) => names.map(({ name, source }, index) => `import { ${name} as ${alias(entry, index)} } from "${source}";`)).join("\n");
  const { checker, source } = createProgram(root, code);
  const identifiers = new Map(
    source.statements.filter(ts.isImportDeclaration).flatMap((statement) => statement.importClause.namedBindings.elements.map((element) => [element.name.text, element.name]))
  );

  const unknown = [];
  const missing = [];
  let checked = 0;
  entries.forEach((entry, entryIndex) => {
    const components = imports[entryIndex].map(({ name }, index) => ({ name, props: propsOf(checker, source, identifiers.get(alias(entryIndex, index))) }));
    const main = components.find(({ name, props }) => /^[A-Z]/.test(name) && props?.size);
    if (!main) return;
    checked += 1;
    // Una fila también puede contar un hook que se importa junto al componente.
    const known = new Set(components.flatMap(({ name, props }) => [name, ...(props?.keys() ?? [])]));
    for (const { name } of entry.props) {
      if (/^[a-z][A-Za-z]*$/.test(name) && !known.has(name)) unknown.push(`${entry.id}.${name}`);
    }
    for (const [name, symbol] of main.props) {
      const inherited = symbol.declarations?.[0]?.getSourceFile().fileName.includes("node_modules");
      if (!inherited && !COMMON.has(name) && !isDocumented(entry.props, name)) missing.push(`${entry.id}.${name}`);
    }
  });
  return { checked, unknown, missing };
}
