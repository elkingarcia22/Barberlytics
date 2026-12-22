import { fold } from "@/lib/help/text";
import type { ChatBackend, ChatMessage, ChatReply } from "./types";

/**
 * Respuestas de ejemplo mientras no hay un modelo detrás.
 *
 * No intenta parecer inteligente: enseña lo que el chat sabe hacer, con casos de barbería. Un
 * pedido abierto («prepárame un mensaje…») devuelve una pregunta con opciones para acotarlo; una
 * pregunta de datos («¿cuántos clientes nuevos…?») devuelve una tarjeta con fuentes y sugerencias.
 * Habla con la voz de Barberlytics (`/docs#/foundations/voice`): primera persona, la cifra y de
 * dónde sale, y lo siguiente que conviene hacer. Todo lo que aquí es un `if` mañana lo decide el modelo.
 */

export interface DemoBackendOptions {
  /** Cuánto tarda en «pensar», en ms. Con dos valores, un tiempo al azar entre ambos. */
  delay?: number | readonly [number, number];
}

const DEFAULT_DELAY: readonly [number, number] = [900, 1700];

interface Rule {
  test: RegExp;
  reply: (question: string, history: readonly ChatMessage[]) => ChatReply;
}

const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

/** La última pregunta con opciones que quedó respondida, si la hay. */
function answeredQuestion(history: readonly ChatMessage[]) {
  return [...history].reverse().find((message) => message.role === "agent" && message.question?.answer);
}

/** El pedido original: el último mensaje de la persona que no sea la respuesta a una pregunta con opciones. */
function originalRequest(history: readonly ChatMessage[]): string {
  const answers = new Set(history.filter((message) => message.role === "agent" && message.question?.answer).map((message) => message.question?.answer));
  return [...history].reverse().find((message) => message.role === "user" && !answers.has(message.text) && !/^\d+$/.test(message.text.trim()))?.text ?? "";
}

/** A quién se le manda un mensaje: cada grupo con cuántos clientes tiene en la demo. */
const AUDIENCES = [
  { label: "Los que no vuelven hace 45 días", count: 29 },
  { label: "Los nuevos de este mes", count: 38 },
  { label: "Los clientes de Mateo", count: 64 },
  { label: "Los que no vinieron", count: 4 },
  { label: "Toda la clientela", count: 412 },
] as const;

const AUDIENCE_QUESTION = {
  options: AUDIENCES.map((audience) => audience.label),
  otherPlaceholder: "Dime a quiénes",
} as const;

const RULES: readonly Rule[] = [
  {
    test: /no vin|inasist|falt|cancel/,
    reply: () => ({
      text: `**4 clientes no vinieron** esta semana: ${money.format(140_000)} en citas que no se cobraron. 3 de las 4 no estaban confirmadas.`,
      card: {
        kind: "metrics",
        items: [
          { label: "No vinieron", value: "4", delta: "+1 frente a la semana pasada", tone: "negative" },
          { label: "Sin confirmar", value: "3 de 4", tone: "neutral" },
          { label: "Sin cobrar", value: money.format(140_000), tone: "negative" },
        ],
      },
      sources: [{ label: "Agenda · esta semana", detail: "Calendario › Citas" }],
      followups: ["Confirmar las citas de mañana", "Ver quiénes fueron", "Recordar un día antes"],
    }),
  },
  {
    test: /hueco|libre|disponib|sabado/,
    reply: () => ({
      text: "El sábado quedan **5 huecos**, casi todos en la tarde. Daniela tiene 3 seguidos desde las 2:00 p. m.",
      card: {
        kind: "bars",
        title: "Huecos libres el sábado",
        rows: [
          { label: "Mañana", value: 1, display: "1" },
          { label: "Tarde", value: 4, display: "4" },
        ],
      },
      sources: [{ label: "Agenda · sábado", detail: "Calendario › Semana" }],
      followups: ["Ofrecerlos a quien no vuelve", "Ver la agenda de Daniela", "Abrir la lista de espera"],
    }),
  },
  {
    test: /mensaje|campan|promo|recordatorio|reactiv|escrib/,
    reply: (_question, history) => {
      const answered = answeredQuestion(history);
      if (!answered) {
        return {
          text: "Lo preparo. Para que le llegue a quien toca, dime a quiénes se lo mando:",
          question: AUDIENCE_QUESTION,
        };
      }
      const chosen = answered.question?.answer ?? "";
      const audience = AUDIENCES.find((item) => item.label === chosen);
      const who = audience ? `${audience.label.charAt(0).toLowerCase()}${audience.label.slice(1)} (${audience.count} clientes)` : `«${chosen}»`;
      return {
        text: `Listo: dejé en borrador un mensaje para **${who}**.\n\n> Hola, {nombre}. Hace rato no te vemos por la silla. Esta semana hay huecos con tu barbero: reserva en un minuto desde este enlace.\n\nNo se envía hasta que lo apruebes.`,
        sources: [{ label: "Plantilla: volver a la silla", detail: "Fidelización › Campañas" }],
        followups: ["Enviar el borrador", "Cambiar el texto", "Programarlo para el sábado"],
      };
    },
  },
  {
    test: /nuevo|vinieron|volv|segunda|clientes/,
    reply: () => ({
      text: "Esta semana vinieron **38 clientes nuevos** y 9 ya reservaron la segunda visita. ¿Les preparo un mensaje a los otros 29?",
      card: {
        kind: "bars",
        title: "Clientes nuevos por barbero",
        rows: [
          { label: "Mateo", value: 14, display: "14" },
          { label: "Daniela", value: 12, display: "12" },
          { label: "Andrés", value: 8, display: "8" },
          { label: "Camilo", value: 4, display: "4" },
        ],
      },
      sources: [
        { label: "Clientes nuevos · esta semana", detail: "Clientes › Retención" },
        { label: "Citas reservadas", detail: "Calendario" },
      ],
      followups: ["Preparar un mensaje a los 29", "Comparar con la semana pasada", "¿Quiénes son?"],
    }),
  },
];

const FALLBACK = (question: string): ChatReply => ({
  text: "Puedo ayudarte con eso. Para no suponer, dime por dónde empezamos:",
  question: {
    options: ["Ver cómo va hoy", "Preparar un mensaje", "Revisar quién no vino", "Solo explícamelo"],
    otherPlaceholder: `Cuéntame más sobre «${question.slice(0, 40)}${question.length > 40 ? "…" : ""}»`,
  },
});

/** `DOMException` no existe en la app. */
const abortError = (): Error => Object.assign(new Error("Aborted"), { name: "AbortError" });

function pickDelay(delay: DemoBackendOptions["delay"]): number {
  if (typeof delay === "number") return delay;
  const [min, max] = delay ?? DEFAULT_DELAY;
  return min + Math.random() * (max - min);
}

export function createDemoBackend(options: DemoBackendOptions = {}): ChatBackend {
  return {
    reply(question, history, signal) {
      return new Promise((resolve, reject) => {
        if (signal.aborted) return reject(abortError());
        const timer = setTimeout(() => {
          // Una respuesta a una pregunta con opciones se decide por el pedido original.
          const answered = answeredQuestion(history);
          const subject = answered ? `${originalRequest(history)} ${question}` : question;
          const folded = fold(subject);
          const rule = RULES.find((item) => item.test.test(folded));
          resolve({ ...(rule ? rule.reply(question, history) : FALLBACK(question)), via: "demo" });
        }, pickDelay(options.delay));
        signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(abortError());
        });
      });
    },
  };
}
