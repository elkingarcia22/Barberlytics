import * as React from "react";
import { View } from "react-native";

import type { CaseInsight, RoundWithContacts } from "@/features/customers2/followUpCaseModel";
import { wayOf } from "@/features/customers2/followUpCaseModel";
import { shownStatusOf } from "@/features/customers2/followUpResultsModel";
import type { FollowUpContact, QueueComplaint, QueueItem } from "@/features/customers2/followUpTypes";
import { APOLOGY_KEYS, RECOVERY_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { rhythmText, shortDay, visitsText } from "~/customers/customerText";
import { DataLine } from "~/customers/DataLine";
import { t } from "~/i18n";
import { StatusBadge, Timeline, TimelineItem, type TimelineTone } from "~/vaho/data-display";
import { InfoCard, Stat } from "~/vaho/layout";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { lastVisitText, outcomeText, reasonText, RESULT_VOCABULARY, wayText } from "./followUpText";

const PAGE_SIZE = 5;

/** Calificó mal y nadie lo ha cerrado: antes que cualquier promoción, qué pasó y qué decirle. */
export function CaseComplaint({ complaint }: { complaint: QueueComplaint }) {
  return (
    <InfoCard
      title={t("book.case.complaint")}
      description={`${complaint.rating} de 5 · ${complaint.barberName} · ${shortDay(complaint.answeredAt)}`}
      actions={<StatusBadge status="style" vocabulary={{ style: { variant: complaint.status === "open" ? "warning" : "info", label: t(RECOVERY_KEYS[complaint.status]) } }} />}
      testID="caso-queja"
    >
      {complaint.comment ? <Text>{`«${complaint.comment}»`}</Text> : null}
      {complaint.theme ? <Text variant="muted">{t("book.case.complaint.say", { apology: t(APOLOGY_KEYS[complaint.theme]) })}</Text> : null}
    </InfoCard>
  );
}

/** Lo que conviene saber antes de hablarle. */
export function CaseFacts({ item, barber }: { item: QueueItem; barber: string }) {
  return (
    <InfoCard title="Antes de hablarle">
      <View>
        <DataLine label={t("book.fu.column.reason")} value={reasonText(item.reason)} />
        <DataLine label={t("book.fu.column.assignee")} value={barber} />
        <DataLine label={t("book.fu.filter.rhythm")} value={rhythmText(item.rhythmDays)} detail={`${lastVisitText(item)} · ${visitsText(item.completedVisits)}`} />
      </View>
    </InfoCard>
  );
}

/** Qué lo ha hecho volver antes. Sin seguimientos cerrados no hay nada que decir y no sale. */
export function CaseWorks({ insight }: { insight: CaseInsight }) {
  if (insight.total === 0) return null;
  const { verdict, best, decided, returned, replied, total, daysToReturn } = insight;
  const text =
    verdict === "works" && best
      ? t("book.case.works.works", { way: wayText(best.way), returned: best.returned, tries: best.tries })
      : verdict === "nothing"
        ? t("book.case.works.nothing", { count: decided })
        : t("book.case.works.early", { count: decided });
  return (
    <InfoCard title={t("book.case.works")} description={text}>
      <View className="flex-row flex-wrap gap-4">
        <Stat label={t("book.case.stat.returned")} value={t("book.case.works.rate", { returned, tries: decided })} />
        <Stat label={t("book.case.stat.replied")} value={t("book.case.works.rate", { returned: replied, tries: total })} />
        {daysToReturn !== null ? <Stat label={t("book.case.stat.days")} value={t("book.case.stat.daysValue", { count: daysToReturn })} /> : null}
      </View>
    </InfoCard>
  );
}

function contactLine({ outcome, channel, by, auto }: FollowUpContact): string {
  if (outcome === "heldOut") return t("book.case.event.heldOut");
  if (outcome === "sent") return `${t("book.case.event.sent")} · ${auto ? t("book.case.round.auto") : by}`;
  return `${t(channel === "call" ? "book.case.event.call" : "book.case.event.reply", { outcome: outcomeText(outcome, channel) })} · ${by}`;
}

const TONE: Readonly<Record<keyof typeof RESULT_VOCABULARY, TimelineTone>> = { waiting: "primary", returned: "positive", notReturned: "negative", heldOut: "default" };

/** Cada vez que se le buscó: cómo, qué dijo y si volvió. */
export function CaseRounds({ rounds, formatMoney }: { rounds: readonly RoundWithContacts[]; formatMoney: ((value: number) => string) | null }) {
  const [shown, setShown] = React.useState(PAGE_SIZE);
  return (
    <InfoCard title={t("book.case.rounds")} description={rounds.length === 0 ? t("book.case.history.empty") : undefined}>
      {rounds.length > 0 ? (
        <Timeline aria-label={t("book.case.rounds")}>
          {rounds.slice(0, shown).map(({ round, contacts }) => {
            const status = shownStatusOf(round);
            const money = formatMoney && round.revenue ? t("book.case.round.revenue", { amount: formatMoney(round.revenue) }) : null;
            return (
              <TimelineItem
                key={round.id}
                tone={TONE[status]}
                title={RESULT_VOCABULARY[status].label ?? ""}
                time={shortDay(round.startedAt)}
                description={[reasonText(round.reason), round.heldOut ? null : wayText(wayOf(round)), money].filter(Boolean).join(" · ")}
              >
                <View className="gap-1 pt-1">
                  {contacts.map((contact) => (
                    <View key={contact.id}>
                      <Text variant="muted">{contactLine(contact)}</Text>
                      {contact.note ? <Text size="sm">{`«${contact.note}»`}</Text> : null}
                    </View>
                  ))}
                </View>
              </TimelineItem>
            );
          })}
        </Timeline>
      ) : null}
      {shown < rounds.length ? (
        <Button variant="outline" onPress={() => setShown((count) => count + PAGE_SIZE)}>
          {`Ver ${Math.min(PAGE_SIZE, rounds.length - shown)} más`}
        </Button>
      ) : null}
    </InfoCard>
  );
}
