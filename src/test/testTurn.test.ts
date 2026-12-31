import net from "node:net";
import { expect, it } from "vitest";
import { needsTurn, SMALL_RUN_FILES, takeTurn } from "../../scripts/lib/testTurn.mjs";

/** Un puerto libre, para no pelear con el turno de verdad (esta misma tanda lo tiene). */
async function freePort(): Promise<number> {
  const server = net.createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as net.AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

it("solo hacen fila las tandas grandes que terminan solas", () => {
  expect(needsTurn({ files: SMALL_RUN_FILES, watch: false })).toBe(false);
  expect(needsTurn({ files: SMALL_RUN_FILES + 1, watch: false })).toBe(true);
  expect(needsTurn({ files: 500, watch: true })).toBe(false);
});

it("la segunda tanda espera a que la primera suelte el turno y dice a quién espera", async () => {
  const port = await freePort();
  const messages: string[] = [];
  const release = await takeTurn({ label: "copia-a", port });
  let hasTurn = false;
  const second = takeTurn({ label: "copia-b", port, retryMs: 10, log: (message) => messages.push(message) }).then((free) => {
    hasTurn = true;
    return free;
  });

  await expect.poll(() => messages.length).toBe(1);
  expect(messages[0]).toContain("copia-a");
  expect(hasTurn).toBe(false);

  await release();
  await (await second)();
  expect(hasTurn).toBe(true);
});

it("si la espera se alarga demasiado, falla con un mensaje claro", async () => {
  const port = await freePort();
  const release = await takeTurn({ label: "pegada", port });
  await expect(takeTurn({ label: "otra", port, retryMs: 5, maxWaitMs: 20, log: () => {} })).rejects.toThrow("sigue corriendo");
  await release();
});

it("si el puerto es de otro programa, corre sin turno en vez de esperar para siempre", async () => {
  const other = net.createServer((socket) => socket.end("hola"));
  await new Promise<void>((resolve) => other.listen(0, "127.0.0.1", resolve));
  const messages: string[] = [];
  const release = await takeTurn({ label: "copia", port: (other.address() as net.AddressInfo).port, log: (message) => messages.push(message) });
  expect(messages[0]).toContain("otro programa");
  await release();
  await new Promise((resolve) => other.close(resolve));
});
