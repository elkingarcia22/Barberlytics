import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { baseMessageOf, expiringLabel, firstName, messageKeyOf, milestoneLabel, senderFor, signerOf, tidyText } from "./followUpModel";
import { draftKeyOf, fillDraft } from "./followUpDraft";
import { isPlayReason, offerFor, playOf } from "@/features/customers/engine";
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
    // El texto que escribió la barbería para el motivo manda; si no hay, el borrador de IA o el de siempre.
    const action = basePlay?.action;
    const base = basePlay?.message ? baseMessageOf(t, basePlay.message, sender, item.reason, values) : draft && action !== "askWhy" ? fillDraft(draft, values) : t(messageKeyOf(sender, item.reason, action), values);
    const play = basePlay ? offerFor(basePlay, item.attempts) : null;
    const extra = lineOf(play);
    // Quien ya pregunta qué pasó no necesita además la salida de «aún no».
    const context = isPlayReason(item.reason) && play?.askContext && play.action !== "askWhy" ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
    return tidyText([base, extra, context].filter(Boolean).join(" "));
  };
}
