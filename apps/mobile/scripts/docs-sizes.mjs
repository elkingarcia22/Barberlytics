// Mide cada pieza y cada muestra de `public/vaho-app` y lo deja en `src/docs/mobile/nativeSizes.json`: así su hueco
// en la doc nace a su tamaño. Lo corre `npm run docs:export` al final; usa el Playwright de la raíz del repo.
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const DOCS = join(ROOT, "src/docs/mobile");
const { chromium } = createRequire(join(ROOT, "package.json"))("playwright");

/** El ancho de «Pruébalo», que es lo primero que se ve de una ficha. */
const WIDTH = 390;
const SCREEN = { width: 390, height: 640 };
const MAX_SCREEN_HEIGHT = 1600;
const WORKERS = 4;
/** Con más fallos que estos, algo está roto: mejor parar que esperar a todas. */
const MAX_MISSING = 12;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://x").pathname);
  if (path === "/host") return response.setHeader("content-type", "text/html").end("<!doctype html><body style='margin:0'>");
  const file = resolve(join(ROOT, "public", path));
  try {
    if (!file.startsWith(join(ROOT, "public/vaho-app")) || !statSync(file).isFile()) throw new Error("no está");
    response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream").setHeader("cache-control", "max-age=600").end(readFileSync(file));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const host = `http://127.0.0.1:${server.address().port}/host`;

const scenes = JSON.parse(readFileSync(join(DOCS, "nativeScenes.json"), "utf8"));
// Una ficha que en la app hace otra pieza (un diálogo es una hoja) tiene sus muestras aunque no esté entre las construidas.
const built = [...readFileSync(join(DOCS, "nativeImplementations.ts"), "utf8").matchAll(/^ {2}"?([a-z0-9-]+)"?: \{/gm)].map((match) => match[1]);
const ids = [...new Set([...built, ...Object.keys(scenes)])];
const scenesOf = (id) => Object.entries(scenes[id] ?? {}).flatMap(([section, list]) => list.filter((scene) => !scene.skip).map((scene) => `${section}.${scene.id}`));

/** Corre en la página: manda un mensaje a la app y espera a que diga cuánto mide lo nuevo, ya quieto. */
const measure = ({ message, width, screen }) =>
  new Promise((done) => {
    const frame = document.querySelector("iframe");
    frame.style.width = `${width}px`;
    frame.style.height = `${screen.height}px`;
    let size = null;
    let content = screen.height;
    let isOpen = false;
    let timer = setTimeout(finish, 1500);
    function finish() {
      removeEventListener("message", listen);
      done(size && (size.fullScreen || isOpen ? { height: content, width: screen.width, full: true } : size));
    }
    function listen({ data }) {
      // Volvió a empezar: lo que diga hasta que cargue es de antes.
      if (data.type === "vaho:lista") clearTimeout(timer);
      if (data.type === "vaho:alto") size = data;
      // Nace con una hoja o una pantalla abierta: en la doc ocupa un teléfono.
      if (data.type === "vaho:abierto") isOpen = data.open;
      if (data.type === "vaho:contenido" && size) content = Math.max(content, data.height);
      if (!size || !/alto|contenido|abierto/.test(data.type)) return;
      if (size.fullScreen || isOpen) frame.style.height = `${Math.min(1600, content)}px`;
      clearTimeout(timer);
      timer = setTimeout(finish, size.fullScreen || isOpen ? 300 : 120);
    }
    addEventListener("message", listen);
    frame.contentWindow.postMessage(message, location.origin);
  });

// Se cambia de muestra cientos de veces seguidas: sin esto, Chrome deja de atender los cambios de dirección.
const browser = await chromium.launch({ args: ["--disable-ipc-flooding-protection"] });
const sizes = {};
const missing = [];
const queue = [...ids];
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(host);
    await page.evaluate(
      ({ width, height }) =>
        new Promise((ready) => {
          addEventListener("message", ({ data }) => data.type === "vaho:lista" && ready());
          const frame = document.createElement("iframe");
          frame.style.cssText = `width:${width}px;height:${height}px;border:0`;
          frame.src = "/vaho-app/index.html?pieza=vaho-medir";
          document.body.append(frame);
        }),
      { width: WIDTH, height: SCREEN.height },
    );
    const save = (key, size, withWidth) => {
      if (!size) return missing.push(key);
      sizes[key] = withWidth || size.full ? [Math.min(size.height, MAX_SCREEN_HEIGHT), size.width] : [size.height];
    };
    while (queue.length && missing.length <= MAX_MISSING) {
      const id = queue.shift();
      const piece = await page.evaluate(measure, { message: { type: "vaho:pieza", piece: id }, width: WIDTH, screen: SCREEN });
      // Las que solo guardan sus muestras no tienen «Pruébalo» propio: no falta nada.
      if (piece || built.includes(id)) save(id, piece, false);
      for (const scene of scenesOf(id)) save(`${id}/${scene}`, await page.evaluate(measure, { message: { type: "vaho:escena", scene }, width: SCREEN.width, screen: SCREEN }), true);
    }
  }),
);
await browser.close();
server.close();
if (missing.length > MAX_MISSING) throw new Error(`La app no dice cuánto miden: ${missing.join(", ")}`);
const lines = Object.keys(sizes).sort().map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(sizes[key])}`);
writeFileSync(join(DOCS, "nativeSizes.json"), `{\n${lines.join(",\n")}\n}\n`);
console.log(`Medidas: ${lines.length}.${missing.length ? ` Sin medida: ${missing.join(", ")}` : ""}`);
