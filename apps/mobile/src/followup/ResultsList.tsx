import * as React from "react";

import { QUEUE_REASONS } from "@/features/customers2/bookModel";
import { DESK } from "@/features/customers2/followUpQueueModel";
import { matchesResultExceptStatus, REPLIES, resultAssigneeOf, SHOWN_STATUSES, shownStatusOf, STATUS_CHIP_KEYS, type ResultsFilters, type ShownStatus } from "@/features/customers2/followUpResultsModel";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import { describeError } from "@/lib/api/errors";
import { useNow } from "~/agenda/useNow";
import { setListOrder } from "~/customers/listOrder";
import { shortDay } from "~/customers/customerText";
import { FollowUpScopeContext, useFollowUpResults, useFollowUps, type CaseScope } from "~/data/followUps";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { FilterChip, FilterSheet, FilterTiles, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { DataList, type ListItemSpec } from "~/vaho/lists";
import { Select, type SelectOption } from "~/vaho/selection";

import { useFollowUpRoutes } from "./followUpRoutes";
import { outcomeText, reasonText, responseText, RESULT_VOCABULARY, resultDetail } from "./followUpText";
import type { FollowUpListProps } from "./QueueList";
import { useFollowUpAccess } from "./useFollowUpAccess";

type SheetFilters = Pick<ResultsFilters, "reason" | "assignee" | "response" | "channel">;
const NONE: SheetFilters = { reason: null, assignee: null, response: null, channel: null };
const ANY = "any";
const EMPTY: readonly never[] = [];

/** Un momento pasa una vez (su cumpleaños, su primera visita): se dice cuál fue, no que «ya está otra vez en Por hacer». */
const detailOf = (item: ResultCase, now: Date, scope: CaseScope): string => {
  if (scope === "recovery") return resultDetail(item, now);
  const status = shownStatusOf(item);
  return [reasonText(item.reason), status === "returned" || status === "waiting" ? resultDetail(item, now) : shortDay(item.startedAt)].filter(Boolean).join(" · ");
};

const caseItem = (item: ResultCase, now: Date, scope: CaseScope): ListItemSpec => ({
  title: item.name,
  description: [detailOf(item, now, scope), responseText(item)].filter(Boolean).join(" · "),
  // En Momentos el motivo ya va arriba.
  footer: item.heldOut ? (scope === "recovery" ? (reasonText(item.reason) ?? undefined) : undefined) : t(item.channel === "call" ? "book.res.contact.call" : "book.res.contact.message", { by: item.by }),
  "aria-label": [item.name, RESULT_VOCABULARY[shownStatusOf(item)].label, detailOf(item, now, scope), responseText(item)].filter(Boolean).join(", "),
  descriptionLines: 2,
  leading: <Avatar name={item.name} src={item.avatarUrl} />,
  badge: <StatusBadge status={shownStatusOf(item)} vocabulary={RESULT_VOCABULARY} />,
});

/** «Resultados»: quién volvió después del contacto y quién todavía no contesta. Las cifras se miran en Métricas, no encima de la lista. */
export function ResultsList({ tabs, title = t("book.fu.title") }: FollowUpListProps) {
  const { openCase } = useFollowUpRoutes();
  const scope = React.useContext(FollowUpScopeContext);
  const { status } = useSession();
  const { seesAll } = useFollowUpAccess();
  const now = useNow();
  const { data, error, isPending, refetch, dataUpdatedAt } = useFollowUpResults();
  const barbers = useFollowUps().data?.barbers ?? EMPTY;
  const [shown, setShown] = React.useState<ShownStatus | "all">("all");
  const [filters, setFilters] = React.useState<SheetFilters>(NONE);
  const loading = isPending && status !== "demo";

  const cases = data?.cases ?? EMPTY;
  const matching = cases.filter((item) => matchesResultExceptStatus(item, { ...filters, status: null, from: null, to: null }));
  const countOf = (value: ShownStatus) => matching.filter((item) => shownStatusOf(item) === value).length;
  const active = shown !== "all" && countOf(shown) === 0 ? "all" : shown;
  const visible = matching.filter((item) => active === "all" || shownStatusOf(item) === active);

  const nameOf = (id: string) => (id === DESK ? t("book.fu.assignee.desk") : (barbers.find((barber) => barber.id === id)?.name ?? id));
  const criteria: { key: keyof SheetFilters; label: string; any: string; options: readonly SelectOption[] }[] = [
    { key: "reason", label: t("book.fu.column.reason"), any: t("book.fu.metrics.filter.allReasons"), options: QUEUE_REASONS.filter((value) => cases.some((item) => item.reason === value)).map((value) => ({ value, label: reasonText(value) ?? value })) },
    { key: "assignee", label: t("book.fu.column.assignee"), any: t("book.fu.metrics.filter.allOwners"), options: seesAll ? [...new Set(cases.map(resultAssigneeOf))].map((value) => ({ value, label: nameOf(value) })) : [] },
    { key: "response", label: t("book.res.column.response"), any: "Cualquier respuesta", options: [...REPLIES.map((value) => ({ value, label: outcomeText(value, "whatsapp") })), { value: "none", label: "Aún no contesta" }] },
    { key: "channel", label: t("book.fu.metrics.filter.channel"), any: t("book.fu.metrics.filter.allChannels"), options: [{ value: "message", label: t("book.fu.channel.message") }, { value: "call", label: t("book.fu.channel.call") }] },
  ];
  const set = (key: keyof SheetFilters, value: string) => setFilters((current) => ({ ...current, [key]: value === ANY ? null : value }));
  const chips = criteria.flatMap(({ key, options }): ActiveFilter[] => {
    const value = filters[key];
    return value === null ? [] : [{ id: key, label: options.find((option) => option.value === value)?.label ?? value, onRemove: () => set(key, ANY) }];
  });

  return (
    <DataList
      title={title}
      rows={visible}
      getRowId={(item) => item.id}
      item={(item) => caseItem(item, now, scope)}
      noun="caso"
      onRowPress={(item) => {
        setListOrder([...new Set(visible.map(({ clientId }) => clientId))]);
        openCase(item.clientId);
      }}
      loading={loading}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      noMatch={chips.length > 0 ? { onClear: () => setFilters(NONE) } : undefined}
      header={
        <>
          {tabs}
          <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
          {loading || cases.length > 0 ? (
            <FilterTiles
              label={t("book.res.column.status")}
              loading={loading}
              value={active}
              onValueChange={setShown}
              items={[{ value: "all" as const, label: "Todos", count: matching.length }, ...SHOWN_STATUSES.filter((value) => countOf(value) > 0).map((value) => ({ value, label: t(STATUS_CHIP_KEYS[value]), count: countOf(value) }))]}
              leading={
                <>
                  <FilterSheet label="Filtros" count={chips.length} resultCount={visible.length} noun="caso" onClear={() => setFilters(NONE)}>
                    {criteria
                      .filter(({ options }) => options.length > 1)
                      .map(({ key, label, any, options }) => (
                        <Field key={key} label={label}>
                          <Select inSheet value={filters[key] ?? ANY} onValueChange={(value) => set(key, value)} options={[{ value: ANY, label: any }, ...options]} />
                        </Field>
                      ))}
                  </FilterSheet>
                  {chips.map((filter) => (
                    <FilterChip key={filter.id} filter={filter} />
                  ))}
                </>
              }
            />
          ) : null}
        </>
      }
      emptyState={<EmptyState icon="chat" title={t("book.res.empty.title")} description={t("book.res.empty.hint")} />}
    />
  );
}
