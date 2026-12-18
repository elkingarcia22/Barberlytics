import { cn } from "@/lib/utils";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { FilterSortHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { formatAgo } from "@/features/customers/customersUtils";
import { QUEUE_REASONS, REASON_KEYS, STAGES, STAGE_KEYS, rhythmLabel } from "./bookModel";
import { CountedOption } from "./bookShared";
import { CALL_WHY_KEYS, callWhyOf } from "./followUpModel";
import {
  DESK,
  DUE_BUCKETS,
  DUE_KEYS,
  TICKET_KEYS,
  TICKET_TIERS,
  assigneeOf,
  countBy,
  dueBucketOf,
  ticketTierOf,
  QUEUE_TASKS,
  TASK_KEYS,
  type QueueFilters,
  type QueueSort,
  type QueueSortKey,
  type TicketCuts,
} from "./followUpQueueModel";
import type { QueueItem } from "./followUpTypes";
import type { BookStage } from "./types";
import { StatusBadge } from "@/components/data-display";

export const TASK_VARIANT = { reschedule: "positive", callBack: "warning", call: "outline", write: "info" } as const;

export const REASON_VARIANT = {
  slipping: "warning",
  late: "warning",
  noSecond: "info",
  lost: "negative",
  unreliable: "negative",
  birthday: "info",
  anniversary: "info",
  visitMilestone: "info",
  firstThanks: "info",
  expiring: "warning",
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

/** El porqué de la tarea, en una línea: por qué se llama, cuándo se le escribió o lo que contestó. */
export function useTaskWhy(): (item: QueueItem) => string | null {
  const t = useAppT();
  const { formatRelativeTime } = useLocale();
  return (item) => {
    switch (item.task) {
      case "reschedule":
        return item.note ?? t(item.response === "booked" ? "book.fu.taskWhy.booked" : "book.fu.taskWhy.later");
      case "callBack":
        return item.contactedAt ? t("book.fu.taskWhy.callBack", { ago: formatAgo(item.contactedAt, formatRelativeTime) }) : null;
      case "call": {
        // Con una queja sin resolver se llama por ella: es lo primero que hay que saber.
        if (item.complaint) return t("book.fu.taskWhy.complaint", { rating: item.complaint.rating });
        const why = callWhyOf(item);
        return why ? t(CALL_WHY_KEYS[why], { count: why === "misses" ? item.misses : item.attempts }) : null;
      }
      case "write":
        return null;
    }
  };
}

/**
 * Las columnas de «Por hacer», cada una con su orden y, donde la columna tiene valores, su filtro:
 * el cliente por etapa, el motivo, el responsable, el canal, cuánto hace que debía volver y lo que deja.
 */
/*
 * Anchos de las columnas cortas, en `rem` y algo mayores en pantallas muy anchas (con `table-fixed` el navegador no
 * respeta un `clamp()` con porcentajes en una celda): caben título, orden y filtro sin dejarles aire de sobra.
 * Cliente no declara ancho: se queda con todo lo demás (la tabla usa `fit`). Suman unos 790 px; por eso la tanda
 * pasa a lista por debajo de `QUEUE_FIT_MIN_WIDTH`, cuando a Cliente le quedarían menos de ~180 px. Los anchos salen de medir lo que pide cada título
 * con su orden y su filtro (Responsable, 148 px).
 */
export const QUEUE_FIT_MIN_WIDTH = 970;
export function useQueueTable({ items, filters, setFilter, sort, onSort, nameOf, showMoney, cuts, onOpen }: QueueTableInput): { columns: TableColumnSpec[]; cells: TableColumnCells<QueueItem> } {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber, formatRelativeTime } = useLocale();
  const describe = useDescribeQueueItem();
  const taskWhy = useTaskWhy();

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
  const taskCounts = countBy<string>(items, (item) => item.task);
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
    { id: "task", label: t("book.fu.column.task") },
    { id: "reason", label: t("book.fu.column.reason") },
    { id: "assignee", label: t("book.fu.column.assignee") },
    { id: "due", label: t("book.fu.column.due"), hiddenByDefault: true },
    ...(showMoney ? [{ id: "ticket", label: t("book.fu.column.ticket") }] : []),
  ];

  const cells: TableColumnCells<QueueItem> = {
    client: {
      head: filterHead("stage", t("book.fu.column.client"), present(STAGES, stageCounts, filters.stage), stageCounts, (value) => t(STAGE_KEYS[value as BookStage]), "client"),
      cell: (item) => (
        <span className="flex min-w-0 items-center gap-3">
          <span className="shrink-0">
            <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
          </span>
          <span className="flex min-w-0 flex-col">
            <button
              type="button"
              onClick={() => onOpen(item)}
              className="max-w-full truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {item.name}
            </button>
            <span className="truncate text-xs text-text-muted">{describe(item)}</span>
          </span>
        </span>
      ),
    },
    reason: {
      head: filterHead("reason", t("book.fu.column.reason"), present(QUEUE_REASONS, reasonCounts, filters.reason), reasonCounts, (value) => t(REASON_KEYS[value as QueueItem["reason"]]), "reason"),
      headClassName: "w-[8.5rem] 2xl:w-[9.5rem]",
      cell: (item) => <StatusBadge truncate vocabulary={REASON_VARIANT} status={item.reason} label={t(REASON_KEYS[item.reason])} />,
    },
    assignee: {
      head: filterHead("assignee", t("book.fu.column.assignee"), assignees, assigneeCounts, assigneeLabel, "assignee"),
      headClassName: "w-[9.25rem] 2xl:w-[10rem]",
      cell: (item) => <span className="block truncate">{assigneeLabel(assigneeOf(item))}</span>,
      cellClassName: "text-text-secondary",
    },
    task: {
      head: filterHead("task", t("book.fu.column.task"), present(QUEUE_TASKS, taskCounts, filters.task), taskCounts, (value) => t(TASK_KEYS[value as QueueItem["task"]]), "task"),
      headClassName: "w-[14rem] 2xl:w-[16rem]",
      cell: (item) => {
        const why = taskWhy(item);
        return (
          <span className="flex min-w-0 flex-col items-start gap-0.5">
            <StatusBadge truncate vocabulary={TASK_VARIANT} status={item.task} label={t(TASK_KEYS[item.task])} />
            {why && <span className={cn("block max-w-full truncate text-xs", item.complaint && item.task === "call" ? "font-medium text-status-negative" : "text-text-muted")}>{why}</span>}
          </span>
        );
      },
    },
    due: {
      head: filterHead("due", t("book.fu.column.due"), present(DUE_BUCKETS, dueCounts, filters.due), dueCounts, (value) => t(DUE_KEYS[value as keyof typeof DUE_KEYS]), "due"),
      headClassName: "w-[9rem] 2xl:w-[9.5rem]",
      cell: (item) => (item.expectedAt === null ? <span className="text-text-muted">—</span> : <span className="block truncate">{formatAgo(item.expectedAt, formatRelativeTime)}</span>),
      cellClassName: "text-text-secondary",
    },
    ticket: {
      head: filterHead("ticket", t("book.fu.column.ticket"), present(TICKET_TIERS, ticketCounts, filters.ticket), ticketCounts, (value) => t(TICKET_KEYS[value as keyof typeof TICKET_KEYS]), "ticket", "right"),
      headClassName: "w-[9rem] 2xl:w-[9.5rem] text-right",
      cell: (item) => <span className="block truncate">{item.ticket === null ? "—" : formatMoney(item.ticket)}</span>,
      cellClassName: "text-right tabular-nums",
    },
  };

  return { columns, cells };
}
