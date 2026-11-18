import { readJsonBody } from "../../server/http/request.js";
import { guardPaid } from "../../server/auth/guard.js";
import { narrate, readNarrativeConfig } from "../../server/narrative/narrative.js";
import { draftMessage } from "../../server/narrative/messageDraft.js";

/**
 * POST /api/narrative — `{ kind: "week" | "pay" | "client", locale, facts }` → `{ text, model }`. Claude redacta
 * con marcadores y el servidor pone las cifras (ver server/narrative). Con sesión del equipo y cupo
 * por sesión (un resumen al abrir Métricas, alguno de «Mi pago», la ficha de Clientes 2 y los borradores de
 * Seguimiento, `server/narrative/messageDraft`). Sin clave responde 501 y la app
 * muestra su resumen automático.
 */
export async function POST(request: Request): Promise<Response> {
  const session = guardPaid(request, { name: "narrative", quota: { perMinute: 10, perDay: 100 }, ipPerMinute: 30 });
  if (session instanceof Response) return session;
  const body = await readJsonBody(request);
  // `{ kind: "message", reason, sender, offer, hint, example }`: una plantilla de Seguimiento con marcadores.
  if (body && typeof body === "object" && (body as { kind?: unknown }).kind === "message") return draftMessage(body, readNarrativeConfig());
  return narrate(body, readNarrativeConfig());
}
