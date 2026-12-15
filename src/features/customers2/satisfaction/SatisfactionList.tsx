import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DataListBlock, type DataListView } from "@/components/blocks";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Rating } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { CountedOption } from "../bookShared";
import { QueueDateFilter } from "../FollowUpQueueFilters";
import { SatisfactionFiltersPanel } from "./SatisfactionFiltersPanel";
import {
  COMMENT_FILTERS,
  SATISFACTION_STATUSES,
  hasFilters,
  isOverdue,
  npsGroupOf,
  statusOf,
  type CommentFilter,
  type SatisfactionFilters,
  type SatisfactionSort,
  type SatisfactionSortKey,
  type SatisfactionStatus,
  type SatisfactionView,
} from "./satisfactionModel";
import { COMMENT_KEYS, NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT, STATUS_KEYS } from "./satisfactionLabels";
import type { SatisfactionResponse } from "./satisfactionTypes";

const PAGE_SIZE = 20;
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const RATINGS = ["5", "4", "3", "2", "1"] as const;

export interface SatisfactionListProps {
  /** Lo que se ve con la vista y los filtros puestos. */
  rows: readonly SatisfactionResponse[];
  /** Lo del periodo y el panel, sin los filtros de columna: de ahí salen sus opciones y su recuento. */
  base: readonly SatisfactionResponse[];
  views: readonly DataListView[];
  view: SatisfactionView;
  onViewChange: (view: SatisfactionView) => void;
  filters: SatisfactionFilters;
  onFilters: (changes: Partial<SatisfactionFilters>) => void;
  onClearFilters: () => void;
  sort: SatisfactionSort;
  onSort: (key: SatisfactionSortKey) => void;
  /** Para el panel «Filtros»: los barberos y los servicios que hay en las respuestas. */
  barbers: readonly { value: string; label: string }[];
  services: readonly string[];
  summary: string;
  onOpen: (item: SatisfactionResponse) => void;
  /** Sin ninguna respuesta en el plazo, no hay vistas que probar. */
  nothing: boolean;
  /** Las horas que da la configuración para atender una mala; pasadas, sale como vencida. */
  respondHours: number;
  /** El cambio «por respuesta / por cliente», primero en la cabecera de la tabla. */
  modeSwitch?: React.ReactNode;
}

/**
 * Cada respuesta, de la más nueva a la más vieja: quién, cuántas estrellas y si recomendaría, lo que escribió y, si
 * fue mala, en qué va. Con las vistas de arriba se mira lo que espera a alguien o cada grupo del NPS.
 */
export function SatisfactionList({ rows, base, views, view, onViewChange, filters, onFilters, onClearFilters, sort, onSort, barbers, services, summary, onOpen, nothing, respondHours, modeSwitch }: SatisfactionListProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const now = new Date();
  const countBy = (valueOf: (item: SatisfactionResponse) => string) => {
    const counts = new Map<string, number>();
    for (const item of base) counts.set(valueOf(item), (counts.get(valueOf(item)) ?? 0) + 1);
    return counts;
  };
  const ratingCounts = countBy((item) => String(item.rating));
  const commentCounts = countBy((item) => (item.comment.trim() === "" ? "without" : "with"));
  const statusCounts = countBy((item) => statusOf(item, respondHours, now));
  const sortProps = (key: SatisfactionSortKey) => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => onSort(key), labelStyle: "inherit" as const });
  /** Las opciones con algo, más la elegida aunque no tenga (así se puede quitar). */
  const optionsOf = <T extends string>(values: readonly T[], counts: Map<string, number>, selected: string | null) => values.filter((value) => (counts.get(value) ?? 0) > 0 || selected === value);

  const name = (item: SatisfactionResponse) => (
    <button type="button" onClick={() => onOpen(item)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
      {item.clientName}
    </button>
  );
  const groupBadge = (item: SatisfactionResponse) => {
    const group = npsGroupOf(item.nps);
    return group === null ? null : <Badge variant={NPS_GROUP_VARIANT[group]}>{t("book.sat.list.nps", { nps: formatNumber(item.nps ?? 0), group: t(NPS_GROUP_KEYS[group]) })}</Badge>;
  };
  const statusBadge = (item: SatisfactionResponse) => {
    if (!item.recovery) return null;
    if (isOverdue(item, respondHours, now)) return <Badge variant="negative">{t("book.sat.recovery.overdue")}</Badge>;
    return <Badge variant={RECOVERY_VARIANT[item.recovery.status]}>{t(RECOVERY_KEYS[item.recovery.status])}</Badge>;
  };
  const stars = (item: SatisfactionResponse) => <Rating value={item.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(item.rating) })} />;

  const columns: TableColumnSpec[] = [
    { id: "client", label: t("book.sat.column.client") },
    { id: "date", label: t("book.sat.column.date") },
    { id: "rating", label: t("book.sat.column.rating") },
    { id: "nps", label: t("book.sat.column.nps") },
    { id: "comment", label: t("book.sat.column.comment") },
    { id: "status", label: t("book.sat.column.status") },
  ];
  const cells: TableColumnCells<SatisfactionResponse> = {
    client: {
      headClassName: "w-[14rem] 2xl:w-[16rem]",
      head: <SortOnlyHeader label={t("book.sat.column.client")} {...sortProps("client")} />,
      cell: (item) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={item.clientName} avatarUrl={item.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            {name(item)}
            <span className="text-xs text-text-muted">{t("book.sat.list.visit", { barber: item.barberName, date: formatDate(new Date(item.visitAt), SHORT) })}</span>
          </span>
        </span>
      ),
    },
    date: {
      headClassName: "w-[7rem]",
      head: <SortOnlyHeader label={t("book.sat.column.date")} {...sortProps("date")} />,
      cell: (item) => <span className="whitespace-nowrap tabular-nums text-text-secondary">{formatDate(new Date(item.answeredAt), SHORT)}</span>,
    },
    rating: {
      headClassName: "w-[8.5rem]",
      head: (
        <FilterSortHeader
          single
          label={t("book.sat.column.rating")}
          options={RATINGS.filter((value) => (ratingCounts.get(value) ?? 0) > 0 || String(filters.rating) === value)}
          selected={new Set(filters.rating === null ? [] : [String(filters.rating)])}
          optionLabel={(value) => <CountedOption label={t("book.sat.list.stars", { count: value })} count={formatNumber(ratingCounts.get(value) ?? 0)} />}
          onToggleFilter={(value) => onFilters({ rating: String(filters.rating) === value ? null : Number(value) })}
          onClearFilter={() => onFilters({ rating: null })}
          {...sortProps("rating")}
        />
      ),
      cell: stars,
    },
    nps: { headClassName: "w-[10.5rem]", head: <SortOnlyHeader label={t("book.sat.column.nps")} {...sortProps("nps")} />, cell: (item) => groupBadge(item) ?? <span className="text-text-muted">—</span> },
    comment: {
      head: (
        <FilterSortHeader
          single
          label={t("book.sat.column.comment")}
          options={optionsOf(COMMENT_FILTERS, commentCounts, filters.comment)}
          selected={new Set(filters.comment === null ? [] : [filters.comment])}
          optionLabel={(value) => <CountedOption label={t(COMMENT_KEYS[value as CommentFilter])} count={formatNumber(commentCounts.get(value) ?? 0)} />}
          onToggleFilter={(value) => onFilters({ comment: filters.comment === value ? null : (value as CommentFilter) })}
          onClearFilter={() => onFilters({ comment: null })}
          {...sortProps("comment")}
        />
      ),
      cell: (item) => (item.comment ? <span className="line-clamp-2 max-w-md text-text-secondary">{item.comment}</span> : <span className="text-text-muted">—</span>),
    },
    status: {
      headClassName: "w-[11.5rem]",
      head: (
        <FilterSortHeader
          single
          label={t("book.sat.column.status")}
          options={optionsOf(SATISFACTION_STATUSES, statusCounts, filters.status)}
          selected={new Set(filters.status === null ? [] : [filters.status])}
          optionLabel={(value) => <CountedOption label={t(STATUS_KEYS[value as SatisfactionStatus])} count={formatNumber(statusCounts.get(value) ?? 0)} />}
          onToggleFilter={(value) => onFilters({ status: filters.status === value ? null : (value as SatisfactionStatus) })}
          onClearFilter={() => onFilters({ status: null })}
          {...sortProps("status")}
        />
      ),
      cell: (item) => statusBadge(item) ?? <span className="text-text-muted">—</span> },
  };

  return (
    <section aria-label={t("book.sat.list.title")} data-testid="satisfaction-list" id="satisfaction-list" className="scroll-mt-4">
      <DataListBlock
        tableId="clientes-satisfaccion"
        title={t("book.sat.list.title")}
        description={summary}
        views={views}
        view={view}
        onViewChange={(id) => onViewChange(id as SatisfactionView)}
        viewsLabel={t("book.sat.list.views")}
        viewsVariant="select"
        noun={t("book.sat.list.noun")}
        gender="f"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(item) => item.id}
        getRowLabel={(item) => item.clientName}
        searchBy={(item) => `${item.clientName} · ${item.barberName} · ${item.comment}`}
        searchPlaceholder={t("book.sat.list.search")}
        pageSize={PAGE_SIZE}
        fit
        filters={
          <>
            {modeSwitch}
            <QueueDateFilter
              from={filters.from}
              to={filters.to}
              onChange={(from, to) => onFilters({ from, to })}
              placeholder={t("book.sat.filter.anyDate")}
              label={t("book.sat.filter.date")}
              testId="satisfaction-date-filter"
            />
            <SatisfactionFiltersPanel filters={filters} onChange={onFilters} barbers={barbers} services={services} />
          </>
        }
        emptyState={
          nothing ? (
            <EmptyState icon="survey" title={t("book.sat.empty.title")} description={t("book.sat.empty.hint")} />
          ) : view === "attention" && !hasFilters(filters) ? (
            <EmptyState icon="success" title={t("book.sat.empty.attentionTitle")} description={t("book.sat.empty.attentionHint")} />
          ) : (
            <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
              <p>{t("book.emptyFiltered")}</p>
              <Button size="sm" variant="outline" onClick={onClearFilters}>
                {t("book.clearFilters")}
              </Button>
            </div>
          )
        }
        renderListItem={(item) => (
          <ListItem
            leading={<CustomerAvatar name={item.clientName} avatarUrl={item.avatarUrl} />}
            title={name(item)}
            description={item.comment || t("book.sat.list.visit", { barber: item.barberName, date: formatDate(new Date(item.visitAt), SHORT) })}
            meta={stars(item)}
            actions={statusBadge(item) ?? undefined}
          />
        )}
      />
    </section>
  );
}
