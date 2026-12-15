import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DataListBlock, type DataListView } from "@/components/blocks";
import { FilterSortHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Rating } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { CountedOption } from "../bookShared";
import { hasFilters, isOverdue, npsGroupOf, type SatisfactionFilters, type SatisfactionView } from "./satisfactionModel";
import { NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT } from "./satisfactionLabels";
import type { SatisfactionResponse } from "./satisfactionTypes";

const PAGE_SIZE = 20;
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const RATINGS = ["5", "4", "3", "2", "1"] as const;

export interface SatisfactionListProps {
  /** Lo que se ve con la vista y los filtros puestos. */
  rows: readonly SatisfactionResponse[];
  /** Lo del plazo sin la columna de estrellas: de ahí salen sus opciones y su recuento. */
  base: readonly SatisfactionResponse[];
  views: readonly DataListView[];
  view: SatisfactionView;
  onViewChange: (view: SatisfactionView) => void;
  filters: SatisfactionFilters;
  onRating: (rating: number | null) => void;
  onClearFilters: () => void;
  summary: string;
  onOpen: (item: SatisfactionResponse) => void;
  /** Sin ninguna respuesta en el plazo, no hay vistas que probar. */
  nothing: boolean;
  /** Las horas que da la configuración para atender una mala; pasadas, sale como vencida. */
  respondHours: number;
}

/**
 * Cada respuesta, de la más nueva a la más vieja: quién, cuántas estrellas y si recomendaría, lo que escribió y, si
 * fue mala, en qué va. Con las vistas de arriba se mira lo que espera a alguien o cada grupo del NPS.
 */
export function SatisfactionList({ rows, base, views, view, onViewChange, filters, onRating, onClearFilters, summary, onOpen, nothing, respondHours }: SatisfactionListProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const ratingCounts = new Map<string, number>();
  for (const item of base) ratingCounts.set(String(item.rating), (ratingCounts.get(String(item.rating)) ?? 0) + 1);

  const name = (item: SatisfactionResponse) => (
    <button type="button" onClick={() => onOpen(item)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
      {item.clientName}
    </button>
  );
  const groupBadge = (item: SatisfactionResponse) => {
    const group = npsGroupOf(item.nps);
    return group === null ? null : <Badge variant={NPS_GROUP_VARIANT[group]}>{t("book.sat.list.nps", { nps: formatNumber(item.nps ?? 0), group: t(NPS_GROUP_KEYS[group]) })}</Badge>;
  };
  const now = new Date();
  const statusBadge = (item: SatisfactionResponse) => {
    if (!item.recovery) return null;
    if (isOverdue(item, respondHours, now)) return <Badge variant="negative">{t("book.sat.recovery.overdue")}</Badge>;
    return <Badge variant={RECOVERY_VARIANT[item.recovery.status]}>{t(RECOVERY_KEYS[item.recovery.status])}</Badge>;
  };
  const stars = (item: SatisfactionResponse) => <Rating value={item.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(item.rating) })} />;

  const columns: TableColumnSpec[] = [
    { id: "client", label: t("book.sat.column.client") },
    { id: "rating", label: t("book.sat.column.rating") },
    { id: "nps", label: t("book.sat.column.nps") },
    { id: "comment", label: t("book.sat.column.comment") },
    { id: "status", label: t("book.sat.column.status") },
  ];
  const cells: TableColumnCells<SatisfactionResponse> = {
    client: {
      head: t("book.sat.column.client"),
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
    rating: {
      head: (
        <FilterSortHeader
          single
          label={t("book.sat.column.rating")}
          options={RATINGS.filter((value) => (ratingCounts.get(value) ?? 0) > 0 || String(filters.rating) === value)}
          selected={new Set(filters.rating === null ? [] : [String(filters.rating)])}
          optionLabel={(value) => <CountedOption label={t("book.sat.list.stars", { count: value })} count={formatNumber(ratingCounts.get(value) ?? 0)} />}
          onToggleFilter={(value) => onRating(String(filters.rating) === value ? null : Number(value))}
          onClearFilter={() => onRating(null)}
          labelStyle="inherit"
        />
      ),
      cell: stars,
    },
    nps: { head: t("book.sat.column.nps"), cell: (item) => groupBadge(item) ?? <span className="text-text-muted">—</span> },
    comment: {
      head: t("book.sat.column.comment"),
      cell: (item) => (item.comment ? <span className="line-clamp-2 max-w-md text-text-secondary">{item.comment}</span> : <span className="text-text-muted">—</span>),
    },
    status: { head: t("book.sat.column.status"), cell: (item) => statusBadge(item) ?? <span className="text-text-muted">—</span> },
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
            actions={statusBadge(item) ?? groupBadge(item) ?? undefined}
          />
        )}
      />
    </section>
  );
}
