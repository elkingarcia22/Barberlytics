import * as React from "react";
import { View } from "react-native";

import { CLIENT_VIEWS, clientRowsOf, DEFAULT_CLIENT_SORT, matchesClientView, sortClientRows, type ClientSatisfaction, type ClientView } from "@/features/customers2/satisfaction/clientSatisfaction";
import { isOpen, isOverdue, matchesFilters, NO_SATISFACTION_FILTERS } from "@/features/customers2/satisfaction/satisfactionModel";
import { hasSummaryFilters, NO_SUMMARY_FILTERS } from "@/features/loyalty/summary/summaryFilters";
import { describeError } from "@/lib/api/errors";
import { useNow } from "~/agenda/useNow";
import { setListOrder } from "~/customers/listOrder";
import { useRespondHours, useSatisfaction } from "~/data/loyalty";
import { t } from "~/i18n";
import { Avatar, StatusBadge, type StatusVocabulary } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { Alert, EmptyState } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { DataList, type ListItemSpec } from "~/vaho/lists";

import { hasAnswerFilters, NO_ANSWER_FILTERS, type AnswerFilterState } from "./answerFilters";
import { openClientSatisfaction } from "./loyaltyRoutes";
import { starsText, trendText } from "./loyaltyText";
import { useLoyaltyAccess } from "./useLoyaltyAccess";
import { useSettingsAction } from "./useSettingsAction";
import { LoyaltyFilters, NothingFiltered, type LoyaltyFilterState } from "./LoyaltyFilters";

const EMPTY: readonly never[] = [];
/** En una ficha caben dos palabras. */
const VIEW_LABEL: Readonly<Record<ClientView, string>> = {
  all: t("book.sat.clients.view.all"),
  attention: t("book.sat.view.attention"),
  declining: t("book.sat.clients.view.declining"),
  improving: t("book.sat.clients.view.improving"),
  repeat: "Más de una vez",
  promoters: t("book.sat.view.promoters"),
  passives: t("book.sat.view.passives"),
  detractors: t("book.sat.view.detractors"),
};

type RowStatus = "overdue" | "open" | "down";
const badge = (status: RowStatus, label: string) => {
  const vocabulary: StatusVocabulary<RowStatus> = { overdue: { variant: "negative", label }, open: { variant: "caution", label }, down: { variant: "neutral", label } };
  return <StatusBadge status={status} vocabulary={vocabulary} />;
};

/** Quiénes calificaron, del peor al mejor: lo que hay que mirar primero va arriba. */
export function SatisfactionList({ tabs, filters, onFilters, answers }: { tabs: React.ReactNode; answers: AnswerFilterState } & LoyaltyFilterState) {
  const { isDemo } = useLoyaltyAccess();
  const settings = useSettingsAction();
  const { data, error, isPending, refetch, dataUpdatedAt } = useSatisfaction();
  const respondHours = useRespondHours();
  const now = useNow();
  const [view, setView] = React.useState<ClientView>("all");
  const loading = isPending && !isDemo;

  const items = data?.items ?? EMPTY;
  const rows = sortClientRows(clientRowsOf(items.filter((item) => matchesFilters(item, { ...NO_SATISFACTION_FILTERS, ...answers.value, from: filters.from, to: filters.to, barber: filters.barberId, services: filters.services, sentiment: filters.sentiment }, respondHours, now)), now), DEFAULT_CLIENT_SORT);
  const countOf = (value: ClientView) => rows.filter((row) => matchesClientView(row, value)).length;
  // Al atender la última de un grupo, la lista vuelve a «Todos» en vez de quedarse vacía.
  const active: ClientView = countOf(view) === 0 ? "all" : view;
  const visible = rows.filter((row) => matchesClientView(row, active));

  const clearAll = () => {
    onFilters(NO_SUMMARY_FILTERS);
    answers.onChange(NO_ANSWER_FILTERS);
  };

  const itemOf = (row: ClientSatisfaction): ListItemSpec => {
    const late = row.responses.some((response) => isOpen(response) && isOverdue(response, respondHours, now));
    return {
      title: row.clientName,
      description: [t("book.sat.clients.count", { count: row.count }), row.trend === "single" || row.open > 0 ? null : trendText(row)].filter(Boolean).join(" · "),
      leading: <Avatar name={row.clientName} src={row.avatarUrl} />,
      meta: `${starsText(row.weighted)} ★`,
      badge: row.open > 0 ? badge(late ? "overdue" : "open", late ? "Vencida" : t("book.sat.view.attention")) : undefined,
    };
  };

  return (
    <DataList
      title={t("loyalty.title")}
      rows={visible}
      getRowId={(row) => row.clientId}
      item={itemOf}
      noun="cliente"
      screenActions={settings}
      onRowPress={(row) => {
        setListOrder(visible.map(({ clientId }) => clientId));
        openClientSatisfaction(row.clientId);
      }}
      searchBy={(row) => [row.clientName, ...row.responses.map((response) => response.barberName)].join(" ")}
      searchPlaceholder={t("book.sat.clients.search")}
      loading={loading}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      header={
        <>
          {tabs}
          <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
          {data?.sample ? (
            <View className="px-page">
              <Alert tone="info" title={t("book.sat.sample.title")}>
                Son respuestas inventadas para que veas cómo funciona.
              </Alert>
            </View>
          ) : null}
          {loading || items.length > 0 ? (
            <FilterTiles
              label={t("book.sat.clients.views")}
              loading={loading}
              leading={<LoyaltyFilters filters={filters} onFilters={onFilters} items={items} resultCount={visible.length} noun="cliente" nounPlural="clientes" answers={answers} />}
              value={active}
              onValueChange={setView}
              items={CLIENT_VIEWS.map((value) => ({ value, label: VIEW_LABEL[value], count: countOf(value) })).filter(({ value, count }) => value === "all" || count > 0)}
            />
          ) : null}
        </>
      }
      emptyState={
        (hasSummaryFilters(filters) || hasAnswerFilters(answers.value)) && items.length > 0 ? (
          <NothingFiltered onClear={clearAll} />
        ) : (
          <EmptyState icon="star" title={t("book.sat.empty.title")} description={t("book.sat.empty.hint")} />
        )
      }
    />
  );
}
