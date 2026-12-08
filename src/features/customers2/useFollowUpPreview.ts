import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { contextLineOf, expiringLabel, firstName, messageTemplateOf, milestoneLabel, renderMessage, senderFor, signerOf, tidyText } from "./followUpModel";
import { draftKeyOf, fillDraft } from "./followUpDraft";
import { isPlayReason, offerActionOf, offerFor, playOf } from "@/features/customers/engine";
import { usePlayLine } from "./useFollowUpGift";

const EXPIRY_DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };
const DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

/**
 * El mensaje que le llegaría a cada uno, tal como se lee en la vista previa (y tal como se guarda). Con `drafts`
 * (los borradores de IA por motivo, firma y hueco), usa el suyo; si no hay, la plantilla de siempre. Detrás va lo
 * que dice la regla de su motivo: el descuento o lo que se regala, y la pregunta de si se está dejando crecer el
 * pelo o anda de viaje.
 */
export function usePreviewOf(data: FollowUpsResponse, nameOf: (id: string | null) => string | null, drafts: Readonly<Record<string, string>> = {}): (item: QueueItem) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  const lineOf = usePlayLine();
  return (item) => {
    const sender = senderFor(data.rules, item);
    const values = { name: firstName(item.name), barber: signerOf(item, nameOf) ?? data.shopName, shop: data.shopName, day: item.offer ? formatDate(new Date(item.offer.start), DAY) : "", time: milestoneLabel(t, item.milestoneMonths ?? 12), count: item.completedVisits, what: item.expiring ? expiringLabel(t, item.expiring) : "", date: item.expiring ? formatDate(new Date(item.expiring.expiresAt), EXPIRY_DAY) : "" };
    const draft = drafts[draftKeyOf(item.reason, sender, item.offer !== null)];
    // El mensaje del intento: si ya se le escribió sin respuesta, lleva la oferta del escalón que toca.
    const basePlay = playOf(data.rules, item.reason);
    const play = basePlay ? offerFor(basePlay, item.attempts) : null;
    const offerLine = play && offerActionOf(play.action) ? lineOf(play) : null;
    // Sin texto propio, el borrador de IA (si hay) con lo que lleva y la salida de «aún no» detrás.
    if (!basePlay?.message && draft && play?.action !== "askWhy") {
      const context = isPlayReason(item.reason) && play?.askContext ? contextLineOf(t, sender) : null;
      return tidyText([fillDraft(draft, values), offerLine, context].filter(Boolean).join(" "));
    }
    // El mensaje entero (el propio o el de siempre) con sus campos, {oferta} incluido.
    return renderMessage(messageTemplateOf(t, sender, item.reason, play), values, offerLine);
  };
}
