#!/usr/bin/env node
/**
 * El servidor de «lo último» (thema-dev, 5195): arranca Vite y cada 30 s trae
 * `main` de GitHub a esta carpeta, así local y GitHub no se separan. Vite ve los
 * archivos nuevos y recarga solo.
 *
 *   npm run dev:main -- --port 5195 --strictPort
 *
 * Solo avanza `main` hacia adelante (fast-forward): si la carpeta está en otra
 * rama, tiene commits sin subir o cambios que chocarían, no toca nada y lo dice.
 * Nació el 2026-10-08: el 5195 mostraba una versión vieja porque nadie hizo pull.
 */
import { spawn } from "node:child_process";
import { join } from "node:path";
import { createMainSync, git } from "./lib/syncMain.mjs";

const EVERY_MS = 30_000;

const root = git(["rev-parse", "--show-toplevel"]) ?? process.cwd();
const sync = createMainSync(root);

/**
 * La app de piezas que muestran las fichas en el teléfono (`public/movil/`). Se compila en segundo
 * plano y solo si cambió algo de la app; si falla, la doc sigue y la ficha lo avisa.
 */
const DEMOS_EVERY_MS = 5 * 60_000;
let demosRunning = false;
function buildDemos() {
  if (demosRunning) return;
  demosRunning = true;
  const demos = spawn(process.execPath, [join(root, "scripts/movil-demos.mjs"), "--soft"], { cwd: root, stdio: "inherit" });
  demos.on("exit", () => {
    demosRunning = false;
  });
}

sync();
buildDemos();
const timer = setInterval(sync, EVERY_MS);
const demosTimer = setInterval(buildDemos, DEMOS_EVERY_MS);

const vite = spawn(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => vite.kill(signal));
vite.on("exit", (code) => {
  clearInterval(timer);
  clearInterval(demosTimer);
  process.exit(code ?? 0);
});
