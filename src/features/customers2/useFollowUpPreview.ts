import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { firstName, messageKeyOf, senderFor, signerOf, tidyText } from "./followUpModel";

const DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

/** El mensaje que le llegaría a cada uno, tal como se lee en la vista previa (y tal como se guarda). */
export function usePreviewOf(data: FollowUpsResponse, nameOf: (id: string | null) => string | null): (item: QueueItem) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (item) =>
    tidyText(t(messageKeyOf(senderFor(data.rules, item), item.reason), {
      name: firstName(item.name),
      barber: signerOf(item, nameOf) ?? data.shopName,
      shop: data.shopName,
      day: item.offer ? formatDate(new Date(item.offer.start), DAY) : "",
    }));
}
