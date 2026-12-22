#!/usr/bin/env node
/**
 * El servidor «rápido» (thema-rapido, 5194): la app compilada de `main`, como la ve un usuario.
 *
 *   npm run serve:built -- --port 5194
 *
 * El 5195 sirve el código sin compilar para que cada cambio se vea al instante, y eso lo hace
 * ~1,5 veces más lento (935 peticiones al entrar frente a 193). Para juzgar la velocidad real se usa
 * este: compila `main` con el backend simulado y la espera de red de verdad, y cada 30 s trae `main`
 * de GitHub; si cambió, vuelve a compilar en otra carpeta y cambia a la nueva cuando termina, así
 * nunca sirve una a medias. La compilación tarda ~10 s; mientras llega la primera, avisa.
 *
 * Nació el 2026-12-17, al medir por qué la plataforma se sentía lenta.
 */
import { spawn } from "node:child_process";
import { createReadStream, existsSync, renameSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { createMainSync, git } from "./lib/syncMain.mjs";

const EVERY_MS = 30_000;
/** Desfase frente al 5195, que también trae main a esta carpeta: así no chocan en el mismo segundo. */
const SYNC_OFFSET_MS = 15_000;

const root = git(["rev-parse", "--show-toplevel"]) ?? process.cwd();
const portIndex = process.argv.indexOf("--port");
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : 5194);
const outRoot = join(root, ".built");
const current = join(outRoot, "current");
const next = join(outRoot, "next");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml",
};

const WAITING_PAGE = `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="3">
<title>Compilando…</title><body style="font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0">
<p>Compilando la última versión de main… esta página se recarga sola.</p>`;

let builtSha = null;
let building = false;

function build() {
  const sha = git(["rev-parse", "HEAD"], root);
  if (building || !sha || sha === builtSha) return;
  building = true;
  const started = Date.now();
  console.log(`\n[rapido] Compilando ${git(["log", "--oneline", "-1"], root)}…`);
  rmSync(next, { recursive: true, force: true });
  // Primero la app de piezas (`public/movil/`, solo si cambió): Vite la copia a la compilación.
  const demos = spawn(process.execPath, [join(root, "scripts/movil-demos.mjs"), "--soft"], { cwd: root, stdio: "inherit" });
  demos.on("exit", () => buildDoc(sha, started));
}

function buildDoc(sha, started) {
  const vite = spawn(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "build", "--outDir", next, "--emptyOutDir", "--logLevel", "warn"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, VITE_USE_MOCKS: "true" },
  });
  vite.on("exit", (code) => {
    building = false;
    if (code !== 0) {
      console.log(`[rapido] La compilación falló (código ${code}). Sigo sirviendo la anterior y lo reintento en la próxima vuelta.`);
      return;
    }
    const old = join(outRoot, `old-${Date.now()}`);
    if (existsSync(current)) renameSync(current, old);
    renameSync(next, current);
    rmSync(old, { recursive: true, force: true });
    builtSha = sha;
    console.log(`[rapido] Listo en ${((Date.now() - started) / 1000).toFixed(0)} s: http://localhost:${port}`);
  });
}

/** El archivo pedido dentro de la compilación, o null si no existe o se sale de la carpeta. */
function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }
  const file = normalize(join(current, decoded));
  if (file !== current && !file.startsWith(current + sep)) return null;
  try {
    return statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
}

const server = createServer((req, res) => {
  if (!existsSync(join(current, "index.html"))) {
    res.writeHead(503, { "Content-Type": "text/html; charset=utf-8", "Retry-After": "3" });
    res.end(WAITING_PAGE);
    return;
  }
  const url = req.url ?? "/";
  const asset = resolveFile(url);
  // Lo que no es un archivo es una ruta de la app: la resuelve el router con index.html.
  const file = asset ?? (extname(url.split("?")[0]) ? null : join(current, "index.html"));
  if (!file) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("No existe.");
    return;
  }
  const hashed = file.includes(`${sep}assets${sep}`);
  res.writeHead(200, {
    "Content-Type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream",
    "Cache-Control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
  });
  createReadStream(file).pipe(res);
});

server.on("error", (error) => {
  console.error(`[rapido] No pude abrir el puerto ${port}: ${error.message}`);
  process.exit(1);
});
server.listen(port, () => console.log(`[rapido] Sirviendo la versión compilada de main en http://localhost:${port}`));

const sync = createMainSync(root, "rapido");
build();
let timer;
const firstTick = setTimeout(() => {
  const tick = () => {
    sync();
    build();
  };
  tick();
  timer = setInterval(tick, EVERY_MS);
}, SYNC_OFFSET_MS);

for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    clearTimeout(firstTick);
    clearInterval(timer);
    server.close();
    process.exit(0);
  });
