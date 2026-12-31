import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { inFollowUpScope } from "@/features/customers/engine/index";
import { caseInsightOf, nextMovesOf, roundsWithContacts } from "@/features/customers2/followUpCaseModel";
import { caseModeOf, windowDayOf } from "@/features/customers2/followUpResultsModel";
import { useNow } from "~/agenda/useNow";
import { useListOrder } from "~/customers/listOrder";
import { useCustomers } from "~/data/customers";
import { FollowUpScopeContext, useClientFollowUp, useFollowUpResults, useFollowUps, useFollowUpsOnFocus } from "~/data/followUps";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { ActionFooter } from "~/vaho/blocks";
import { Avatar } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { Progress } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { RecordScreen } from "~/vaho/overlays";
import { PanelCard, PanelCardHead } from "~/vaho/panel";

import { CaseLoyalty } from "./CaseLoyalty";
import { CaseComplaint, CaseFacts, CaseRounds, CaseWorks } from "./CaseSections";
import { FollowUpGate } from "./FollowUpGate";
import { caseLead, extraWhy, MODE_LOOK, reasonText } from "./followUpText";
import { useCaseActions } from "./useCaseActions";
import { useFollowUpAccess } from "./useFollowUpAccess";

/** El caso de un cliente: qué hacer ahora, por qué, y lo que se habló antes. Las flechas recorren la lista que se veía. */
export function CaseScreen() {
  const { ambito } = useLocalSearchParams<{ ambito?: string }>();
  return (
    <FollowUpGate ambito={ambito}>
      <CaseRecord />
    </FollowUpGate>
  );
}

function CaseRecord() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { canWrite, showContact, showMoney, formatMoney } = useFollowUpAccess();
  const scope = React.useContext(FollowUpScopeContext);
  const ids = useListOrder();
  const now = useNow();
  const queue = useFollowUps();
  const results = useFollowUpResults();
  const client = useClientFollowUp(id);
  const customer = useCustomers().data?.items.find((row) => row.id === id);
  useFollowUpsOnFocus();

  const item = queue.data?.items.find((entry) => entry.clientId === id) ?? null;
  const latest = results.data?.cases.filter((entry) => entry.clientId === id).reduce<(typeof results.data.cases)[number] | null>((last, entry) => (!last || entry.startedAt > last.startedAt ? entry : last), null) ?? null;
  const rounds = (client.data?.rounds ?? []).filter((round) => inFollowUpScope(round.reason, scope));
  const round = rounds[0] ?? latest;
  const insight = caseInsightOf(rounds);
  const mode = caseModeOf({ item, latest, discarded: Boolean(client.data?.case?.discardedAt) });
  const moves = mode === "none" ? [] : nextMovesOf({ mode, item, latest: round, insight, canWrite, now });
  const lastNote = client.data?.contacts.find((contact) => contact.note)?.note ?? null;
  const name = item?.name ?? latest?.name ?? customer?.name ?? "";
  const phone = showContact ? (item?.phone ?? customer?.phone ?? null) : null;
  const { actions, busy } = useCaseActions({ clientId: id, name, phone, mode, item, moves, replyChannel: round?.channel === "call" ? "call" : "whatsapp" });

  const isReady = Boolean(queue.data && results.data && client.data);
  const error = (queue.data ? null : queue.error) ?? (results.data ? null : results.error) ?? (client.data ? null : client.error);
  const retry = () => void Promise.all([queue.refetch(), results.refetch(), client.refetch()]);
  const syncedAt = Math.min(queue.dataUpdatedAt || Infinity, results.dataUpdatedAt || Infinity, client.dataUpdatedAt || Infinity);
  const barber = queue.data?.barbers.find((entry) => entry.id === (item ?? latest)?.assignee.barberId)?.name ?? t("book.fu.assignee.desk");
  const look = mode === "none" ? { label: "Sin seguimiento", tone: "info" as const } : MODE_LOOK[mode];
  const day = mode === "waiting" && latest ? windowDayOf(latest, now) : null;
  const dayLabel = day ? t("book.case.window", { ...day }) : "";

  return (
    <RecordScreen
      ids={ids}
      openId={id}
      onOpenChange={(next) => router.setParams({ id: next })}
      title={name || "Abriendo el caso"}
      titleLeading={<Avatar name={name} src={item?.avatarUrl ?? latest?.avatarUrl ?? customer?.avatarUrl} size="lg" />}
      description={item || latest ? [reasonText((item ?? latest)?.reason ?? null), barber].filter(Boolean).join(" · ") : undefined}
      prevLabel={t("book.profile.prev")}
      nextLabel={t("book.profile.next")}
      footer={isReady ? <ActionFooter actions={actions} busy={busy} moreLabel={t("book.case.more")} /> : undefined}
    >
      <OfflineBanner lastSync={Number.isFinite(syncedAt) ? new Date(syncedAt) : undefined} />
      {error && !isReady ? (
        <LoadFailure error={error} onRetry={retry} />
      ) : !isReady ? (
        <InfoCardSkeleton rows={4} />
      ) : (
        <>
          <PanelCard tone={look.tone} testID="caso-ahora">
            <PanelCardHead eyebrow={look.label} title={caseLead(mode, item, latest, canWrite)} lead={extraWhy(moves[0]?.why, moves[0]?.id, lastNote)} />
            {day ? (
              <View className="gap-2">
                <Progress value={(day.day / day.total) * 100} label={dayLabel} />
              </View>
            ) : null}
          </PanelCard>
          {item?.complaint ? <CaseComplaint complaint={item.complaint} /> : null}
          {item ? <CaseFacts item={item} barber={barber} /> : null}
          {scope === "moments" ? (
            <CaseLoyalty clientId={id} now={now} />
          ) : (
            <>
              <CaseWorks insight={insight} />
              <CaseRounds rounds={roundsWithContacts(rounds, client.data?.contacts ?? [])} formatMoney={showMoney ? formatMoney : null} />
            </>
          )}
        </>
      )}
    </RecordScreen>
  );
}
