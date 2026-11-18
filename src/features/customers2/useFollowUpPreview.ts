import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { firstName, messageKeyOf, senderFor, signerOf, tidyText } from "./followUpModel";
import { draftKeyOf, fillDraft } from "./followUpDraft";

const DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

/**
 * El mensaje que le llegaría a cada uno, tal como se lee en la vista previa (y tal como se guarda). Con `drafts`
 * (los borradores de IA por motivo, firma y hueco), usa el suyo; si no hay, la plantilla de siempre.
 */
export function usePreviewOf(data: FollowUpsResponse, nameOf: (id: string | null) => string | null, drafts: Readonly<Record<string, string>> = {}): (item: QueueItem) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (item) => {
    const sender = senderFor(data.rules, item);
    const values = { name: firstName(item.name), barber: signerOf(item, nameOf) ?? data.shopName, shop: data.shopName, day: item.offer ? formatDate(new Date(item.offer.start), DAY) : "" };
    const draft = drafts[draftKeyOf(item.reason, sender, item.offer !== null)];
    return tidyText(draft ? fillDraft(draft, values) : t(messageKeyOf(sender, item.reason), values));
  };
}
