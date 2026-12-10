import { ScreenActions } from "@/components/app-shell";
import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CalendarPlus, CirclePause, CirclePlay, Eye, ListChecks, MessageSquareText, Phone, Send, Trash2 } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { sharedBy, type RailActionSpec } from "@/components/action-rail";
import { useFollowUpRulesAction } from "./useFollowUpRulesAction";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { AttentionStrip } from "@/components/feedback/AttentionStrip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName } from "@/features/customers/customersUtils";
import { REASON_KEYS } from "./bookModel";
import { PAUSE_DAYS, worthOf } from "./followUpModel";
import { QueueDateFilter, QueueFiltersPanel } from "./FollowUpQueueFilters";
import { QUEUE_FIT_MIN_WIDTH, REASON_VARIANT, TASK_VARIANT, useDescribeQueueItem, useQueueTable, useTaskWhy } from "./followUpQueueCells";
import { useShopEscalation } from "./queries";
import { FollowUpReplyDialog } from "./FollowUpReplyDialog";
import { DESK, QUEUE_DIR_PARAM, QUEUE_PARAM, QUEUE_SORT_PARAM, TASK_KEYS, assigneeOf, hasQueueFilters, matchesQueue, nextQueueSort, parseQueueFilters, parseQueueSort, sortQueue, ticketCutsOf, type QueueFilters, type QueueSortKey } from "./followUpQueueModel";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { useDiscardConfirm } from "./useDiscardConfirm";
import { useFollowUpActions } from "./useFollowUpActions";
import type { FollowUpViewProps } from "./followUpShared";

const PAGE_SIZE = 20;
/** `?pausados=1`: la misma tabla, con los pausados en vez de los que tocan hoy. */
export const PAUSED_PARAM = "pausados";

export interface FollowUpQueueProps {
  data: FollowUpsResponse;
  nameOf: (id: string | null) => string | null;
  onOpen: (clientId: string) => void;
  onWrite: (items: readonly QueueItem[]) => void;
  /** Hay un panel encima: la barra no se usa mientras tanto. */
  blocked: boolean;
  /** Las vistas «Por hacer» · «Resultados», en la cabecera de la tabla. */
  viewProps: FollowUpViewProps;
}

/**
 * «Por hacer» (docs/SEGUIMIENTO_REDISENO.md, «Por hacer: lo que pide a una persona»): solo lo que no se hace solo.
 * - Arriba, una franja con los mensajes que esperan que el dueño los apruebe (los motivos sin envío automático);
 *   «Ver uno a uno» los pone en la tabla.
 * - En la tabla, las tareas: agendar a quien dijo que sí o pidió otra hora, llamar a quien no contestó el mensaje y
 *   llamar a quien hay que llamar de entrada. Recepción y el barbero ven solo esto; escribir es del dueño.
 * Lo que sale solo por las reglas y quien espera respuesta están en Resultados. Los pausados, en su filtro.
 */
export function FollowUpQueue({ data, nameOf, onOpen, onWrite, blocked, viewProps }: FollowUpQueueProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const describe = useDescribeQueueItem();
  const taskWhy = useTaskWhy();
  const [searchParams, setSearchParams] = useSearchParams();
  const [picked, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const clear = () => setSelected(new Set());
  const actions = useFollowUpActions(clear);
  const discard = useDiscardConfirm(actions);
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
  const sort = parseQueueSort(searchParams);
  const sortBy = (key: QueueSortKey) => {
    const next = nextQueueSort(sort, key);
    setParams({ [QUEUE_SORT_PARAM]: next.key, [QUEUE_DIR_PARAM]: next.dir });
  };

  /* Escribir es del dueño: para los demás, los mensajes por aprobar no son tarea suya. */
  const mine = React.useMemo(() => (data.canApprove ? data.items : data.items.filter((item) => item.task !== "write")), [data.items, data.canApprove]);
  const active = React.useMemo(() => mine.filter((item) => item.pausedUntil === null), [mine]);
  const pausedItems = React.useMemo(() => mine.filter((item) => item.pausedUntil !== null), [mine]);
  const writes = React.useMemo(() => active.filter((item) => item.task === "write"), [active]);
  const writing = filters.task === "write";
  /* Los mensajes van en la franja; en la tabla, solo si se piden («Ver uno a uno» o el filtro de la columna). */
  const pool = paused ? pausedItems : filters.task === null ? active.filter((item) => item.task !== "write") : active;
  /* Quien sale de la tabla (se le escribió, se pausó, se descartó) deja de contar como marcado. */
  const selected = React.useMemo<ReadonlySet<string>>(() => {
    const present = new Set(pool.map((item) => item.clientId));
    return [...picked].every((id) => present.has(id)) ? picked : new Set([...picked].filter((id) => present.has(id)));
  }, [picked, pool]);
  /* Sin permiso de dinero no hay columna «Por visita», así que su filtro no cuenta aunque venga en la URL. */
  const escalation = useShopEscalation();
  const cuts = React.useMemo(() => (showMoney ? ticketCutsOf(pool) : null), [pool, showMoney]);
  const applied = showMoney ? filters : { ...filters, ticket: null };
  const assigneeName = (item: QueueItem) => {
    const id = assigneeOf(item);
    return id === DESK ? t("book.fu.assignee.desk") : (nameOf(id) ?? id);
  };
  const rows = sortQueue(
    pool.filter((item) => matchesQueue(item, applied, { cuts, escalation })),
    sort,
    assigneeName,
  );
  const branchIds = [...new Set(data.items.map((item) => item.branchId))].sort((a, b) => branchName(a).localeCompare(branchName(b), "es"));
  const single = selected.size === 1 ? rows.find((item) => item.clientId === [...selected][0]) : undefined;
  const marked = rows.filter((item) => selected.has(item.clientId));

  const [logging, setLogging] = React.useState<readonly QueueItem[] | null>(null);
  const showWrites = (next: boolean) => setParams({ [QUEUE_PARAM.task]: next ? "write" : null });

  const rulesAction = useFollowUpRulesAction();
  const railActions: RailActionSpec[] = [
    /* Viendo los mensajes uno a uno, enviarlos todos es lo principal; si no, eso vive en la franja. */
    ...(data.canApprove && !paused && writing && rows.length > 0
      ? [{ id: "write-all", label: t("book.fu.action.approve"), icon: <Send className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => onWrite(rows) } satisfies RailActionSpec]
      : []),
    /* Con varios marcados solo sale lo que comparten: «Escribir» si a todos toca escribirles; «Anotar llamada» si a todos llamarlos. */
    ...(data.canApprove && !paused && sharedBy(marked, (item) => item.task === "write")
      ? [{ id: "write", label: t("book.fu.action.approveSelected"), icon: <Send className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => onWrite(marked) } satisfies RailActionSpec]
      : []),
    ...(!paused && sharedBy(marked, (item) => item.task === "call" || item.task === "callBack")
      ? [{ id: "log-call", label: t("book.fu.action.logCall"), icon: <Phone className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => setLogging(marked) } satisfies RailActionSpec]
      : []),
    { id: "detail", label: t("book.fu.action.detail"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && onOpen(single.clientId) },
    { id: "book", label: t("book.fu.action.book"), icon: <CalendarPlus className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/calendario?cliente=${single.clientId}`) },
    ...(paused
      ? [{ id: "resume", label: t("book.fu.pause.resume"), icon: <CirclePlay className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => actions.resume(marked) } satisfies RailActionSpec]
      : [
          { id: "pause-week", label: t("book.fu.pause.week"), icon: <CirclePause className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => actions.pause(marked, PAUSE_DAYS.week) } satisfies RailActionSpec,
          { id: "pause-month", label: t("book.fu.pause.month"), icon: <CirclePause className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], overflow: true, onSelect: () => actions.pause(marked, PAUSE_DAYS.month) } satisfies RailActionSpec,
        ]),
    { id: "discard", label: t("book.fu.action.discard"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], tone: "danger", overflow: true, countInLabel: true, onSelect: () => discard.ask(marked) },
    ...(rulesAction ? [rulesAction] : []),
  ];

  const { columns, cells } = useQueueTable({ items: paused ? pausedItems : active, filters: applied, setFilter, sort, onSort: sortBy, nameOf, showMoney, cuts, onOpen: (item) => onOpen(item.clientId) });

  /* Sin tareas en la tabla: si quedan mensajes, «nada más»; si no, nada pendiente (y lo que salió solo hoy). */
  const nothing = pool.length === 0;
  const nothingState = writes.length > 0 && !writing && !paused
    ? <EmptyState icon="check" title={t("book.fu.empty.restTitle")} description={t("book.fu.empty.restHint")} />
    : <EmptyState icon="check" title={t("book.fu.empty.title")} description={data.autoToday > 0 ? t("book.fu.empty.hintAuto", { count: formatNumber(data.autoToday) }) : t("book.fu.empty.hint")} />;
  const countOf = (task: QueueItem["task"]) => rows.filter((item) => item.task === task).length;
  const calls = countOf("call") + countOf("callBack");
  const toBook = countOf("reschedule");
  const summary = [
    calls > 0 ? t("book.fu.todo.calls", { count: formatNumber(calls) }) : null,
    toBook > 0 ? t("book.fu.todo.book", { count: formatNumber(toBook) }) : null,
    writing ? t("book.fu.todo.writes", { count: formatNumber(rows.length) }) : null,
    showMoney && rows.length > 0 ? t("book.fu.worth", { amount: formatMoney(worthOf(rows)) }) : null,
  ].filter(Boolean).join(" · ");

  return (
    <section aria-label={t("book.fu.queueTitle")} className="mb-section flex shrink-0 flex-col gap-card">
      {data.canApprove && !paused && writes.length > 0 && (
        <AttentionStrip
          label={t("book.fu.approve.aria")}
          icon={MessageSquareText}
          tone="brand"
          title={t("book.fu.approve.title", { count: formatNumber(writes.length) })}
          detail={t("book.fu.approve.detail")}
        >
          <Button size="sm" variant="outline" onClick={() => showWrites(!writing)} aria-pressed={writing} data-testid="follow-up-writes-toggle">
            <ListChecks /> {t(writing ? "book.fu.approve.hideList" : "book.fu.approve.list")}
          </Button>
          <Button size="sm" onClick={() => onWrite(writes)} data-testid="follow-up-writes-review">
            <Send /> {t("book.fu.approve.review")}
          </Button>
        </AttentionStrip>
      )}
      <DataListBlock
        tableId="clientes-2-seguimiento"
        fit
        fitMinWidth={QUEUE_FIT_MIN_WIDTH}
        title={t("book.fu.tableTitle")}
        {...viewProps}
        description={summary}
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
        recordActions={railActions}
        filters={
          <>
            {(pausedItems.length > 0 || paused) && (
              <Button variant={paused ? "default" : "outline"} aria-pressed={paused} onClick={() => setParams({ [PAUSED_PARAM]: paused ? null : "1" })} data-testid="follow-up-paused">
                <CirclePause /> {t("book.fu.paused")} <span className="tabular-nums opacity-70">{formatNumber(pausedItems.length)}</span>
              </Button>
            )}
            <QueueDateFilter from={filters.lastFrom} to={filters.lastTo} onChange={(from, to) => setParams({ [QUEUE_PARAM.lastFrom]: from, [QUEUE_PARAM.lastTo]: to })} />
            <QueueFiltersPanel filters={filters} onFilter={setFilter} branchIds={branchIds} />
          </>
        }
        emptyState={
          nothing ? nothingState : (
          <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-text-muted">
            <p>{t("book.emptyFiltered")}</p>
            {hasQueueFilters(applied) && (
              <Button size="sm" variant="outline" onClick={clearFilters} data-testid="follow-up-clear-filters">
                {t("book.clearFilters")}
              </Button>
            )}
          </div>
          )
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
            description={taskWhy(item) ?? describe(item)}
            actions={
              <>
                {item.task === "write" ? <Badge variant={REASON_VARIANT[item.reason]}>{t(REASON_KEYS[item.reason])}</Badge> : <Badge variant={TASK_VARIANT[item.task]}>{t(TASK_KEYS[item.task])}</Badge>}
                {state.menu}
              </>
            }
            selected={state.selected}
          />
        )}
      />
              <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={clear} actions={railActions} gender="m" isBlocked={blocked} />
      {discard.dialog}
      <FollowUpReplyDialog
        title={t("book.fu.action.logCall")}
        target={logging === null ? null : logging.length === 1 ? { name: logging[0].name } : { count: logging.length }}
        onClose={() => setLogging(null)}
        onSubmit={(outcome, note) => logging && actions.log(logging, outcome, "call", note || undefined)}
      />
    </section>
  );
}
