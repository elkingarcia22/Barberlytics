import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { FilterSortHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { formatAgo } from "@/features/customers/customersUtils";
import { QUEUE_REASONS, REASON_KEYS, STAGES, STAGE_KEYS, rhythmLabel } from "./bookModel";
import { CountedOption } from "./bookShared";
import { CALL_WHY_KEYS, callWhyOf } from "./followUpModel";
import {
  CHANNELS,
  DESK,
  DUE_BUCKETS,
  DUE_KEYS,
  TICKET_KEYS,
  TICKET_TIERS,
  assigneeOf,
  countBy,
  dueBucketOf,
  ticketTierOf,
  type QueueFilters,
  type QueueSort,
  type QueueSortKey,
  type TicketCuts,
} from "./followUpQueueModel";
import type { QueueItem } from "./followUpTypes";
import type { BookStage } from "./types";

export const REASON_VARIANT = {
  slipping: "warning",
  late: "warning",
  noSecond: "info",
  lost: "negative",
  unreliable: "negative",
  birthday: "info",
} as const;

type SetFilter = <K extends keyof QueueFilters>(key: K, value: QueueFilters[K]) => void;

export interface QueueTableInput {
  /** La tanda entera: de ella salen las opciones de cada columna y su recuento. */
  items: readonly QueueItem[];
  filters: QueueFilters;
  setFilter: SetFilter;
  sort: QueueSort | null;
  onSort: (key: QueueSortKey) => void;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  cuts: TicketCuts | null;
  /** Abrir el caso del cliente (su panel). */
  onOpen: (item: QueueItem) => void;
}

/** La línea bajo el nombre: su ritmo y cuándo vino por última vez. */
export function useDescribeQueueItem(): (item: QueueItem) => string {
  const t = useAppT();
  const { formatDate, formatRelativeTime } = useLocale();
  return (item) => {
    if (item.pausedUntil) return t("book.fu.pausedUntil", { date: formatDate(new Date(item.pausedUntil), { weekday: "short", day: "numeric", month: "short" }) });
    const rhythm = item.rhythmDays === null ? t("book.rhythm.none") : t(rhythmLabel(item.rhythmDays).key, { count: rhythmLabel(item.rhythmDays).count });
    const last = item.lastVisitAt ? t("book.fu.lastVisit", { ago: formatAgo(item.lastVisitAt, formatRelativeTime) }) : null;
    return [rhythm, last].filter(Boolean).join(" · ");
  };
}

/**
 * Las columnas de «Por hacer», cada una con su orden y, donde la columna tiene valores, su filtro:
 * el cliente por etapa, el motivo, el responsable, el canal, cuánto hace que debía volver y lo que deja.
 */
export function useQueueTable({ items, filters, setFilter, sort, onSort, nameOf, showMoney, cuts, onOpen }: QueueTableInput): { columns: TableColumnSpec[]; cells: TableColumnCells<QueueItem> } {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber, formatRelativeTime } = useLocale();
  const describe = useDescribeQueueItem();

  const sortProps = (key: QueueSortKey) => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => onSort(key), labelStyle: "inherit" as const });
  /** El encabezado que ordena y filtra por un valor a la vez, con cuántos hay de cada uno. */
  const filterHead = <K extends keyof QueueFilters>(key: K, label: string, options: readonly string[], counts: Map<string, number>, optionLabel: (value: string) => string, sortKey: QueueSortKey, align?: "right") => (
    <FilterSortHeader
      single
      align={align}
      label={label}
      options={options}
      selected={new Set(filters[key] === null ? [] : [String(filters[key])])}
      optionLabel={(value) => <CountedOption label={optionLabel(value)} count={formatNumber(counts.get(value) ?? 0)} />}
      onToggleFilter={(value) => setFilter(key, (filters[key] === value ? null : value) as QueueFilters[K])}
      onClearFilter={() => setFilter(key, null)}
      {...sortProps(sortKey)}
    />
  );

  const stageCounts = countBy<string>(items, (item) => item.stage);
  const reasonCounts = countBy<string>(items, (item) => item.reason);
  const assigneeCounts = countBy<string>(items, assigneeOf);
  const channelCounts = countBy<string>(items, (item) => item.channel);
  const dueCounts = countBy<string>(items, (item) => dueBucketOf(item));
  const ticketCounts = countBy<string>(items, (item) => ticketTierOf(item, cuts));
  const present = (options: readonly string[], counts: Map<string, number>, current: string | null) => options.filter((id) => (counts.get(id) ?? 0) > 0 || id === current);
  const assignees = [...assigneeCounts.keys()].sort((a, b) => assigneeLabel(a).localeCompare(assigneeLabel(b), "es"));
  function assigneeLabel(id: string) {
    return id === DESK ? t("book.fu.assignee.desk") : (nameOf(id) ?? id);
  }

  const columns: TableColumnSpec[] = [
    { id: "select", label: t("column.selection"), fixed: true },
    { id: "client", label: t("book.fu.column.client") },
    { id: "reason", label: t("book.fu.column.reason") },
    { id: "assignee", label: t("book.fu.column.assignee") },
    { id: "channel", label: t("book.fu.column.channel") },
    { id: "due", label: t("book.fu.column.due") },
    ...(showMoney ? [{ id: "ticket", label: t("book.fu.column.ticket") }] : []),
  ];

  const cells: TableColumnCells<QueueItem> = {
    client: {
      head: filterHead("stage", t("book.fu.column.client"), present(STAGES, stageCounts, filters.stage), stageCounts, (value) => t(STAGE_KEYS[value as BookStage]), "client"),
      cell: (item) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            <button
              type="button"
              onClick={() => onOpen(item)}
              className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {item.name}
            </button>
            <span className="text-xs text-text-muted">{describe(item)}</span>
          </span>
        </span>
      ),
    },
    reason: {
      head: filterHead("reason", t("book.fu.column.reason"), present(QUEUE_REASONS, reasonCounts, filters.reason), reasonCounts, (value) => t(REASON_KEYS[value as QueueItem["reason"]]), "reason"),
      cell: (item) => <Badge variant={REASON_VARIANT[item.reason]}>{t(REASON_KEYS[item.reason])}</Badge>,
    },
    assignee: {
      head: filterHead("assignee", t("book.fu.column.assignee"), assignees, assigneeCounts, assigneeLabel, "assignee"),
      cell: (item) => assigneeLabel(assigneeOf(item)),
      cellClassName: "text-text-secondary",
    },
    channel: {
      head: filterHead("channel", t("book.fu.column.channel"), present(CHANNELS, channelCounts, filters.channel), channelCounts, (value) => t(value === "message" ? "book.fu.channel.message" : "book.fu.channel.call"), "channel"),
      cell: (item) => {
        const why = callWhyOf(item);
        return (
          <span className="flex flex-col items-start gap-0.5">
            <Badge variant={item.channel === "message" ? "info" : "outline"}>{t(item.channel === "message" ? "book.fu.channel.message" : "book.fu.channel.call")}</Badge>
            {why && <span className="text-xs text-text-muted">{t(CALL_WHY_KEYS[why], { count: why === "misses" ? item.misses : item.attempts })}</span>}
          </span>
        );
      },
    },
    due: {
      head: filterHead("due", t("book.fu.column.due"), present(DUE_BUCKETS, dueCounts, filters.due), dueCounts, (value) => t(DUE_KEYS[value as keyof typeof DUE_KEYS]), "due"),
      cell: (item) => (item.expectedAt === null ? <span className="text-text-muted">—</span> : formatAgo(item.expectedAt, formatRelativeTime)),
      cellClassName: "text-text-secondary whitespace-nowrap",
    },
    ticket: {
      head: filterHead("ticket", t("book.fu.column.ticket"), present(TICKET_TIERS, ticketCounts, filters.ticket), ticketCounts, (value) => t(TICKET_KEYS[value as keyof typeof TICKET_KEYS]), "ticket", "right"),
      headClassName: "text-right",
      cell: (item) => (item.ticket === null ? "—" : formatMoney(item.ticket)),
      cellClassName: "text-right tabular-nums",
    },
  };

  return { columns, cells };
}
