import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { MESSAGE_KIND_KEYS } from "@/features/calendar/messages";
import type { CustomerDetail } from "@/features/customers/types";
import { REASON_KEYS } from "../bookModel";
import { OUTCOME_KEYS } from "../followUpModel";
import type { ClientFollowUp } from "../followUpTypes";
import { useClientFollowUpQuery } from "../queries";
import { InFavorCard, MembershipCard, WrittenCard } from "./LoyaltyCards";
import { useLoyaltyNumbers } from "./loyaltyNumbers";
import { FactCard, SummarySection, type SummaryTabLink } from "./summaryShared";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
const DAY_MS = 86_400_000;

/**
 * «Antes de escribirle» del Resumen, de Fidelidad y contacto, con las mismas tarjetas que Métricas: su membresía con
 * el anillo, lo que tiene a su favor, cuánto se le escribe (con si acepta promociones) y en qué va su seguimiento con
 * el último contacto. Sellos, tarjetas, referidos, privacidad y toda la línea de mensajes siguen allí.
 */
export function SummaryRelationship({ clientId, customer, showMoney, formatMoney, now, openTab }: { clientId: string; customer: CustomerDetail | undefined; showMoney: boolean; formatMoney: (value: number) => string; now: Date; openTab: SummaryTabLink }) {
  const t = useAppT();
  const numbers = useLoyaltyNumbers(clientId, customer);
  const followUp = useClientFollowUpQuery(clientId);

  return (
    <SummarySection title={t("book.v2.summary.contactTitle")} see="relacion" openTab={openTab}>
      {numbers ? (
        <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="profile-summary-contact">
          <FollowUpCard data={numbers.data} followUp={followUp.data} now={now} />
          <WrittenCard numbers={numbers} />
          <MembershipCard numbers={numbers} />
          <InFavorCard numbers={numbers} showMoney={showMoney} formatMoney={formatMoney} />
        </div>
      ) : (
        <Skeleton className="h-32 w-full rounded-2xl" />
      )}
    </SummarySection>
  );
}

/** En qué va su seguimiento (pausado, con llamada pendiente, abierto o fuera) y, en el pie, cuándo se le contactó por última vez. */
function FollowUpCard({ data, followUp, now }: { data: NonNullable<ReturnType<typeof useLoyaltyNumbers>>["data"]; followUp: ClientFollowUp | undefined; now: Date }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const open = followUp?.case ?? null;
  const relative = (iso: string) => {
    const days = Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS);
    return days <= 0 ? t("book.peek.today") : t("book.peek.ago", { count: days });
  };

  const lastMessage = [...data.messages].sort((a, b) => b.at.localeCompare(a.at))[0];
  const lastCall = [...(followUp?.contacts ?? [])].sort((a, b) => b.at.localeCompare(a.at))[0];
  const last =
    lastCall && (!lastMessage || lastCall.at > lastMessage.at)
      ? { at: lastCall.at, title: `${t("book.v2.loyalty.followUp")} · ${t(OUTCOME_KEYS[lastCall.outcome])}` }
      : lastMessage
        ? { at: lastMessage.at, title: t(MESSAGE_KIND_KEYS[lastMessage.kind]) }
        : null;

  const value = !open
    ? ""
    : open.pausedUntil
      ? t("book.profile.pausedUntil", { date: formatDate(new Date(open.pausedUntil), DAY) })
      : open.status === "calling"
        ? t("book.profile.calling")
        : open.reason
          ? t("book.v2.summary.followUpOpen", { reason: t(REASON_KEYS[open.reason]).toLocaleLowerCase() })
          : t("book.v2.summary.followUpOpenPlain");

  return (
    <FactCard
      label={t("book.v2.loyalty.followUp")}
      value={value}
      empty={t("book.v2.summary.followUpNone")}
      caption={last ? t("book.v2.summary.lastContactLine", { when: relative(last.at), what: last.title }) : t("book.v2.summary.neverContacted")}
      icon="notification"
      tone={open?.status === "calling" ? "warning" : "brand"}
    />
  );
}
