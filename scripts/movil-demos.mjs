#!/usr/bin/env node
/**
 * Compila la app de piezas (apps/mobile, Expo para web) en `public/movil/`, para que las fichas de
 * la doc muestren cada pieza nativa en un teléfono sin levantar otro servidor.
 *
 *   npm run movil:demos              compila si cambió algo desde la última vez
 *   npm run movil:demos -- --force   compila siempre
 *   npm run movil:demos -- --soft    si falla, avisa y sale en 0 (para dev y para Vercel)
 *
 * La app pide Node 22: si este no lo es, se vuelve a lanzar con el de nvm. Compila en una carpeta
 * aparte y cambia al terminar, así nunca se sirve una a medias. `public/movil/` no va al repo.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "apps/mobile");
const out = join(root, "public/movil");
const staging = join(root, "public/.movil-next");
const stampFile = join(out, ".stamp");
const args = new Set(process.argv.slice(2));
const soft = args.has("--soft");
const NODE_MAJOR = 22;

function fail(message) {
  console.error(`[movil:demos] ${message}`);
  process.exit(soft ? 0 : 1);
}

/* ── Node 22 ─────────────────────────────────────────────────────────────────────────── */

if (Number(process.versions.node.split(".")[0]) < NODE_MAJOR) {
  if (process.env.VAHO_DEMOS_REEXEC) fail(`hace falta Node ${NODE_MAJOR} y nvm no lo dio.`);
  const nvm = join(process.env.NVM_DIR ?? join(process.env.HOME ?? "", ".nvm"), "nvm.sh");
  if (!existsSync(nvm)) fail(`hace falta Node ${NODE_MAJOR} (está ${process.version}) y no hay nvm para cambiar.`);
  const quoted = [fileURLToPath(import.meta.url), ...process.argv.slice(2)].map((part) => `'${part.replaceAll("'", "'\\''")}'`).join(" ");
  const result = spawnSync("bash", ["-c", `source '${nvm}' >/dev/null && nvm exec ${NODE_MAJOR} node ${quoted}`], {
    stdio: "inherit",
    env: { ...process.env, VAHO_DEMOS_REEXEC: "1" },
  });
  process.exit(result.status ?? (soft ? 0 : 1));
}

/* ── ¿Cambió algo? ──────────────────────────────────────────────────────────────────── */

const SKIP_DIRS = new Set(["node_modules", ".expo", "dist", "ios", "android", ".expo-export-check"]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

function inputsHash() {
  const shared = JSON.parse(readFileSync(join(root, "src/mobile-shared.json"), "utf8"));
  const sharedFiles = (shared.entries ?? shared.files ?? shared).filter?.((entry) => typeof entry === "string") ?? [];
  const files = [
    ...walk(join(app, "src")),
    ...["package.json", "package-lock.json", "app.json", "app.config.js", "metro.config.js", "tailwind.config.js", "global.css"].map((name) => join(app, name)),
    join(root, "src/mobile-shared.json"),
    ...sharedFiles.map((entry) => join(root, "src", entry)),
  ].filter((path) => existsSync(path) && statSync(path).isFile());
  const hash = createHash("sha256");
  for (const path of files.sort()) hash.update(relative(root, path)).update(readFileSync(path));
  return hash.digest("hex");
}

const stamp = inputsHash();
if (!args.has("--force") && existsSync(stampFile) && readFileSync(stampFile, "utf8").trim() === stamp) {
  console.log("[movil:demos] al día, nada que compilar.");
  process.exit(0);
}

/* ── Compilar ───────────────────────────────────────────────────────────────────────── */

const run = (command, commandArgs, env = {}) =>
  spawnSync(command, commandArgs, { cwd: app, stdio: "inherit", env: { ...process.env, EXPO_NO_TELEMETRY: "1", CI: "1", ...env } });

if (!existsSync(join(app, "node_modules/expo"))) {
  console.log("[movil:demos] instalando las dependencias de la app…");
  if (run("npm", ["ci"]).status !== 0) fail("no se pudieron instalar las dependencias de apps/mobile.");
}

console.log("[movil:demos] compilando la app de piezas para web…");
rmSync(staging, { recursive: true, force: true });
const exported = run("npx", ["expo", "export", "--platform", "web", "--output-dir", staging], { VAHO_DEMOS_BASE: "/movil" });
if (exported.status !== 0 || !existsSync(join(staging, "index.html"))) {
  rmSync(staging, { recursive: true, force: true });
  fail("la compilación de la app falló.");
}
writeFileSync(join(staging, ".stamp"), `${stamp}\n`);
rmSync(out, { recursive: true, force: true });
renameSync(staging, out);
console.log("[movil:demos] listo en public/movil/.");
