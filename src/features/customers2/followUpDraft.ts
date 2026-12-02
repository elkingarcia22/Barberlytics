import { serverFetch } from "@/lib/api/serverSession";
import type { FollowUpReasonId, FollowUpRulesInput, QueueItem } from "./followUpTypes";
import { senderFor } from "./followUpModel";

/**
 * Los borradores de IA de Seguimiento (server/narrative/messageDraft): una plantilla por motivo, quién firma y si
 * ofrece un hueco, escrita con marcadores. La app la rellena para cada cliente con sus datos; ninguno sale hacia
 * Claude. Sin clave, con error o si el borrador rompe una regla, se queda la plantilla de siempre.
 */

/** Los marcadores del borrador, con los que la plantilla de la app se manda como ejemplo. */
export const DRAFT_TOKENS = { name: "{nombre}", barber: "{barbero}", shop: "{barberia}", day: "{dia}" } as const;

export interface DraftGroup {
  key: string;
  reason: FollowUpReasonId;
  sender: FollowUpRulesInput["sender"];
  offer: boolean;
}

export const draftKeyOf = (reason: FollowUpReasonId, sender: FollowUpRulesInput["sender"], offer: boolean): string => `${reason}|${sender}|${offer ? "offer" : "none"}`;

/** Las plantillas distintas que pide una tanda: una por motivo, firma y hueco (no una por cliente). */
export function draftGroupsOf(rules: Pick<FollowUpRulesInput, "sender"> & Partial<Pick<FollowUpRulesInput, "plays">>, items: readonly QueueItem[]): DraftGroup[] {
  const groups = new Map<string, DraftGroup>();
  for (const item of items) {
    const sender = senderFor(rules, item);
    const offer = item.offer !== null;
    const key = draftKeyOf(item.reason, sender, offer);
    if (!groups.has(key)) groups.set(key, { key, reason: item.reason, sender, offer });
  }
  return [...groups.values()];
}

export interface DraftValues {
  name: string;
  barber: string;
  shop: string;
  day: string;
}

/** El borrador con los datos de un cliente. */
export const fillDraft = (template: string, values: DraftValues): string =>
  template.replaceAll(DRAFT_TOKENS.name, values.name).replaceAll(DRAFT_TOKENS.barber, values.barber).replaceAll(DRAFT_TOKENS.shop, values.shop).replaceAll(DRAFT_TOKENS.day, values.day);

export interface DraftRequest {
  locale: "es" | "en";
  group: DraftGroup;
  /** Lo que pasa con estos clientes («pasaron su ventana de volver»). */
  hint: string;
  /** La plantilla de hoy con los marcadores puestos. */
  example: string;
}

/** Pide un borrador; `null` si no hay IA o si no sirvió. Nunca lanza: la tanda sigue con su plantilla. */
export async function requestDraft({ locale, group, hint, example }: DraftRequest): Promise<string | null> {
  try {
    const response = await serverFetch("/api/narrative", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "message", locale, reason: group.reason, sender: group.sender, offer: group.offer, hint, example }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { text?: unknown };
    return typeof body.text === "string" && body.text.includes(DRAFT_TOKENS.name) ? body.text : null;
  } catch {
    return null;
  }
}
