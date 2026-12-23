#!/usr/bin/env node
/**
 * El backend de demo de la web, por red: los mismos manejadores y la misma barbería que el 5195
 * (`src/mocks`), servidos en Node para que la app hable con una API de verdad. No va dentro de la app.
 *
 *   npm run api              # http://localhost:8790/api
 *   PORT=8791 npm run api
 *
 * Escucha en toda la red local, como Metro, para que llegue el teléfono. Solo hay datos inventados y el
 * estado vive en memoria: al reiniciarlo hay que volver a entrar.
 */
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const PORT = Number(process.env.PORT ?? 8790);
const MAX_BODY_BYTES = 12 * 1024 * 1024;
// Vite y MSW son los de la web.
const require = createRequire(join(ROOT, "package.json"));
const { build } = await import(pathToFileURL(join(dirname(require.resolve("vite/package.json")), "dist/node/index.js")).href);

// Se junta en un par de archivos y se carga de ahí: uno a uno son cientos, y con el equipo cargado no terminaba de abrir.
// Va dentro del repo para que encuentre las librerías de la web; cada puerto tiene la suya.
const OUT = join(ROOT, `node_modules/.cache/vaho-api-${PORT}`);
process.env.NODE_ENV ??= "development";
await build({
  root: ROOT,
  configFile: false,
  mode: "development",
  logLevel: "error",
  publicDir: false,
  resolve: { alias: { "@": join(ROOT, "src") } },
  build: {
    ssr: true,
    outDir: OUT,
    emptyOutDir: true,
    minify: false,
    rollupOptions: {
      input: { handlers: join(ROOT, "src/mocks/handlers.ts"), demoQueue: join(ROOT, "src/mocks/frontDesk/demoQueue.ts") },
      output: { entryFileNames: "[name].mjs", chunkFileNames: "[name].mjs" },
    },
  },
});
const load = (file) => import(pathToFileURL(file).href);
const [{ handlers }, { enableDemoQueue }, { getResponse }] = await Promise.all([
  load(join(OUT, "handlers.mjs")),
  load(join(OUT, "demoQueue.mjs")),
  load(join(dirname(require.resolve("msw/package.json")), "lib/core/index.mjs")),
]);
enableDemoQueue();

/** La app en el navegador (Expo para web) está en otro puerto: solo se admite este mismo equipo. */
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const corsFor = (origin) =>
  origin && LOCAL_ORIGIN.test(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, X-Step-Up, X-View-As, Idempotency-Key", "Access-Control-Expose-Headers": "Idempotency-Replayed", "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE", Vary: "Origin" }
    : {};

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const sendJson = (res, status, body, headers) => res.writeHead(status, { ...headers, "Content-Type": "application/json" }).end(JSON.stringify(body));

const server = createServer(async (req, res) => {
  const cors = corsFor(req.headers.origin);
  if (req.method === "OPTIONS") return res.writeHead(204, cors).end();
  try {
    const body = await readBody(req);
    if (body === null) return sendJson(res, 413, { code: "validation", message: "Eso pesa demasiado." }, cors);
    const hasBody = req.method !== "GET" && req.method !== "HEAD" && body.length > 0;
    const headers = Object.entries(req.headers).filter(([, value]) => typeof value === "string");
    const request = new Request(`http://localhost:${PORT}${req.url}`, { method: req.method, headers, body: hasBody ? body : undefined });
    const response = await getResponse(handlers, request);
    if (!response) return sendJson(res, 404, { code: "not_found", message: "Esa dirección no existe." }, cors);
    res.writeHead(response.status, { ...Object.fromEntries(response.headers), ...cors });
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(req.method, req.url, error);
    sendJson(res, 500, { code: "server", message: "El backend de demo falló. Mira su consola." }, cors);
  }
});
server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `El puerto ${PORT} está ocupado: ya hay otro \`npm run api\`.` : error);
  process.exit(1);
});
server.listen(PORT, () => console.log(`Backend de demo en http://localhost:${PORT}/api`));
