import { HttpResponse, type DefaultBodyType, type HttpResponseResolver, type PathParams } from "msw";
import { IDEMPOTENCY_HEADER, REPLAYED_HEADER } from "@/lib/api/attempts";
import { sessionOf } from "./session";

/**
 * Lo que no se puede guardar dos veces: con la misma clave, el servidor contesta lo que ya guardó
 * (docs/API_CONTRACT.md, «Envíos que no se repiten»). La clave es de quien la manda y vale un día.
 */
const KEEP_MS = 24 * 60 * 60 * 1000;

interface SavedAnswer {
  signature: string;
  at: number;
  answer: Promise<Response>;
}

const saved = new Map<string, SavedAnswer>();

const ownerOf = (request: Request): string => sessionOf(request)?.account.user.id ?? request.headers.get("authorization") ?? "";

function forgetOld(): void {
  const limit = Date.now() - KEEP_MS;
  for (const [id, item] of saved) if (item.at < limit) saved.delete(id);
}

function replayOf(answer: Response): Response {
  const headers = new Headers(answer.headers);
  headers.set(REPLAYED_HEADER, "true");
  return new HttpResponse(answer.clone().body, { status: answer.status, headers });
}

/** Envuelve un manejador: sin clave en la petición, funciona como siempre. */
export function idempotent<Params extends PathParams>(resolver: HttpResponseResolver<Params>): HttpResponseResolver<Params> {
  return async (info) => {
    const { request } = info;
    const key = request.headers.get(IDEMPOTENCY_HEADER);
    if (!key) return resolver(info);
    forgetOld();
    const id = `${ownerOf(request)}|${key}`;
    const signature = `${new URL(request.url).pathname}\n${await request.clone().text()}`;
    const known = saved.get(id);
    if (known) {
      // El primero puede seguir en curso: se espera su respuesta. Si no guardó nada, se devuelve tal cual.
      const answer = await known.answer;
      if (!answer.ok) return answer.clone();
      if (known.signature !== signature) return HttpResponse.json({ code: "already_saved", message: "" }, { status: 409 });
      return replayOf(answer);
    }
    const answer = Promise.resolve(resolver(info)).then((response) => response as Response);
    saved.set(id, { signature, at: Date.now(), answer });
    try {
      const response = await answer;
      // Un rechazo no guardó nada: la clave queda libre para el envío corregido.
      if (!response.ok) saved.delete(id);
      return response.clone() as HttpResponse<DefaultBodyType>;
    } catch (error) {
      saved.delete(id);
      throw error;
    }
  };
}
