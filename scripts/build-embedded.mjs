/**
 * Arma el paquete de Vaho para otra app (`npm run build:embedded`): `dist-embedded/` con el código, la hoja
 * aislada, los tipos y su `package.json`, y un `.tgz` listo para instalar. Ver `docs/INTEGRACION.md`.
 *
 *   npm run build:embedded              paquete completo
 *   npm run build:embedded -- --rapido  sin tipos (para probar un cambio)
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";
import { embedCss } from "./lib/embeddedCss.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist-embedded");
const NAME = "@barberlytics/vaho";
const fast = process.argv.includes("--rapido");
const run = (bin, args) => execFileSync(process.execPath, [join(ROOT, "node_modules", bin), ...args], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

run("vite/bin/vite.js", ["build", "--config", "vite.embedded.config.ts", "--logLevel", "error"]);

const scripts = walk(OUT).filter((file) => file.endsWith(".js"));
const code = scripts.map((file) => readFileSync(file, "utf8"));
const allCode = code.join("\n");

// La hoja: aislada, y con la lista de sus clases dentro del código que las renombra.
const cssFile = join(OUT, "vaho.css");
const { css, classes } = embedCss(readFileSync(cssFile, "utf8"), {
  // `animation: "railGroupShimmer 1200ms…"`: el nombre seguido de su duración.
  inlineAnimations: (name) => new RegExp(`(?<![\\w-])${name}\\s+(?:\\d|\\$\\{)`).test(allCode),
});
// Si Tailwind no encontró el código, la hoja sale casi vacía y nada falla hasta verlo en pantalla.
if (classes.length < 1500) throw new Error(`La hoja solo trae ${classes.length} clases: revisa «content» en vite.embedded.config.ts.`);
writeFileSync(cssFile, transform({ filename: "vaho.css", code: Buffer.from(css), minify: true }).code);

const namesFile = join(OUT, "embedded/classNames.js");
const names = readFileSync(namesFile, "utf8");
if (!names.includes("__VAHO_CLASS_NAMES__")) throw new Error("No encuentro dónde escribir la lista de clases en classNames.js");
writeFileSync(namesFile, names.replace("__VAHO_CLASS_NAMES__", () => JSON.stringify(classes.join(" ")).slice(1, -1)));

// Los tipos, con los imports `@/…` escritos relativos: quien instala el paquete no tiene ese alias.
if (!fast) {
  run("typescript/bin/tsc", ["-p", "tsconfig.embedded.json"]);
  for (const file of walk(OUT).filter((f) => f.endsWith(".d.ts"))) {
    const text = readFileSync(file, "utf8").replace(/(["'])@\/([^"']+)\1/g, (_, quote, target) => {
      const path = relative(dirname(file), join(OUT, target)).replaceAll("\\", "/");
      return `${quote}${path.startsWith(".") ? path : `./${path}`}${quote}`;
    });
    writeFileSync(file, text.replace(/^import ["'][^"']+\.css["'];?\n/gm, ""));
  }
}

// Solo las dependencias que el código usa de verdad: ni el router ni `xlsx` viajan con la librería.
const used = new Set();
for (const [, id] of allCode.matchAll(/^(?:import|export)\b(?:[^;"']*\bfrom)?\s*["']([^"'./][^"']*)["']/gm)) {
  used.add(id.startsWith("@") ? id.split("/").slice(0, 2).join("/") : id.split("/")[0]);
}
const peers = ["react", "react-dom"];
const dependencies = {};
for (const id of [...used].sort()) {
  if (peers.includes(id)) continue;
  if (!pkg.dependencies[id]) throw new Error(`La librería importa «${id}» y no está en dependencies.`);
  dependencies[id] = pkg.dependencies[id];
}

const manifest = {
  name: NAME,
  version: pkg.version,
  description: "Vaho, el sistema de diseño de Barberlytics, para usar dentro de otra app.",
  private: false,
  license: "UNLICENSED",
  publishConfig: { access: "restricted" },
  type: "module",
  sideEffects: ["*.css"],
  main: "./embedded/index.js",
  module: "./embedded/index.js",
  types: "./embedded/index.d.ts",
  exports: {
    ".": { types: "./embedded/index.d.ts", default: "./embedded/index.js" },
    "./styles.css": "./vaho.css",
  },
  dependencies,
  peerDependencies: Object.fromEntries(peers.map((id) => [id, pkg.peerDependencies[id]])),
};
writeFileSync(join(OUT, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(join(OUT, "README.md"), readFileSync(join(ROOT, "docs/INTEGRACION.md"), "utf8"));

for (const old of readdirSync(OUT).filter((f) => f.endsWith(".tgz"))) rmSync(join(OUT, old));
const tgz = execFileSync("npm", ["pack", "--silent"], { cwd: OUT, encoding: "utf8", shell: process.platform === "win32" }).trim();
console.log(`${NAME}@${pkg.version} · ${classes.length} clases aisladas · ${Object.keys(dependencies).length} dependencias\ndist-embedded/${tgz}`);
