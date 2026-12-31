import { isFromApp, jsonError, rateLimited, readJsonBody } from "../../http/request.js";
import { readQuestionsConfig } from "../../questions/config.js";
import { createQuestionsStore, questionSchema } from "../../questions/questions.js";

const PER_MINUTE = 10;
const MAX_BYTES = 2_000;

/** POST /api/feedback/search — guarda una pregunta que el buscador de la doc no supo contestar. La doc es pública: por eso el tope y el origen. */
export async function POST(request: Request): Promise<Response> {
  if (!isFromApp(request)) return jsonError(403, "forbidden", "Origen no permitido.");
  if (rateLimited(request, "search-questions", PER_MINUTE, 60_000)) return jsonError(429, "rate_limited", "Demasiadas preguntas seguidas. Espera un minuto.");
  const config = readQuestionsConfig();
  if (!config) return jsonError(503, "server", "La hoja de preguntas todavía no está configurada.");
  const parsed = questionSchema.safeParse(await readJsonBody(request, MAX_BYTES));
  if (!parsed.success) return jsonError(400, "invalid", "La pregunta no tiene el formato esperado.");
  try {
    await createQuestionsStore(config).add(parsed.data);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("[questions] no se pudo guardar", error);
    return jsonError(502, "upstream", "No se pudo guardar la pregunta.");
  }
}
