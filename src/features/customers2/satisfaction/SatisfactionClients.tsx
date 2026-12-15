import type * as React from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DataListBlock, type DataListView } from "@/components/blocks";
import { SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Rating } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { ClientSatisfaction, ClientSort, ClientSortKey, ClientTrend, ClientView } from "./clientSatisfaction";
import { TREND_DELTA_KEYS, TREND_KEYS, TREND_VARIANT } from "./clientLabels";

const PAGE_SIZE = 20;
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Cuántas de sus últimas calificaciones se dibujan en la fila. */
const HISTORY_DOTS = 8;

const TREND_ICON: Readonly<Record<ClientTrend, React.ReactNode>> = {
  up: <ArrowUpRight />,
  down: <ArrowDownRight />,
  steady: <ArrowRight />,
  single: <Minus />,
};

export interface SatisfactionClientsProps {
  rows: readonly ClientSatisfaction[];
  views: readonly DataListView[];
  view: ClientView;
  onViewChange: (view: ClientView) => void;
  sort: ClientSort;
  onSort: (key: ClientSortKey) => void;
  /** El cambio «por respuesta / por cliente» y los filtros que comparten (periodo, panel). */
  filters: React.ReactNode;
  onOpen: (row: ClientSatisfaction) => void;
  onClearFilters: () => void;
  nothing: boolean;
  filtered: boolean;
}

/**
 * Satisfacción por cliente: una fila por cliente con todas sus calificaciones juntas —cuántas, su promedio ponderado
 * (lo reciente pesa más), hacia dónde va y su historial en puntos— y lo que tiene pendiente. Por defecto, del peor
 * ponderado al mejor. Tocar un cliente abre su historial completo.
 */
export function SatisfactionClients({ rows, views, view, onViewChange, sort, onSort, filters, onOpen, onClearFilters, nothing, filtered }: SatisfactionClientsProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const sortProps = (key: ClientSortKey) => ({ sortActive: sort.key === key, sortDirection: sort.key === key ? sort.dir : undefined, onSort: () => onSort(key), labelStyle: "inherit" as const });
  const stars = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const name = (row: ClientSatisfaction) => (
    <button type="button" onClick={() => onOpen(row)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
      {row.clientName}
    </button>
  );
  const trendBadge = (row: ClientSatisfaction) => (
    <Badge variant={TREND_VARIANT[row.trend]} className="gap-1 [&>svg]:size-3.5">
      {TREND_ICON[row.trend]}
      {row.delta !== null && (row.trend === "up" || row.trend === "down") ? t(TREND_DELTA_KEYS[row.trend], { delta: stars(Math.abs(row.delta)) }) : t(TREND_KEYS[row.trend])}
    </Badge>
  );

  const columns: TableColumnSpec[] = [
    { id: "client", label: t("book.sat.column.client") },
    { id: "count", label: t("book.sat.clients.column.count") },
    { id: "weighted", label: t("book.sat.clients.column.weighted") },
    { id: "trend", label: t("book.sat.clients.column.trend") },
    { id: "last", label: t("book.sat.clients.column.last") },
    { id: "pending", label: t("book.sat.clients.column.pending") },
  ];
  const cells: TableColumnCells<ClientSatisfaction> = {
    client: {
      headClassName: "w-[15rem]",
      head: <SortOnlyHeader label={t("book.sat.column.client")} {...sortProps("client")} />,
      cell: (row) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={row.clientName} avatarUrl={row.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            {name(row)}
            <span className="text-xs text-text-muted">{t("book.sat.clients.barbers", { count: row.barbers })}</span>
          </span>
        </span>
      ),
    },
    count: {
      headClassName: "w-[9rem]",
      head: <SortOnlyHeader label={t("book.sat.clients.column.count")} {...sortProps("count")} />,
      cell: (row) => (
        <span className="flex flex-col gap-1">
          <span className="tabular-nums text-text-primary">{t("book.sat.clients.count", { count: row.count })}</span>
          <RatingDots responses={row.responses} />
        </span>
      ),
    },
    weighted: {
      headClassName: "w-[10rem]",
      head: <SortOnlyHeader label={t("book.sat.clients.column.weighted")} {...sortProps("weighted")} />,
      cell: (row) => (
        <span className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5">
            <span className="text-base font-semibold tabular-nums text-text-primary">{stars(row.weighted)}</span>
            <Rating value={Math.round(row.weighted)} readOnly size="sm" label={t("book.sat.clients.weightedAria", { value: stars(row.weighted) })} />
          </span>
          {row.count > 1 && row.average !== row.weighted && <span className="text-xs text-text-muted">{t("book.sat.clients.simple", { value: stars(row.average) })}</span>}
        </span>
      ),
    },
    trend: { headClassName: "w-[10rem]", head: <SortOnlyHeader label={t("book.sat.clients.column.trend")} {...sortProps("trend")} />, cell: trendBadge },
    last: {
      headClassName: "w-[10rem]",
      head: <SortOnlyHeader label={t("book.sat.clients.column.last")} {...sortProps("last")} />,
      cell: (row) => (
        <span className="flex flex-col gap-0.5">
          <Rating value={row.last.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(row.last.rating) })} />
          <span className="text-xs text-text-muted">{t("book.sat.list.visit", { barber: row.last.barberName, date: formatDate(new Date(row.last.answeredAt), SHORT) })}</span>
        </span>
      ),
    },
    pending: {
      headClassName: "w-[9rem]",
      head: t("book.sat.clients.column.pending"),
      cell: (row) => (row.open > 0 ? <Badge variant="negative">{t("book.sat.clients.open", { count: row.open })}</Badge> : <span className="text-text-muted">—</span>),
    },
  };

  return (
    <section aria-label={t("book.sat.clients.title")} data-testid="satisfaction-clients" className="scroll-mt-4">
      <DataListBlock
        tableId="clientes-satisfaccion-por-cliente"
        title={t("book.sat.clients.title")}
        description={t("book.sat.clients.hint")}
        views={views}
        view={view}
        onViewChange={(id) => onViewChange(id as ClientView)}
        viewsLabel={t("book.sat.clients.views")}
        viewsVariant="select"
        noun={t("book.sat.clients.noun")}
        gender="m"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.clientId}
        getRowLabel={(row) => row.clientName}
        searchBy={(row) => `${row.clientName} · ${row.responses.map((item) => item.barberName).join(" ")}`}
        searchPlaceholder={t("book.sat.clients.search")}
        pageSize={PAGE_SIZE}
        fit
        filters={filters}
        emptyState={
          nothing ? (
            <EmptyState icon="survey" title={t("book.sat.empty.title")} description={t("book.sat.empty.hint")} />
          ) : (
            <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
              <p>{t("book.emptyFiltered")}</p>
              {filtered && (
                <Button size="sm" variant="outline" onClick={onClearFilters}>
                  {t("book.clearFilters")}
                </Button>
              )}
            </div>
          )
        }
        renderListItem={(row) => (
          <ListItem
            leading={<CustomerAvatar name={row.clientName} avatarUrl={row.avatarUrl} />}
            title={name(row)}
            description={t("book.sat.clients.rowSummary", { count: row.count, value: stars(row.weighted) })}
            meta={trendBadge(row)}
          />
        )}
      />
    </section>
  );
}

/**
 * Sus últimas calificaciones como puntos, de la más vieja a la más nueva: alto y dorado si fue buena, bajo y rojo si
 * fue mala. Se lee de un vistazo si va subiendo o bajando sin abrir nada.
 */
export function RatingDots({ responses, max = HISTORY_DOTS }: { responses: readonly { id: string; rating: number }[]; max?: number }) {
  const t = useAppT();
  const shown = [...responses].slice(0, max).reverse();
  return (
    <span className="flex h-4 items-end gap-0.5" role="img" aria-label={t("book.sat.clients.dotsAria", { ratings: shown.map((item) => item.rating).join(", ") })}>
      {shown.map((item) => (
        <span
          key={item.id}
          aria-hidden
          className={cn("w-1.5 rounded-full", item.rating <= 2 ? "bg-status-negative" : item.rating === 3 ? "bg-primary/50" : "bg-primary")}
          style={{ height: `${(item.rating / 5) * 100}%` }}
        />
      ))}
    </span>
  );
}
