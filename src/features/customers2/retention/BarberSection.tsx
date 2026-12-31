import * as React from "react";
import { useSearchParams } from "react-router";
import { Star } from "@/icons/glyphs/Star";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName } from "@/features/customers/customersUtils";
import { ANY, PanelSelect } from "../BookFiltersPanel";
import { CountedOption } from "../bookShared";
import { PanelSwitch } from "../FollowUpQueueFilters";
import type { RetentionReport } from "../retentionTypes";
import {
  ACTIVE_BUCKETS,
  BARBER_PANEL_KEYS,
  BARBER_PARAM,
  BARBER_SORT_PARAM,
  EARNED_BUCKETS,
  KEEP_BUCKETS,
  YES_NO,
  activeBucketOf,
  atRiskOf,
  countBarbers,
  earnedBucketOf,
  firstTimersOf,
  keepBucketOf,
  matchesBarber,
  panelBarberFilterCount,
  parseBarberFilters,
  parseBarberSort,
  type BarberFilters,
} from "./barberTableModel";
import { barberRowsOf, nextBarberSort, shopKeepRateOf, sortBarbers, type BarberRow, type BarberSortKey } from "./retentionModel";
import { usePercent } from "./retentionFormat";
import { BarberOverview } from "./BarberOverview";
import { useRatingsCross } from "./useRatingsCross";
import { FilterPanel } from "@/components/filters";

const RATING: Intl.NumberFormatOptions = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

type ColumnFilterKey = "earned" | "active" | "atRisk" | "firstTimers" | "keep";

type ShortColumn = "earned" | "active" | "atRisk" | "firstTimers" | "kept" | "left" | "came" | "shopServed";

/** Cada columna de cifras: su nombre completo y el de una palabra, que es el que va en el encabezado. */
const COLUMN_KEYS: Readonly<Record<ShortColumn, { full: AppMessageKey; short: AppMessageKey }>> = {
  earned: { full: "book.ret.barbers.earned", short: "book.ret.barbers.col.earned" },
  active: { full: "book.ret.barbers.active", short: "book.ret.barbers.col.active" },
  atRisk: { full: "book.ret.barbers.atRisk", short: "book.ret.barbers.col.atRisk" },
  firstTimers: { full: "book.ret.barbers.firstTimers", short: "book.ret.barbers.col.firstTimers" },
  kept: { full: "book.ret.barbers.kept", short: "book.ret.barbers.col.kept" },
  left: { full: "book.ret.barbers.left", short: "book.ret.barbers.col.left" },
  came: { full: "book.ret.barbers.came", short: "book.ret.barbers.col.came" },
  shopServed: { full: "book.ret.barbers.shopServed", short: "book.ret.barbers.col.shopServed" },
};

/** El nombre de cada tramo, por columna. */
const OPTION_KEYS: Readonly<Record<ColumnFilterKey, Readonly<Record<string, AppMessageKey>>>> = {
  earned: { none: "book.ret.barbers.f.earned.none", few: "book.ret.barbers.f.earned.few", many: "book.ret.barbers.f.earned.many" },
  active: { all: "book.ret.barbers.f.active.all", most: "book.ret.barbers.f.active.most", few: "book.ret.barbers.f.active.few", none: "book.ret.barbers.f.active.none" },
  atRisk: { yes: "book.ret.barbers.f.atRisk.yes", no: "book.ret.barbers.f.atRisk.no" },
  firstTimers: { yes: "book.ret.barbers.f.firstTimers.yes", no: "book.ret.barbers.f.firstTimers.no" },
  keep: { above: "book.ret.barbers.f.keep.above", below: "book.ret.barbers.f.keep.below", none: "book.ret.barbers.f.keep.none" },
};

/**
 * «Por barbero»: la cartera de cada uno —los clientes que se ganó, qué parte sigue viniendo, cuántos se le están
 * alejando y lo que dejaban— y cómo le va con los nuevos que atiende frente a la barbería. Cada columna ordena y filtra
 * por tramos con su conteo; el panel «Filtros», junto al buscador, guarda lo que no tiene columna (sede y solo lo que
 * hay que atender). Todo vive en la URL. El nombre abre su cartera. Es de lectura reservada.
 */
export function BarberSection({ report, onBarber }: { report: RetentionReport; onBarber: (id: string) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const [params, setParams] = useSearchParams();
  const filters = parseBarberFilters(params);
  const sort = parseBarberSort(params);
  const shopKeep = shopKeepRateOf(report);
  const all = React.useMemo(() => barberRowsOf(report), [report]);
  const ratings = useRatingsCross();
  const compact = useCompactViewport();
  const shopRating = React.useMemo(() => {
    const list = [...ratings.barbers.values()];
    const count = list.reduce((sum, item) => sum + item.count, 0);
    return count === 0 ? null : list.reduce((sum, item) => sum + item.average * item.count, 0) / count;
  }, [ratings.barbers]);
  const rows = sortBarbers(
    all.filter((row) => matchesBarber(row, filters, shopKeep)),
    sort,
  );

  const update = (changes: Record<string, string | null>) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  const setFilter = <K extends keyof BarberFilters>(key: K, value: BarberFilters[K]) => update({ [BARBER_PARAM[key]]: value });
  const onSort = (key: BarberSortKey) => {
    const next = nextBarberSort(sort, key);
    update({ [BARBER_SORT_PARAM.key]: next.key, [BARBER_SORT_PARAM.dir]: next.dir });
  };

  const sortProps = (key: BarberSortKey, align?: "right") => ({ sortActive: sort.key === key, sortDirection: sort.key === key ? sort.dir : undefined, onSort: () => onSort(key), labelStyle: "inherit" as const, align });
  /** El encabezado va en una palabra para que la tabla quepa entera; el nombre completo sale al pasar por él. */
  const withFullName = (column: ShortColumn, head: React.ReactNode) => <div title={t(COLUMN_KEYS[column].full)}>{head}</div>;
  /** El encabezado que ordena y filtra por un tramo a la vez, con cuántos barberos hay en cada uno. */
  const filterHead = (key: ColumnFilterKey, column: ShortColumn, options: readonly string[], valueOf: (row: BarberRow) => string, sortKey: BarberSortKey) => {
    const counts = countBarbers(all, valueOf);
    const current = filters[key];
    return withFullName(
      column,
      <FilterSortHeader
        single
        label={t(COLUMN_KEYS[column].short)}
        filterLabel={t(COLUMN_KEYS[column].full)}
        options={options.filter((option) => (counts.get(option) ?? 0) > 0 || option === current)}
        selected={new Set(current === null ? [] : [current])}
        optionLabel={(value) => <CountedOption label={t(OPTION_KEYS[key][value])} count={formatNumber(counts.get(value) ?? 0)} />}
        onToggleFilter={(value) => setFilter(key, (current === value ? null : value) as BarberFilters[typeof key])}
        onClearFilter={() => setFilter(key, null)}
        {...sortProps(sortKey, "right")}
      />,
    );
  };
  const sortHead = (column: ShortColumn & BarberSortKey) => withFullName(column, <SortOnlyHeader label={t(COLUMN_KEYS[column].short)} {...sortProps(column, "right")} />);
  const number = "text-right tabular-nums";

  const columns: TableColumnSpec[] = [
    { id: "barber", label: t("book.ret.barbers.barber") },
    { id: "earned", label: t("book.ret.barbers.earned") },
    { id: "active", label: t("book.ret.barbers.active") },
    { id: "atRisk", label: t("book.ret.barbers.atRisk") },
    { id: "firstTimers", label: t("book.ret.barbers.firstTimers") },
    { id: "keepRate", label: t("book.ret.barbers.kept") },
    { id: "rating", label: t("book.ret.barbers.rating") },
    { id: "left", label: t("book.ret.barbers.left") },
    { id: "came", label: t("book.ret.barbers.came"), hiddenByDefault: true },
    { id: "shopServed", label: t("book.ret.barbers.shopServed"), hiddenByDefault: true },
  ];
  const cells: TableColumnCells<BarberRow> = {
    barber: {
      head: <SortOnlyHeader label={t("book.ret.barbers.barber")} {...sortProps("barber")} />,
      cell: (row) => (
        <button
          type="button"
          onClick={() => onBarber(row.id)}
          className="flex items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t("book.ret.barbers.open", { name: row.name })}
        >
          <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />
          <span className="font-medium text-text-primary hover:underline">{row.name}</span>
        </button>
      ),
    },
    earned: { head: filterHead("earned", "earned", EARNED_BUCKETS, earnedBucketOf, "earned"), cell: (row) => formatNumber(row.earned.length), cellClassName: number },
    active: { head: filterHead("active", "active", ACTIVE_BUCKETS, activeBucketOf, "active"), cell: (row) => percent(row.activeShare), cellClassName: number },
    atRisk: {
      head: filterHead("atRisk", "atRisk", YES_NO, atRiskOf, "atRisk"),
      cell: (row) =>
        row.atRisk.length === 0 ? (
          "—"
        ) : (
          <span>
            {formatNumber(row.atRisk.length)} <span className="text-text-muted">· {formatMoney(row.atRiskValue)}</span>
          </span>
        ),
      cellClassName: number,
    },
    firstTimers: { head: filterHead("firstTimers", "firstTimers", YES_NO, firstTimersOf, "firstTimers"), cell: (row) => formatNumber(row.firstTimers), cellClassName: number },
    keepRate: {
      head: filterHead("keep", "kept", KEEP_BUCKETS, (row) => keepBucketOf(row, shopKeep), "keepRate"),
      cell: (row) => <KeepRate value={row.keepRate} shop={shopKeep} label={percent(row.keepRate)} />,
      cellClassName: number,
    },
    rating: {
      head: <span className="block text-right">{t("book.ret.barbers.rating")}</span>,
      cell: (row) => {
        const rating = ratings.barbers.get(row.id);
        if (!rating) return <span className="text-text-muted">—</span>;
        const below = shopRating !== null && rating.average < shopRating;
        return (
          <span className="inline-flex items-center justify-end gap-1" title={t("book.ret.barbers.ratingHint", { count: formatNumber(rating.count), shop: shopRating === null ? "—" : formatNumber(shopRating, RATING) })}>
            <Star aria-hidden className="size-3.5 fill-status-caution text-status-caution" />
            <span className={cn(below && "text-status-warning")}>{formatNumber(rating.average, RATING)}</span>
          </span>
        );
      },
      cellClassName: number,
    },
    left: {
      head: sortHead("left"),
      cell: (row) =>
        row.left === 0 ? (
          "—"
        ) : (
          <span className={cn(row.switchWarn && "text-status-warning")} title={row.switchWarn ? t("book.ret.barbers.leftWarn", { share: percent(row.switchLimit) }) : undefined}>
            {formatNumber(row.left)} <span className={row.switchWarn ? undefined : "text-text-muted"}>· {percent(row.leftShare)}</span>
          </span>
        ),
      cellClassName: number,
    },
    came: { head: sortHead("came"), cell: (row) => (row.came === 0 ? "—" : formatNumber(row.came)), cellClassName: number },
    shopServed: { head: sortHead("shopServed"), cell: (row) => formatNumber(row.shopServed), cellClassName: number },
  };

  const branches = [...new Set(all.flatMap((row) => row.branchIds))].sort((a, b) => branchName(a).localeCompare(branchName(b), "es"));
  const clearAll = () => update(Object.fromEntries(Object.values(BARBER_PARAM).map((key) => [key, null])));
  const anyFilter = Object.values(filters).some((value) => value !== null);

  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="retention-barbers">
      <BarberOverview rows={all} shopKeep={shopKeep} onBarber={onBarber} onFilter={(filter) => update({ [BARBER_PARAM[filter]]: filter === "keep" ? "below" : "yes" })} />
      <DataListBlock
        tableId="clientes-retencion-barberos"
        hostsScreenActions
        title={t("book.ret.barbers.title")}
        noun={t("book.ret.barbers.noun")}
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} · ${row.branchIds.map(branchName).join(" · ")}`}
        searchPlaceholder={t("book.ret.barbers.search")}
        pageSize={20}
        // En pantalla chica no caben diez columnas: cada barbero es una fila con lo que lo compara, y tocarla abre su cartera.
        renderListItem={
          compact
            ? (row) => (
                <ListItem
                  leading={<CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} />}
                  title={row.name}
                  description={t("book.ret.barbers.rowSummary", { earned: formatNumber(row.earned.length), active: percent(row.activeShare) })}
                  meta={
                    <span className="flex flex-col items-end">
                      <span className={cn("text-sm font-semibold", row.keepRate !== null && shopKeep !== null && row.keepRate < shopKeep ? "text-status-warning" : "text-text-primary")}>{percent(row.keepRate)}</span>
                      <span>{t("book.ret.barbers.rowKept")}</span>
                    </span>
                  }
                  onClick={() => onBarber(row.id)}
                />
              )
            : undefined
        }
        filters={
          <BarberFiltersPanel
            filters={filters}
            onFilter={setFilter}
            branches={branches}
            counts={{ attention: all.filter((row) => matchesBarber(row, { ...filters, attention: "yes" }, shopKeep)).length }}
          />
        }
        noMatch={{ title: t("book.ret.barbers.empty"), description: anyFilter ? t("book.ret.barbers.emptyHint") : undefined, onClear: anyFilter ? clearAll : undefined, clearLabel: t("book.clearFilters") }}
      />
      <p className="text-ui text-text-muted lg:line-clamp-1">{t("book.ret.barbers.description", { shop: percent(shopKeep) })}</p>
    </div>
  );
}

/** «Filtros» de la cartera: lo que no tiene columna. Lo de columna se pone y se quita en su encabezado. */
function BarberFiltersPanel({
  filters,
  onFilter,
  branches,
  counts,
}: {
  filters: BarberFilters;
  onFilter: <K extends keyof BarberFilters>(key: K, value: BarberFilters[K]) => void;
  branches: readonly string[];
  counts: { attention: number };
}) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const active = panelBarberFilterCount(filters);
  return (
    <FilterPanel
      count={active}
      onClear={() => BARBER_PANEL_KEYS.forEach((key) => onFilter(key, null))}
      label={t("calendar.filters.button")}
      ariaLabel={t("book.ret.barbers.filters")}
      clearLabel={t("calendar.filters.clear")}
      testId="retention-barbers-filters"
    >
      {branches.length > 1 && (
        <PanelSelect
          id="cartera-sede"
          label={t("book.column.branch")}
          value={filters.branch}
          anyLabel={t("book.filter.anyBranch")}
          onChange={(value) => onFilter("branch", value === ANY ? null : value)}
          options={branches.map((id) => ({ value: id, label: branchName(id) }))}
        />
      )}
      <PanelSwitch
        id="cartera-atender"
        label={t("book.ret.barbers.f.attention")}
        hint={t("book.ret.barbers.f.attentionHint", { count: formatNumber(counts.attention) })}
        checked={filters.attention !== null}
        onChange={(checked) => onFilter("attention", checked ? "yes" : null)}
      />
    </FilterPanel>
  );
}

/** Qué parte de sus nuevos volvió con él, con una barrita y la marca de la barbería para comparar de un vistazo. */
function KeepRate({ value, shop, label }: { value: number | null; shop: number | null; label: string }) {
  if (value === null) return <span className="text-text-muted">—</span>;
  const below = shop !== null && value < shop;
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span aria-hidden className="relative hidden h-1.5 w-12 overflow-hidden rounded-full bg-border-strong/50 sm:block">
        <span className={cn("absolute inset-y-0 left-0 rounded-full", below ? "bg-status-warning" : "bg-primary")} style={{ width: `${value}%` }} />
        {shop !== null && <span className="absolute inset-y-[-2px] w-px bg-text-primary/70" style={{ left: `${shop}%` }} />}
      </span>
      {/* Ancho fijo: así todas las barras empiezan en el mismo sitio. */}
      <span className={cn("min-w-[6ch]", below && "text-status-warning")}>{label}</span>
    </span>
  );
}
