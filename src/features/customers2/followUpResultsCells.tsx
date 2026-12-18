import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { QUEUE_REASONS, REASON_KEYS } from "./bookModel";
import { CountedOption } from "./bookShared";
import { OUTCOME_KEYS } from "./followUpModel";
import { REPLIES, REPLY_KEYS, SHOWN_STATUSES, STATUS_CHIP_KEYS, STATUS_KEYS, STATUS_VARIANT, shownStatusOf, windowDayOf, type ResultsFilters, type ResultsSort, type ResultsSortKey } from "./followUpResultsModel";
import type { CallOutcome, ResultCase } from "./followUpTypes";
import { StatusBadge } from "@/components/data-display";

const SHORT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

type SetFilter = <K extends keyof ResultsFilters>(key: K, value: ResultsFilters[K]) => void;

export interface ResultsTableInput {
  /** Todos los casos visibles: de ellos salen las opciones de cada columna y su recuento. */
  items: readonly ResultCase[];
  filters: ResultsFilters;
  setFilter: SetFilter;
  sort: ResultsSort | null;
  onSort: (key: ResultsSortKey) => void;
  showMoney: boolean;
  onOpen: (item: ResultCase) => void;
}

/** Lo que contestó, con las palabras de su canal: al mensaje «Confirmó», a la llamada «Agendó». */
export function useResponseLabel(): (item: Pick<ResultCase, "channel" | "response">) => string | null {
  const t = useAppT();
  return (item) => (item.response === null ? null : t(item.channel === "call" ? OUTCOME_KEYS[item.response] : REPLY_KEYS[item.response]));
}

/** La línea bajo el estado: en qué día de su ventana va, cuándo volvió o cuándo vuelve a «Por hacer». */
export function useStatusDetail(): (item: ResultCase) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (item) => {
    if (item.status === "returned" && item.returnedAt) return t("book.res.detail.returned", { date: formatDate(new Date(item.returnedAt), SHORT) });
    if (item.status === "waiting") return t("book.res.detail.waiting", windowDayOf(item));
    return new Date(item.againAt).getTime() <= Date.now() ? t("book.res.detail.again") : t("book.res.detail.notReturned", { date: formatDate(new Date(item.againAt), SHORT) });
  };
}

/** Las columnas de «Resultados»: el cliente (y su motivo), el contacto, la respuesta, el estado y lo que dejó. */
export function useResultsTable({ items, filters, setFilter, sort, onSort, showMoney, onOpen }: ResultsTableInput): { columns: TableColumnSpec[]; cells: TableColumnCells<ResultCase> } {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatDate, formatNumber } = useLocale();
  const responseLabel = useResponseLabel();
  const statusDetail = useStatusDetail();

  const sortProps = (key: ResultsSortKey) => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => onSort(key), labelStyle: "inherit" as const });
  const count = (valueOf: (item: ResultCase) => string | null) => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const value = valueOf(item);
      if (value !== null) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
  };
  const filterHead = <K extends keyof ResultsFilters>(key: K, label: string, options: readonly string[], counts: Map<string, number>, optionLabel: (value: string) => string, sortKey: ResultsSortKey) => (
    <FilterSortHeader
      single
      label={label}
      options={options.filter((value) => (counts.get(value) ?? 0) > 0 || filters[key] === value)}
      selected={new Set(filters[key] === null ? [] : [String(filters[key])])}
      optionLabel={(value) => <CountedOption label={optionLabel(value)} count={formatNumber(counts.get(value) ?? 0)} />}
      onToggleFilter={(value) => setFilter(key, (filters[key] === value ? null : value) as ResultsFilters[K])}
      onClearFilter={() => setFilter(key, null)}
      {...sortProps(sortKey)}
    />
  );

  const columns: TableColumnSpec[] = [
    { id: "select", label: t("column.selection"), fixed: true },
    { id: "client", label: t("book.fu.column.client") },
    { id: "contact", label: t("book.res.column.contact") },
    { id: "response", label: t("book.res.column.response") },
    { id: "status", label: t("book.res.column.status") },
    ...(showMoney ? [{ id: "revenue", label: t("book.res.column.revenue") }] : []),
  ];

  /* Solo los motivos que hay: Seguimiento no muestra los momentos ni Fidelización los de recuperar. */
  const reasonCounts = count((item) => item.reason);
  const reasonOptions = QUEUE_REASONS.filter((reason) => (reasonCounts.get(reason) ?? 0) > 0 || filters.reason === reason);

  const cells: TableColumnCells<ResultCase> = {
    client: {
      head: filterHead("reason", t("book.fu.column.client"), reasonOptions, reasonCounts, (value) => t(REASON_KEYS[value as keyof typeof REASON_KEYS]), "client"),
      cell: (item) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            <button type="button" onClick={() => onOpen(item)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              {item.name}
            </button>
            <span className="text-xs text-text-muted">{item.reason ? t(REASON_KEYS[item.reason]) : "—"}</span>
          </span>
        </span>
      ),
    },
    contact: {
      head: <SortOnlyHeader label={t("book.res.column.contact")} {...sortProps("contact")} />,
      cell: (item) => (
        <span className="flex flex-col">
          <span className="whitespace-nowrap">{formatDate(new Date(item.startedAt), SHORT)}</span>
          <span className="text-xs text-text-muted">{item.heldOut ? t("book.res.contact.heldOut") : t(item.channel === "call" ? "book.res.contact.call" : "book.res.contact.message", { by: item.by })}</span>
        </span>
      ),
      cellClassName: "text-text-secondary",
    },
    response: {
      head: filterHead("response", t("book.res.column.response"), [...REPLIES, "none"], count((item) => (item.heldOut ? null : (item.response ?? "none"))), (value) => (value === "none" ? t("book.fu.reply.noAnswer") : t(REPLY_KEYS[value as CallOutcome])), "status"),
      cell: (item) => responseLabel(item) ?? <span className="text-text-muted">—</span>,
      cellClassName: "text-text-secondary",
    },
    status: {
      head: filterHead("status", t("book.res.column.status"), SHOWN_STATUSES, count((item) => shownStatusOf(item)), (value) => t(STATUS_CHIP_KEYS[value as keyof typeof STATUS_CHIP_KEYS]), "status"),
      cell: (item) => {
        const status = shownStatusOf(item);
        return (
          <span className="flex flex-col items-start gap-0.5">
            <StatusBadge vocabulary={STATUS_VARIANT} status={status} label={t(STATUS_KEYS[status])} />
            <span className="text-xs text-text-muted">{statusDetail(item)}</span>
          </span>
        );
      },
    },
    revenue: {
      head: <SortOnlyHeader align="right" label={t("book.res.column.revenue")} {...sortProps("revenue")} />,
      headClassName: "text-right",
      cell: (item) => (item.revenue === null || item.revenue === 0 ? "—" : formatMoney(item.revenue)),
      cellClassName: "text-right tabular-nums",
    },
  };

  return { columns, cells };
}
