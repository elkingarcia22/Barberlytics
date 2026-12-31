import { Mail } from "@/icons/glyphs/Mail";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { Phone } from "@/icons/glyphs/Phone";
import type { GlyphIcon } from "@/icons/glyphs";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem } from "@/components/data-display";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility/IconTile";
import { messageStatusKey } from "@/features/calendar/messages";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import type { CustomerMessage } from "@/features/customers/relationship";
import { useCompactViewport } from "@/lib/viewport";
import { CONTACT_CHANNEL_KEYS, CONTACT_TYPE_KEYS, type ContactChannel, type ContactEntry } from "../contactLog";
import { FOLLOW_UP_ACTION_KEYS, OUTCOME_KEYS } from "../followUpModel";

const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
const ICONS: Readonly<Record<ContactChannel, GlyphIcon>> = { whatsapp: MessageCircle, sms: MessageSquareText, email: Mail, call: Phone };

const hasFailed = (message: CustomerMessage): boolean => message.status === "failed" || message.delivery === "undelivered";
const statusTone = (message: CustomerMessage) => (hasFailed(message) ? "negative" : message.delivery === "delivered" ? "positive" : "neutral");

/** Un aviso o un contacto: qué fue, por dónde y a dónde, y en qué quedó. Si falló, el motivo va antes que el destino. */
export function ContactLogRow({ entry }: { entry: ContactEntry }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const compact = useCompactViewport();
  const Icon = ICONS[entry.channel];
  const message = entry.source === "message" ? entry.message : null;
  const contact = entry.source === "followUp" ? entry.contact : null;
  const failed = message !== null && hasFailed(message);
  const title = contact
    ? [t(CONTACT_TYPE_KEYS.followUp), t(OUTCOME_KEYS[contact.outcome]), contact.action && t(FOLLOW_UP_ACTION_KEYS[contact.action]), contact.auto && t("book.fu.plays.auto")]
    : [t(CONTACT_TYPE_KEYS[entry.type])];
  const destination = message?.to && (message.channel === "email" ? message.to : maskPhone(message.to));
  const detail = message
    ? [failed && (message.error?.replace(/\.$/, "") ?? t("book.v2.contacts.noReason")), destination, message.branchId && branchName(message.branchId), message.by]
    : [contact?.by, contact?.body];
  const description = [t(CONTACT_CHANNEL_KEYS[entry.channel]), ...detail].filter(Boolean).join(" · ");
  const when = formatDate(new Date(entry.at), DAY_TIME);

  return (
    <ListItem
      data-testid={`contact-${entry.source}`}
      leading={<IconTile size="md" tone={failed ? "negative" : message ? "neutral" : "primary"} icon={<Icon />} />}
      title={title.filter(Boolean).join(" · ")}
      // En pantalla chica la fecha baja aquí y el detalle pasa de renglón: al lado aplastaba el título y cortaba el motivo.
      description={compact ? <span className="whitespace-normal break-words lg:line-clamp-1">{`${description} · ${when}`}</span> : description}
      badge={message && <Badge variant={statusTone(message)}>{t(messageStatusKey(message))}</Badge>}
      meta={compact ? undefined : when}
    />
  );
}
