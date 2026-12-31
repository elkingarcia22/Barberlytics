import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createAttempts, IDEMPOTENCY_HEADER, REPLAYED_HEADER, type AttemptStore } from "./attempts";
import { createApiClient } from "./client";

const reply = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
const MONEY = { idempotent: true };

function clientWith(...answers: (() => Promise<Response>)[]) {
  const keys: (string | undefined)[] = [];
  const fetchImpl = vi.fn(async (_url: unknown, init?: RequestInit) => {
    keys.push((init?.headers as Record<string, string>)[IDEMPOTENCY_HEADER]);
    return answers[keys.length - 1]();
  });
  return { keys, client: createApiClient({ baseUrl: "/api", fetchImpl: fetchImpl as typeof fetch }) };
}

const ok = () => Promise.resolve(reply({ id: "sale_1" }));
const offline = () => Promise.reject(new TypeError("Failed to fetch"));
/** El servidor contestó que sí, pero la respuesta se cortó a medio camino. */
const cutMidway = () => Promise.resolve(new Response(new ReadableStream({ start: (stream) => stream.error(new TypeError("network connection lost")) }), { status: 201, headers: { "Content-Type": "application/json" } }));
const replayed = () => Promise.resolve(reply({ id: "sale_1" }, 201, { [REPLAYED_HEADER]: "true" }));

describe("envíos que no se repiten", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  test("sin `idempotent` no sale ninguna clave", async () => {
    const { client, keys } = clientWith(ok);
    await client.post("/users", {});
    expect(keys).toEqual([undefined]);
  });

  test("dos ventas que salen bien llevan claves distintas", async () => {
    const { client, keys } = clientWith(ok, ok);
    await client.post("/sales", {}, MONEY);
    await client.post("/sales", {}, MONEY);
    expect(keys[0]).toBeTruthy();
    expect(keys[1]).not.toBe(keys[0]);
  });

  test("sin respuesta, el reintento repite la clave; el envío siguiente ya no", async () => {
    const { client, keys } = clientWith(offline, replayed, ok);
    await expect(client.post("/sales", {}, MONEY)).rejects.toMatchObject({ code: "network" });
    await expect(client.post("/sales", {}, MONEY)).resolves.toEqual({ id: "sale_1" });
    await client.post("/sales", {}, MONEY);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  test("un fallo del servidor también deja la duda", async () => {
    const { client, keys } = clientWith(() => Promise.resolve(reply({}, 502)), ok);
    await expect(client.post("/sales", {}, MONEY)).rejects.toMatchObject({ code: "server" });
    await client.post("/sales", {}, MONEY);
    expect(keys[1]).toBe(keys[0]);
  });

  test("la clave de una dirección no pasa a otra", async () => {
    const { client, keys } = clientWith(offline, ok);
    await client.post("/sales", {}, MONEY).catch(() => undefined);
    await client.post("/register/movements", {}, MONEY);
    expect(keys[1]).not.toBe(keys[0]);
  });

  test("pasado un minuto avisa de que lo anterior se guardó, y el siguiente sí es nuevo", async () => {
    const { client, keys } = clientWith(offline, replayed, ok);
    await client.post("/sales", {}, MONEY).catch(() => undefined);
    vi.advanceTimersByTime(61_000);
    await expect(client.post("/sales", {}, MONEY)).rejects.toMatchObject({ code: "already_saved" });
    await expect(client.post("/sales", {}, MONEY)).resolves.toEqual({ id: "sale_1" });
    expect(keys[2]).not.toBe(keys[0]);
  });

  test("si el servidor dice que ya guardó otra cosa, la clave se suelta", async () => {
    const { client, keys } = clientWith(offline, () => Promise.resolve(reply({ code: "already_saved", message: "" }, 409)), ok);
    await client.post("/sales", { qty: 1 }, MONEY).catch(() => undefined);
    await expect(client.post("/sales", { qty: 2 }, MONEY)).rejects.toMatchObject({ code: "already_saved" });
    await client.post("/sales", { qty: 2 }, MONEY);
    expect(keys[2]).not.toBe(keys[0]);
  });

  test("si la respuesta se corta a la mitad, el reintento repite la clave", async () => {
    const { client, keys } = clientWith(cutMidway, replayed);
    await expect(client.post("/sales", {}, MONEY)).rejects.toMatchObject({ code: "network" });
    await expect(client.post("/sales", {}, MONEY)).resolves.toEqual({ id: "sale_1" });
    expect(keys[1]).toBe(keys[0]);
  });

  test("si el cuerpo no llega nunca, vence el tiempo y el reintento repite la clave", async () => {
    const keys: string[] = [];
    const fetchImpl = vi.fn(async (_url: unknown, init?: RequestInit) => {
      keys.push((init?.headers as Record<string, string>)[IDEMPOTENCY_HEADER]);
      if (keys.length > 1) return reply({ id: "sale_1" });
      const body = new ReadableStream({ start: (stream) => init?.signal?.addEventListener("abort", () => stream.error(new Error("abortada"))) });
      return new Response(body, { status: 201, headers: { "Content-Type": "application/json" } });
    });
    const client = createApiClient({ baseUrl: "/api", fetchImpl: fetchImpl as typeof fetch });
    const first = expect(client.post("/sales", {}, MONEY)).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(15_001);
    await first;
    await client.post("/sales", {}, MONEY);
    expect(keys[1]).toBe(keys[0]);
  });
});

describe("la clave aguanta un cierre de la app", () => {
  const disk = (initial: string | null = null) => {
    const state = { value: initial };
    return { state, store: { read: async () => state.value, write: async (value: string) => void (state.value = value) } satisfies AttemptStore };
  };
  const sale = (once: ReturnType<typeof createAttempts>, keys: string[], answer: () => Promise<unknown>) =>
    once("POST /sales", ({ headers }) => {
      keys.push(headers[IDEMPOTENCY_HEADER]);
      return answer();
    });
  const never = () => new Promise<never>(() => undefined);
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  test("se guarda antes de enviar y la app siguiente la repite", async () => {
    const { store } = disk();
    const keys: string[] = [];
    void sale(createAttempts(Date.now, store), keys, never);
    await flush();
    await sale(createAttempts(Date.now, store), keys, async () => "ok");
    expect(keys).toHaveLength(2);
    expect(keys[1]).toBe(keys[0]);
  });

  test("lo que salió bien no deja clave", async () => {
    const { store, state } = disk();
    await sale(createAttempts(Date.now, store), [], async () => "ok");
    expect(state.value).toBe("{}");
  });

  test("una clave de hace más de un día no se repite", async () => {
    const { store } = disk(JSON.stringify({ "POST /sales": { key: "vieja", failedAt: Date.now() - 25 * 60 * 60_000 } }));
    const keys: string[] = [];
    await sale(createAttempts(Date.now, store), keys, async () => "ok");
    expect(keys[0]).not.toBe("vieja");
  });

  test("con el disco dañado o sin poder escribir, se envía igual", async () => {
    const broken: AttemptStore = { read: async () => "{no es json", write: () => Promise.reject(new Error("lleno")) };
    await expect(sale(createAttempts(Date.now, broken), [], async () => "ok")).resolves.toBe("ok");
  });
});
