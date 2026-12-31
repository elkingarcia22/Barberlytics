/**
 * Una sola tanda grande de pruebas a la vez en este computador, sin importar desde qué copia
 * (worktree) se lance. El 2026-12-30 dos sesiones corrieron todo Vitest a la vez: el Mac se quedó
 * sin memoria y pruebas sanas fallaron por tiempo.
 *
 * El turno es un puerto local abierto, no un archivo: si la tanda muere o la cierran, el sistema
 * lo libera solo y no queda un turno fantasma.
 */
import net from "node:net";

export const TURN_PORT = 47195;
/** Hasta aquí es una prueba puntual del cambio en curso: pasa sin esperar. */
export const SMALL_RUN_FILES = 25;
const HOST = "127.0.0.1";
const GREETING = "vaho-test-turn";
const RETRY_MS = 2_000;
const MAX_WAIT_MS = 60 * 60_000;
const PROBE_TIMEOUT_MS = 2_000;

export const needsTurn = ({ files, watch }) => !watch && files > SMALL_RUN_FILES;

/** Abre el puerto y devuelve el servidor, o null si ya lo tiene otro. */
function tryListen(port, label) {
  return new Promise((resolve, reject) => {
    const greeting = JSON.stringify({ app: GREETING, label, pid: process.pid, since: Date.now() });
    const server = net.createServer((socket) => {
      socket.on("error", () => socket.destroy());
      socket.end(greeting);
    });
    server.once("error", (error) => (error.code === "EADDRINUSE" ? resolve(null) : reject(error)));
    server.listen({ port, host: HOST, exclusive: true }, () => {
      server.unref();
      resolve(server);
    });
  });
}

/** Quién tiene el turno: sus datos, "free" si ya nadie escucha, o null si el puerto es de otro programa. */
function readHolder(port) {
  return new Promise((resolve) => {
    let text = "";
    const socket = net.connect({ port, host: HOST });
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    // Con el Mac saturado el dueño puede tardar en contestar: sigue ocupado, no es otro programa.
    socket.setTimeout(PROBE_TIMEOUT_MS, () => finish({ label: "otra copia", pid: null, since: null }));
    socket.on("data", (chunk) => (text += chunk));
    socket.on("error", () => finish("free"));
    socket.on("end", () => {
      try {
        const data = JSON.parse(text);
        finish(data.app === GREETING ? data : null);
      } catch {
        finish(null);
      }
    });
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Espera el turno y devuelve la función que lo suelta. */
export async function takeTurn({ label, port = TURN_PORT, retryMs = RETRY_MS, maxWaitMs = MAX_WAIT_MS, log = console.log }) {
  const startedAt = Date.now();
  let announced = null;
  for (;;) {
    const server = await tryListen(port, label);
    if (server) {
      if (announced !== null) log("[turno] Me toca: empiezan las pruebas.");
      return () => new Promise((resolve) => server.close(() => resolve()));
    }
    const holder = await readHolder(port);
    if (holder === null) {
      log(`[turno] El puerto ${port} lo usa otro programa: corro sin turno.`);
      return async () => {};
    }
    if (Date.now() - startedAt >= maxWaitMs) throw new Error(`[turno] Esperé ${Math.round(maxWaitMs / 60_000)} min y otra tanda sigue corriendo. Revisa si se quedó pegada.`);
    if (holder !== "free" && holder.label !== announced) {
      announced = holder.label;
      log(`[turno] «${holder.label}» está corriendo sus pruebas${holder.pid ? ` (proceso ${holder.pid})` : ""}. Espero a que termine; no lances otra.`);
    }
    await sleep(retryMs);
  }
}
