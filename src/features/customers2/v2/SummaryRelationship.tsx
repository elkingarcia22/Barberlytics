import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { InfoCardSkeleton } from "../loadingSilhouettes";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { MESSAGE_KIND_KEYS } from "@/features/calendar/messages";
import { useCustomerRelationship, type CustomerRelationship } from "@/features/customers/relationship";
import { InfoCard } from "@/features/team/teamShared";
import { REASON_KEYS } from "../bookModel";
import { OUTCOME_KEYS } from "../followUpModel";
import type { ClientFollowUp } from "../followUpTypes";
import { useClientFollowUpQuery } from "../queries";
import { SummarySeeTab, type SummaryTabLink } from "./summaryShared";
import { FieldAction } from "./profileActions";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
const DAY_MS = 86_400_000;



/**
 * Lo que el Resumen trae de «Fidelidad», en paneles con los campos del panel de la cita: lo que hay que saber
 * antes de escribirle (al lado de «Para atenderlo») y, debajo a lo ancho, lo que puede usar en su próxima visita (si tiene algo). Sellos, tarjetas, referidos, privacidad y toda la línea de mensajes siguen allí.
 */
export function SummaryRelationship({ clientId, showMoney, formatMoney, now, openTab, favorClassName }: { clientId: string; showMoney: boolean; formatMoney: (value: number) => string; now: Date; openTab: SummaryTabLink; favorClassName?: string }) {
  const relationship = useCustomerRelationship(clientId);
  const followUp = useClientFollowUpQuery(clientId);
  if (!relationship.data) return <SummaryRelationshipSkeleton />;
  return (
    <>
      <SummaryContact data={relationship.data} followUp={followUp.data} now={now} openTab={openTab} />
      <SummaryFavor className={favorClassName} data={relationship.data} showMoney={showMoney} formatMoney={formatMoney} />
    </>
  );
}

/** Mientras llega la relación: «Antes de escribirle» con su título. «A su favor» no se adelanta: sin nada, no se pinta. */
function SummaryRelationshipSkeleton() {
  const t = useAppT();
  return <InfoCardSkeleton title={t("book.v2.summary.contactTitle")} description={t("book.v2.summary.contactHint")} />;
}

/** «A su favor»: la cortesía lista (o cuánto le falta), las sesiones que le quedan y el saldo. Sin nada, no se pinta. */
function SummaryFavor({ data, showMoney, formatMoney, className }: { data: CustomerRelationship; showMoney: boolean; formatMoney: (value: number) => string; className?: string }) {
  const t = useAppT();
  const act = useProfileActions();
  const { membership } = data;
  const sessions = data.packages.reduce((sum, item) => sum + item.remaining, 0);
  const credit = showMoney && data.credit > 0;
  if (!membership && sessions === 0 && !credit) return null;

  return (
    <InfoCard className={className} title={t("book.v2.loyalty.inFavor")} description={t("book.v2.summary.favorHint")} actions={<FieldAction label={t("book.act.seeLoyalty")} onClick={() => act.openTab("relacion", PROFILE_SECTIONS.wallet)} testId="profile-summary-favor-see" />}>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" data-testid="profile-summary-favor">
        {membership && (
          <PanelField
            eyebrow={t("book.v2.summary.membership")}
            value={membership.available > 0 ? t("book.v2.summary.courtesyReady", { reward: membership.reward }) : t("book.v2.summary.stamps", { progress: membership.progress, every: membership.every })}
            detail={membership.available > 0 ? t("book.v2.summary.courtesyHint") : membership.reward}
            leading={<IconTile size="md" tone={membership.available > 0 ? "positive" : "primary"} icon={<ThemaIcon name="award" />} />}
          />
        )}
        {sessions > 0 && <PanelField eyebrow={t("book.v2.summary.packages")} value={t("book.v2.loyalty.sessionsLeft", { count: sessions })} detail={data.packages.map((item) => item.name).join(" · ")} icon="ticket" />}
        {credit && <PanelField eyebrow={t("customers.rel.credit")} value={formatMoney(data.credit)} icon="ticket" />}
      </div>
    </InfoCard>
  );
}

/** «Antes de escribirle»: si acepta promociones, en qué va su seguimiento y cuándo se le escribió o llamó por última vez. */
function SummaryContact({ data, followUp, now, openTab }: { data: CustomerRelationship; followUp: ClientFollowUp | undefined; now: Date; openTab: SummaryTabLink }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const promo = data.consent.marketing?.accepted ?? false;
  const smsStop = Boolean(data.consent.smsStop);
  const open = followUp?.case ?? null;
  const relative = (iso: string) => {
    const days = Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS);
    return days <= 0 ? t("book.peek.today") : t("book.peek.ago", { count: days });
  };

  const lastMessage = [...data.messages].sort((a, b) => b.at.localeCompare(a.at))[0];
  const lastCall = [...(followUp?.contacts ?? [])].sort((a, b) => b.at.localeCompare(a.at))[0];
  const last =
    lastCall && (!lastMessage || lastCall.at > lastMessage.at)
      ? { at: lastCall.at, title: `${t("book.v2.loyalty.followUp")} · ${t(OUTCOME_KEYS[lastCall.outcome])}`, by: lastCall.by }
      : lastMessage
        ? { at: lastMessage.at, title: t(MESSAGE_KIND_KEYS[lastMessage.kind]), by: lastMessage.by ?? null }
        : null;

  const caseValue = !open
    ? ""
    : open.pausedUntil
      ? t("book.profile.pausedUntil", { date: formatDate(new Date(open.pausedUntil), DAY) })
      : open.status === "calling"
        ? t("book.profile.calling")
        : open.reason
          ? t("book.v2.summary.followUpOpen", { reason: t(REASON_KEYS[open.reason]).toLocaleLowerCase() })
          : t("book.v2.summary.followUpOpenPlain");

  return (
    <InfoCard title={t("book.v2.summary.contactTitle")} description={t("book.v2.summary.contactHint")}>
      <div className="flex flex-col gap-2" data-testid="profile-summary-contact">
        <PanelField
          eyebrow={t("book.v2.summary.promos")}
          value={t(promo ? "book.v2.loyalty.promoYes" : "book.v2.loyalty.promoNo")}
          detail={smsStop ? t("book.v2.loyalty.smsStop") : undefined}
          leading={<IconTile size="md" tone={promo && !smsStop ? "positive" : "warning"} icon={<ThemaIcon name="chat" />} />}
          testId="profile-summary-promos"
        />
        <PanelField eyebrow={t("book.v2.loyalty.followUp")} value={caseValue} placeholder={t("book.v2.summary.followUpNone")} icon="notification" />
        <PanelField
          eyebrow={t("book.v2.summary.lastContact")}
          value={last ? `${relative(last.at)} · ${last.title}` : ""}
          placeholder={t("book.v2.summary.neverContacted")}
          detail={last ? [formatDate(new Date(last.at), DAY), last.by].filter(Boolean).join(" · ") : undefined}
          icon="send"
        />
        <SummarySeeTab tab="relacion" openTab={openTab} className="-ml-2 mt-1 self-start" />
      </div>
    </InfoCard>
  );
}
