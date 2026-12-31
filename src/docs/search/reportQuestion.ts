import type { SearchReport } from "@/components/search";
import { MIN_QUESTION, scrubQuestion } from "./questionPrivacy";

const ENDPOINT = "/api/feedback/search";
const PHONE = "(max-width: 1023px)";

const sent = new Set<string>();
/** Sin la hoja configurada el servidor contesta 503: no se insiste hasta recargar. */
let isOff = false;

/** Guarda una pregunta que se quedó sin respuesta, sin decir quién la hizo. Si falla, nadie se entera: buscar no depende de esto. */
export function reportQuestion({ query, reason, shown }: SearchReport): void {
  const question = scrubQuestion(query);
  const key = `${reason}:${question.toLowerCase()}`;
  if (isOff || question.length < MIN_QUESTION || sent.has(key)) return;
  sent.add(key);
  const device = window.matchMedia(PHONE).matches ? "phone" : "desktop";
  fetch(ENDPOINT, { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ question, reason, shown, device }) }).then(
    (response) => {
      if (response.status === 503) isOff = true;
    },
    () => undefined
  );
}
