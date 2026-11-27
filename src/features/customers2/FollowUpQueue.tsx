import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CalendarPlus, CirclePause, CirclePlay, Eye, Send, Settings2, Trash2 } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail, type RailActionSpec } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import type { TableActionsPlacement } from "@/components/data-display/table-config";
import { EmptyState } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName } from "@/features/customers/customersUtils";
import { QUEUE_REASONS, REASON_KEYS, type TodayReason } from "./bookModel";
import { PAUSE_DAYS, worthOf } from "./followUpModel";
import { QueueDateFilter, QueueFiltersPanel } from "./FollowUpQueueFilters";
import { REASON_VARIANT, useDescribeQueueItem, useQueueTable } from "./followUpQueueCells";
import { DESK, QUEUE_DIR_PARAM, QUEUE_PARAM, QUEUE_SORT_PARAM, assigneeOf, hasQueueFilters, matchesQueue, nextQueueSort, parseQueueFilters, parseQueueSort, sortQueue, ticketCutsOf, type QueueFilters, type QueueSortKey } from "./followUpQueueModel";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { useFollowUpActions } from "./useFollowUpActions";

const PAGE_SIZE = 20;
/** `?pausados=1`: la misma tabla, con los pausados en vez de los que tocan hoy. */
export const PAUSED_PARAM = "pausados";

export interface FollowUpQueueProps {
  data: FollowUpsResponse;
  nameOf: (id: string | null) => string | null;
  onOpen: (clientId: string) => void;
  onWrite: (items: readonly QueueItem[]) => void;
  onRules: () => void;
  /** Hay un panel encima: la barra no se usa mientras tanto. */
  blocked: boolean;
}

/**
 * «Por hacer» (docs/SEGUIMIENTO_REDISENO.md): quien pasó su ventana y no tiene cita, con los pausados en su
 * propio filtro. Lo que se hace vale para uno o para varios: escribir (quien gestiona), agendar, pausar,
 * reanudar o descartar; el detalle de cada uno, en su panel.
 */
export function FollowUpQueue({ data, nameOf, onOpen, onWrite, onRules, blocked }: FollowUpQueueProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const describe = useDescribeQueueItem();
  const [searchParams, setSearchParams] = useSearchParams();
  const [picked, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [placement, setPlacement] = React.useState<TableActionsPlacement>("rail");
  const clear = () => setSelected(new Set());
  const actions = useFollowUpActions(clear);
  const showMoney = perms.showMoney && perms.scope === "all";

  /* Filtros y orden viven en la URL: se comparten, sobreviven a recargar y la franja de motivos usa el mismo. */
  const setParams = (patch: Readonly<Record<string, string | null>>) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value === null) params.delete(key);
          else params.set(key, value);
        }
        return params;
      },
      { replace: true },
    );
    clear();
  };
  const paused = searchParams.get(PAUSED_PARAM) === "1";
  const filters = parseQueueFilters(searchParams);
  const setFilter = <K extends keyof QueueFilters>(key: K, value: QueueFilters[K]) => setParams({ [QUEUE_PARAM[key]]: value });
  const clearFilters = () => setParams(Object.fromEntries(Object.values(QUEUE_PARAM).map((key) => [key, null])));
  const reason = filters.reason;
  const setReason = (next: TodayReason | null) => setParams({ [QUEUE_PARAM.reason]: next, [PAUSED_PARAM]: null });
  const sort = parseQueueSort(searchParams);
  const sortBy = (key: QueueSortKey) => {
    const next = nextQueueSort(sort, key);
    setParams({ [QUEUE_SORT_PARAM]: next.key, [QUEUE_DIR_PARAM]: next.dir });
  };

  const active = React.useMemo(() => data.items.filter((item) => item.pausedUntil === null), [data.items]);
  const pausedItems = React.useMemo(() => data.items.filter((item) => item.pausedUntil !== null), [data.items]);
  const pool = paused ? pausedItems : active;
  /* Quien sale de la tabla (se le escribió, se pausó, se descartó) deja de contar como marcado. */
  const selected = React.useMemo<ReadonlySet<string>>(() => {
    const present = new Set(pool.map((item) => item.clientId));
    return [...picked].every((id) => present.has(id)) ? picked : new Set([...picked].filter((id) => present.has(id)));
  }, [picked, pool]);
  /* Sin permiso de dinero no hay columna «Por visita», así que su filtro no cuenta aunque venga en la URL. */
  const cuts = React.useMemo(() => (showMoney ? ticketCutsOf(pool) : null), [pool, showMoney]);
  const applied = showMoney ? filters : { ...filters, ticket: null };
  const assigneeName = (item: QueueItem) => {
    const id = assigneeOf(item);
    return id === DESK ? t("book.fu.assignee.desk") : (nameOf(id) ?? id);
  };
  const rows = sortQueue(
    pool.filter((item) => matchesQueue(item, applied, { cuts })),
    sort,
    assigneeName,
  );
  const branchIds = [...new Set(data.items.map((item) => item.branchId))].sort((a, b) => branchName(a).localeCompare(branchName(b), "es"));
  const counts = React.useMemo(() => Object.fromEntries(QUEUE_REASONS.map((id) => [id, active.filter((item) => item.reason === id).length])) as Record<TodayReason, number>, [active]);
  const messages = rows.filter((item) => item.channel === "message");
  const single = selected.size === 1 ? rows.find((item) => item.clientId === [...selected][0]) : undefined;
  const marked = rows.filter((item) => selected.has(item.clientId));

  const railActions: RailActionSpec[] = [
    ...(data.canApprove && !paused && messages.length > 0
      ? [{ id: "write-all", label: t("book.fu.action.approve"), icon: <Send className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => onWrite(messages) } satisfies RailActionSpec]
      : []),
    ...(data.canApprove && !paused
      ? [{ id: "write", label: t("book.fu.action.approveSelected"), icon: <Send className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => onWrite(marked) } satisfies RailActionSpec]
      : []),
    { id: "detail", label: t("book.fu.action.detail"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && onOpen(single.clientId) },
    { id: "book", label: t("book.fu.action.book"), icon: <CalendarPlus className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/calendario?cliente=${single.clientId}`) },
    ...(paused
      ? [{ id: "resume", label: t("book.fu.pause.resume"), icon: <CirclePlay className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => actions.resume(marked) } satisfies RailActionSpec]
      : [
          { id: "pause-week", label: t("book.fu.pause.week"), icon: <CirclePause className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => actions.pause(marked, PAUSE_DAYS.week) } satisfies RailActionSpec,
          { id: "pause-month", label: t("book.fu.pause.month"), icon: <CirclePause className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], overflow: true, onSelect: () => actions.pause(marked, PAUSE_DAYS.month) } satisfies RailActionSpec,
        ]),
    { id: "discard", label: t("book.fu.action.discard"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], tone: "danger", overflow: true, countInLabel: true, onSelect: () => actions.discard(marked) },
    ...(data.canApprove ? [{ id: "rules", label: t("book.fu.action.rules"), icon: <Settings2 className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: onRules } satisfies RailActionSpec] : []),
  ];

  const { columns, cells } = useQueueTable({ items: pool, filters: applied, setFilter, sort, onSort: sortBy, nameOf, showMoney, cuts, onOpen: (item) => onOpen(item.clientId) });

  if (data.items.length === 0) return <EmptyState icon="check" title={t("book.fu.empty.title")} description={t("book.fu.empty.hint")} className="mb-section" />;

  return (
    <section aria-label={t("book.fu.queueTitle")} className="mb-section shrink-0">
      <div className="mb-stack flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-text-secondary" data-testid="follow-up-summary">
          {t("book.fu.queueHint", { messages: formatNumber(messages.length), calls: formatNumber(rows.length - messages.length) })}
          {showMoney && ` · ${t("book.fu.worth", { amount: formatMoney(worthOf(rows)) })}`}
        </p>
      </div>
      <div role="group" aria-label={t("book.fu.column.reason")} className="mb-stack flex flex-wrap gap-1.5" data-testid="follow-up-reasons">
        <Button size="xs" variant={reason === null && !paused ? "default" : "outline"} aria-pressed={reason === null && !paused} onClick={() => setReason(null)}>
          {t("book.stage.all")} <span className="tabular-nums opacity-70">{formatNumber(active.length)}</span>
        </Button>
        {QUEUE_REASONS.filter((id) => counts[id] > 0 || reason === id).map((id) => (
          <Button key={id} size="xs" variant={reason === id && !paused ? "default" : "outline"} aria-pressed={reason === id && !paused} onClick={() => setReason(reason === id ? null : id)}>
            {t(REASON_KEYS[id])} <span className="tabular-nums opacity-70">{formatNumber(counts[id])}</span>
          </Button>
        ))}
        {(pausedItems.length > 0 || paused) && (
          <Button size="xs" variant={paused ? "default" : "outline"} aria-pressed={paused} onClick={() => setParams({ [PAUSED_PARAM]: paused ? null : "1", [QUEUE_PARAM.reason]: null })} data-testid="follow-up-paused">
            <CirclePause /> {t("book.fu.paused")} <span className="tabular-nums opacity-70">{formatNumber(pausedItems.length)}</span>
          </Button>
        )}
      </div>
      <DataListBlock
        tableId="clientes-2-seguimiento"
        title={t("book.fu.queueTitle")}
        noun={t("customers.noun")}
        gender="m"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(item) => item.clientId}
        getRowLabel={(item) => item.name}
        searchBy={(item) => `${item.name} · ${assigneeName(item)}`}
        searchPlaceholder={t("customers.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        onActionsPlacementChange={setPlacement}
        recordActions={railActions}
        actions={<QueueDateFilter from={filters.lastFrom} to={filters.lastTo} onChange={(from, to) => setParams({ [QUEUE_PARAM.lastFrom]: from, [QUEUE_PARAM.lastTo]: to })} />}
        filters={<QueueFiltersPanel filters={filters} onFilter={setFilter} branchIds={branchIds} />}
        emptyState={
          <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
            <p>{t("book.emptyFiltered")}</p>
            {hasQueueFilters(applied) && (
              <Button size="sm" variant="outline" onClick={clearFilters} data-testid="follow-up-clear-filters">
                {t("book.clearFilters")}
              </Button>
            )}
          </div>
        }
        renderListItem={(item, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
              </span>
            }
            title={
              <button type="button" onClick={() => onOpen(item.clientId)} className="truncate text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {item.name}
              </button>
            }
            description={describe(item)}
            actions={
              <>
                <Badge variant={REASON_VARIANT[item.reason]}>{t(REASON_KEYS[item.reason])}</Badge>
                {state.menu}
              </>
            }
            selected={state.selected}
          />
        )}
      />
      {placement === "rail" && (
        <ShellRailSlot>
          <DataListActionRail selectedCount={selected.size} onClearSelection={clear} actions={railActions} gender="m" isBlocked={blocked} />
        </ShellRailSlot>
      )}
    </section>
  );
}
