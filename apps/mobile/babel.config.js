const { existsSync, readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

const spanishText = require("./scripts/spanish-text.cjs");

const ICONS = "@hugeicons/core-free-icons";
const ICON_FILES = dirname(require.resolve(ICONS));

/** Los alias de la librería (`StoreIcon` es `Store01Icon`): están en la última línea de su índice. */
const ICON_ALIASES = new Map(
  [...readFileSync(join(ICON_FILES, "../esm/index.js"), "utf8").matchAll(/(\w+Icon) as (\w+)/g)].map(([, file, alias]) => [alias, file]),
);

function iconFile(name) {
  const file = existsSync(join(ICON_FILES, `${name}.js`)) ? name : ICON_ALIASES.get(name);
  if (!file) throw new Error(`Hugeicons no tiene «${name}».`);
  return `${ICONS}/${file}`;
}

/**
 * `import { Add01Icon } from "@hugeicons/core-free-icons"` pasa a pedir solo ese archivo. Metro no quita
 * lo que no se usa: sin esto viaja la librería entera (7 MB) por unos cien iconos.
 */
function onlyUsedIcons({ types: t }) {
  return {
    name: "only-used-icons",
    visitor: {
      ImportDeclaration(path) {
        if (path.node.source.value !== ICONS || path.node.importKind === "type") return;
        const named = path.node.specifiers;
        if (!named.length || !named.every((item) => t.isImportSpecifier(item) && item.importKind !== "type" && item.imported.name.endsWith("Icon"))) return;
        path.replaceWithMultiple(
          named.map((item) => t.importDeclaration([t.importDefaultSpecifier(item.local)], t.stringLiteral(iconFile(item.imported.name)))),
        );
      },
    },
  };
}

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
    plugins: [onlyUsedIcons, spanishText],
  };
};
