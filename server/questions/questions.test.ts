import { afterEach, describe, expect, test, vi } from "vitest";
import type { GoogleClient } from "../feedback/google.js";
import { POST } from "../routes/feedback/search.js";
import { readQuestionsConfig } from "./config.js";
import { COLUMNS, createQuestionsStore, questionSchema } from "./questions.js";

const NOW = Date.parse("2026-12-24T12:00:00Z");
const config = { googleServiceAccount: "{}", sheetId: "hoja" };

/** Una hoja en memoria que entiende solo lo que se le pide aquí. */
function fakeSheet(rows?: string[][]) {
  const state = { rows, inputs: [] as string[] };
  const json = async (url: string, init?: { method?: string; body?: unknown }) => {
    const path = decodeURIComponent(url);
    if (path.includes("?fields=")) return { sheets: state.rows ? [{ properties: { sheetId: 7, title: "Preguntas" } }] : [] };
    if (path.endsWith(":batchUpdate")) {
      for (const request of (init?.body as { requests: { addSheet?: unknown; deleteDimension?: { range: { startIndex: number } } }[] }).requests) {
        if (request.addSheet) state.rows = [];
        if (request.deleteDimension) state.rows?.splice(request.deleteDimension.range.startIndex, 1);
      }
      return {};
    }
    if (init?.body) {
      state.inputs.push(new URL(url).searchParams.get("valueInputOption") ?? "");
      state.rows?.push(...(init.body as { values: string[][] }).values);
      return {};
    }
    return { values: state.rows?.map((row) => row.slice(0, 1)) };
  };
  return { state, store: createQuestionsStore(config, { now: () => NOW, client: { json } as unknown as GoogleClient }) };
}

describe("la hoja de preguntas", () => {
  test("la primera vez agrega la pestaña con su cabecera, y todo entra como texto", async () => {
    const { state, store } = fakeSheet();
    await store.add({ question: "=IMPORTDATA(1)", reason: "unanswered", device: "phone" });
    expect(state.rows).toEqual([[...COLUMNS], ["2026-12-24T12:00:00.000Z", "=IMPORTDATA(1)", "Sin respuesta", "", "Celular"]]);
    expect(state.inputs).toEqual(["RAW", "RAW"]);
  });

  test("borra solo las filas viejas; las que alguien editó se quedan", async () => {
    const { state, store } = fakeSheet([["fecha"], ["2026-09-01T00:00:00Z"], ["2026-12-01T00:00:00Z"], ["una nota"], ["2026-08-01T00:00:00Z"]]);
    expect(await store.prune()).toBe(2);
    expect(state.rows).toEqual([["fecha"], ["2026-12-01T00:00:00Z"], ["una nota"]]);
  });
});

test("el servidor quita correos, enlaces y teléfonos aunque lleguen", () => {
  const read = (question: string) => questionSchema.parse({ question, reason: "unanswered", device: "desktop" }).question;
  expect(read("como escribo a ana@correo.com o al +57 300 123 4567")).toBe("como escribo a [correo] o al [número]");
  expect(read("abrir https://app.com/?token=abc")).toBe("abrir [enlace]");
  expect(read("sombra de 24 px y z-50 #0C5BEF")).toBe("sombra de 24 px y z-50 #0C5BEF");
});

describe("POST /api/feedback/search", () => {
  afterEach(() => vi.unstubAllEnvs());
  const call = (headers: Record<string, string>, body: unknown = { question: "como hago un holograma", reason: "unanswered", device: "phone" }) =>
    POST(new Request("https://app.test/api/feedback/search", { method: "POST", headers, body: JSON.stringify(body) }));
  const own = (ip: string) => ({ origin: "https://app.test", "x-forwarded-for": ip });

  test("solo desde la app", async () => {
    expect((await call({})).status).toBe(403);
    expect((await call({ origin: "https://otro.test" })).status).toBe(403);
  });

  test("sin configurar contesta 503, y sin quien borre lo viejo tampoco guarda", async () => {
    vi.stubEnv("SEARCH_QUESTIONS_SHEET_ID", "");
    expect((await call(own("1.1.1.1"))).status).toBe(503);
    expect(readQuestionsConfig({ GOOGLE_SERVICE_ACCOUNT_JSON: "{}", SEARCH_QUESTIONS_SHEET_ID: "x" })).toBeNull();
    expect(readQuestionsConfig({ GOOGLE_SERVICE_ACCOUNT_JSON: "{}", SEARCH_QUESTIONS_SHEET_ID: "x", CRON_SECRET: "s" })).not.toBeNull();
  });

  test("rechaza lo que no es una pregunta y no cuenta por qué falló Google", async () => {
    vi.stubEnv("SEARCH_QUESTIONS_SHEET_ID", "x");
    vi.stubEnv("CRON_SECRET", "s");
    vi.stubEnv("GOOGLE_SERVICE_ACCOUNT_JSON", "roto");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await call(own("2.2.2.2"), { question: "a" })).status).toBe(400);
    const failed = await call(own("2.2.2.2"));
    expect(failed.status).toBe(502);
    expect(await failed.text()).not.toContain("SERVICE_ACCOUNT");
  });

  test("tiene un tope por minuto", async () => {
    vi.stubEnv("SEARCH_QUESTIONS_SHEET_ID", "");
    for (let index = 0; index < 10; index += 1) await call(own("3.3.3.3"));
    expect((await call(own("3.3.3.3"))).status).toBe(429);
  });
});
