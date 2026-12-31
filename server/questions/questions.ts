import { z } from "zod";
import { MAX_QUESTION, MIN_QUESTION, scrubQuestion } from "../../src/docs/search/questionPrivacy.js";
import { createGoogleClient, parseServiceAccount, type GoogleClient } from "../feedback/google.js";
import type { QuestionsConfig } from "./config.js";

/**
 * Las preguntas que el buscador de la doc no supo contestar, una fila por pregunta en una hoja de Google.
 * No se guarda quién preguntó. No hay forma de leerlas desde fuera: se abren en la propia hoja.
 */
export const TAB = "Preguntas";
export const COLUMNS = ["fecha", "pregunta", "motivo", "se_mostro", "dispositivo"] as const;

const SHEETS = "https://sheets.googleapis.com/v4/spreadsheets";
const DAY_MS = 86_400_000;
/** Ninguna fila pasa de 90 días: la limpieza corre cada semana, así que se borra desde los 83. */
export const KEEP_DAYS = 83;

const REASON = { unanswered: "Sin respuesta", unhelpful: "No me sirvió" } as const;
const DEVICE = { phone: "Celular", desktop: "Computador" } as const;

export const questionSchema = z.object({
  question: z.string().max(MAX_QUESTION * 2).transform(scrubQuestion).pipe(z.string().min(MIN_QUESTION)),
  reason: z.enum(["unanswered", "unhelpful"]),
  shown: z.string().max(MAX_QUESTION * 2).transform(scrubQuestion).optional(),
  device: z.enum(["phone", "desktop"]),
});
export type Question = z.infer<typeof questionSchema>;

interface Tab {
  sheetId: number;
  title: string;
}

export interface QuestionsStore {
  add(question: Question): Promise<void>;
  /** Borra las filas viejas y dice cuántas. */
  prune(): Promise<number>;
}

export function createQuestionsStore(config: QuestionsConfig, options: { fetchImpl?: typeof fetch; now?: () => number; client?: GoogleClient } = {}): QuestionsStore {
  const client = options.client ?? createGoogleClient(parseServiceAccount(config.googleServiceAccount), { fetchImpl: options.fetchImpl });
  const now = options.now ?? Date.now;
  const base = `${SHEETS}/${config.sheetId}`;
  const values = (range: string) => `${base}/values/${encodeURIComponent(`${TAB}!${range}`)}`;

  const findTab = async (): Promise<number | undefined> => {
    const meta = await client.json<{ sheets?: { properties: Tab }[] }>(`${base}?fields=sheets.properties(sheetId,title)`);
    return meta.sheets?.find(({ properties }) => properties.title === TAB)?.properties.sheetId;
  };

  /** La primera vez agrega la pestaña y su cabecera, sin tocar lo que ya tenga la hoja. */
  const ensureTab = async () => {
    if ((await findTab()) !== undefined) return;
    await client.json(`${base}:batchUpdate`, { body: { requests: [{ addSheet: { properties: { title: TAB, gridProperties: { frozenRowCount: 1 } } } }] } });
    await client.json(`${values("A1")}?valueInputOption=RAW`, { method: "PUT", body: { values: [[...COLUMNS]] } });
  };

  return {
    async add({ question, reason, shown, device }) {
      await ensureTab();
      // RAW: lo que empiece por «=» se guarda como texto y no como fórmula.
      await client.json(`${values("A:E")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
        body: { values: [[new Date(now()).toISOString(), question, REASON[reason], shown ?? "", DEVICE[device]]] },
      });
    },
    async prune() {
      const sheetId = await findTab();
      if (sheetId === undefined) return 0;
      const { values: rows = [] } = await client.json<{ values?: string[][] }>(values("A:A"));
      const limit = now() - KEEP_DAYS * DAY_MS;
      // De abajo hacia arriba: borrar una no corre las que faltan. Una fecha que no se entiende (alguien la editó) no se toca.
      const old = rows.flatMap(([date], index) => (index > 0 && Date.parse(date ?? "") < limit ? [index] : [])).reverse();
      if (old.length > 0) {
        await client.json(`${base}:batchUpdate`, {
          body: { requests: old.map((index) => ({ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: index, endIndex: index + 1 } } })) },
        });
      }
      return old.length;
    },
  };
}

/** Para el cron: limpiar no puede tumbar lo que va después. */
export async function pruneQuestions(config: QuestionsConfig | null): Promise<void> {
  if (!config) return;
  try {
    await createQuestionsStore(config).prune();
  } catch (error) {
    console.error("[questions] no se pudieron borrar las filas viejas", error);
  }
}
