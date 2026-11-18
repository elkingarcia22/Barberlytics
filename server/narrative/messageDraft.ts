/**
 * Borradores de los mensajes de Seguimiento («Clientes 2»). Claude escribe UNA plantilla por motivo, con marcadores
 * (`{nombre}`, `{barbero}`, `{barberia}`, `{dia}`), y la app la rellena para cada cliente. Así ningún dato de un
 * cliente sale hacia Claude, y el servidor puede comprobar lo que vuelve: sin dígitos, sin enlaces, solo los
 * marcadores que tocan y con los que hacen falta. Si algo no cuadra, la app se queda con su plantilla.
 */

import type { NarrativeConfig } from "./narrative";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const MAX_OUTPUT_TOKENS = 300;
const MIN_TEXT = 20;
const MAX_TEXT = 320;
const MAX_EXAMPLE = 400;
const MAX_HINT = 160;

export const DRAFT_REASONS = ["slipping", "late", "noSecond", "lost", "unreliable", "birthday"] as const;
export type DraftReason = (typeof DRAFT_REASONS)[number];

export interface MessageDraftInput {
  locale: "es" | "en";
  reason: DraftReason;
  /** Quién firma: el barbero (en primera persona) o la barbería. */
  sender: "barber" | "shop";
  /** Si el mensaje ofrece un hueco concreto (`{dia}`). */
  offer: boolean;
  /** Lo que pasa con estos clientes, en palabras de la app («pasó su ventana y no tiene cita»). */
  hint: string;
  /** La plantilla de hoy, con los mismos marcadores: el tono que se busca. */
  example: string;
}

const oneLine = (value: unknown, max: number): string => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Los marcadores que puede usar el borrador: `{barbero}` solo si firma el barbero; `{dia}` solo si hay hueco. */
export function allowedPlaceholders(input: Pick<MessageDraftInput, "sender" | "offer">): readonly string[] {
  return ["nombre", "barberia", ...(input.sender === "barber" ? ["barbero"] : []), ...(input.offer ? ["dia"] : [])];
}

export function parseMessageDraftInput(body: unknown): MessageDraftInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const reason = DRAFT_REASONS.find((item) => item === input.reason);
  const sender = input.sender === "shop" ? "shop" : input.sender === "barber" ? "barber" : null;
  const hint = oneLine(input.hint, MAX_HINT);
  const example = oneLine(input.example, MAX_EXAMPLE);
  if (input.kind !== "message" || !reason || !sender || typeof input.offer !== "boolean" || !hint || !example) return null;
  return { locale: input.locale === "en" ? "en" : "es", reason, sender, offer: input.offer, hint, example };
}

/** Comprueba el borrador. Devuelve el texto limpio o `null` si no se puede usar. */
export function checkDraft(text: string, input: Pick<MessageDraftInput, "sender" | "offer">): string | null {
  const clean = text.replace(/\s+/g, " ").trim().replace(/^["«]|["»]$/g, "");
  if (clean.length < MIN_TEXT || clean.length > MAX_TEXT) return null;
  // Un número (un precio, un descuento, una hora) sería inventado; un enlace, también.
  if (/\d/.test(clean) || /https?:|www\./i.test(clean)) return null;
  const used = [...clean.matchAll(/\{([a-z]+)\}/g)].map((match) => match[1]);
  const allowed = allowedPlaceholders(input);
  if (used.some((key) => !allowed.includes(key))) return null;
  // Llaves sueltas o mal escritas («{Nombre}», «{ dia }») tampoco.
  if ((clean.match(/[{}]/g) ?? []).length !== used.length * 2) return null;
  if (!used.includes("nombre")) return null;
  if (input.offer && !used.includes("dia")) return null;
  return clean;
}

const SYSTEM = {
  es: [
    "Escribes mensajes de WhatsApp de una barbería a un cliente, en español de Colombia: cercanos, cortos (una o dos frases) y sin presión.",
    "Devuelve solo el texto del mensaje. Usa estos marcadores tal cual, entre llaves, y ningún otro: {nombre} (el nombre del cliente, obligatorio), {barberia} (el nombre de la barbería) y los que se indiquen.",
    "REGLAS: nunca escribas dígitos, precios, descuentos, horas ni fechas propias; no prometas nada que no esté en el ejemplo; sin enlaces, sin emojis, sin comillas, sin saludo formal ni firma con datos inventados.",
  ].join("\n"),
  en: [
    "You write WhatsApp messages from a barbershop to a client: warm, short (one or two sentences) and pressure-free.",
    "Return only the message text. Use these placeholders exactly, in braces, and no others: {nombre} (the client's name, required), {barberia} (the shop's name) and the ones listed.",
    "RULES: never write digits, prices, discounts, times or dates of your own; promise nothing the example doesn't; no links, emojis, quotes, formal greetings or invented signatures.",
  ].join("\n"),
};

export function draftPromptOf(input: MessageDraftInput): { system: string; user: string } {
  const extra = allowedPlaceholders(input).filter((key) => key !== "nombre" && key !== "barberia");
  const lines =
    input.locale === "en"
      ? [
          `Situation: ${input.hint}`,
          input.sender === "barber" ? "The barber signs, in first person ({barbero} is their name)." : "The shop signs, not a specific barber.",
          input.offer ? "The message offers a free slot: say it with {dia}." : "There is no specific slot to offer.",
          extra.length > 0 ? `Extra placeholders: ${extra.map((key) => `{${key}}`).join(", ")}.` : "No extra placeholders.",
          `Current message (keep its intent, write a fresh version): ${input.example}`,
        ]
      : [
          `Situación: ${input.hint}`,
          input.sender === "barber" ? "Firma el barbero, en primera persona ({barbero} es su nombre)." : "Firma la barbería, no un barbero en concreto.",
          input.offer ? "El mensaje ofrece un hueco libre: dilo con {dia}." : "No hay un hueco concreto que ofrecer.",
          extra.length > 0 ? `Marcadores extra: ${extra.map((key) => `{${key}}`).join(", ")}.` : "Sin marcadores extra.",
          `Mensaje de hoy (conserva su intención, escribe una versión nueva): ${input.example}`,
        ];
  return { system: SYSTEM[input.locale], user: lines.join("\n") };
}

type Fetcher = (url: string, init: RequestInit) => Promise<Response>;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function draftMessage(body: unknown, config: NarrativeConfig, fetcher: Fetcher = fetch): Promise<Response> {
  const input = parseMessageDraftInput(body);
  if (!input) return json(400, { code: "validation", message: "Borrador inválido." });
  if (!config.apiKey) return json(501, { code: "not_configured", message: "Sin clave de Claude: se queda la plantilla." });
  const { system, user } = draftPromptOf(input);
  try {
    const response = await fetcher(ANTHROPIC_URL, {
      method: "POST",
      headers: { "x-api-key": config.apiKey, "anthropic-version": ANTHROPIC_VERSION, "content-type": "application/json" },
      body: JSON.stringify({ model: config.model, max_tokens: MAX_OUTPUT_TOKENS, temperature: 0.7, system, messages: [{ role: "user", content: user }] }),
    });
    const data = (await response.json().catch(() => null)) as { model?: string; content?: { type: string; text?: string }[] } | null;
    if (!response.ok || !data) return json(502, { code: "provider_error", message: `Claude respondió ${response.status}.` });
    const text = checkDraft((data.content ?? []).filter((part) => part.type === "text").map((part) => part.text ?? "").join(""), input);
    if (!text) return json(502, { code: "unsafe_output", message: "El borrador no respetó las reglas." });
    return json(200, { text, model: data.model ?? config.model });
  } catch {
    return json(502, { code: "provider_error", message: "No se pudo hablar con Claude." });
  }
}
