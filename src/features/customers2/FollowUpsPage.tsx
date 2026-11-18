import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CalendarPlus, CirclePause, Eye, Info, Send, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot, ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail, type RailActionSpec } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import type { TableActionsPlacement, TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs, ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranchId } from "@/features/team/teamUtils";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { formatAgo } from "@/features/customers/customersUtils";
import { QUEUE_REASONS, REASON_KEYS, rhythmLabel, type TodayReason } from "./bookModel";
import { useBarberNames } from "./bookStyle";
import { FollowUpCalls } from "./FollowUpCalls";
import { FollowUpLeftOut } from "./FollowUpLeftOut";
import { FollowUpResults } from "./FollowUpResults";
import { CALL_WHY_KEYS, PAUSE_DAYS, callWhyOf, pauseUntil, worthOf } from "./followUpModel";
import { FollowUpReviewDrawer } from "./FollowUpReviewDrawer";
import { FollowUpRulesDrawer } from "./FollowUpRulesDrawer";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { usePauseFollowUp, useFollowUpsQuery } from "./queries";

const PAGE_SIZE = 20;
const REASON_PARAM = "motivo";
const VIEW_PARAM = "vista";
const DATE: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
};
const REASON_VARIANT = {
  slipping: "warning",
  late: "warning",
  noSecond: "info",
  lost: "negative",
  unreliable: "negative",
  birthday: "info",
} as const;

/**
 * Seguimiento de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.2): la cola de quién pasó su ventana y no tiene
 * cita. El dueño revisa la tanda, quita a quien no toque y la aprueba: los mensajes salen con el nombre de su
 * barbero y a quien no se le puede escribir le queda una llamada. Recepción y el barbero trabajan la cola
 * —agendar, pausar, anotar llamadas— pero no la aprueban; el barbero ve solo lo suyo y nunca dinero.
 */
export function FollowUpsPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const branchId = useBranchId();
  const query = useFollowUpsQuery(branchId);
  const perms = useCustomerPermissions();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate("/clientes-2") }, t("book.fu.title")]} />
      </ShellHeaderSlot>
      <PageHeader title={t("book.fu.title")} description={perms.scope === "own" ? t("book.fu.descriptionBarber") : t("book.fu.description")} />
      <QueryBoundary
        query={query}
        loading={
          <div className="space-y-section" data-testid="follow-ups-loading">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => <FollowUpsHome data={data} />}
      </QueryBoundary>
    </div>
  );
}

function FollowUpsHome({ data }: { data: FollowUpsResponse }) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const pause = usePauseFollowUp();
  const nameOf = useBarberNames(data.barbers);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [reviewing, setReviewing] = React.useState<readonly QueueItem[] | null>(null);
  const [rulesOpen, setRulesOpen] = React.useState(false);
  const [placement, setPlacement] = React.useState<TableActionsPlacement>("rail");
  const showMoney = perms.showMoney && perms.scope === "all";

  const view = data.canApprove && searchParams.get(VIEW_PARAM) === "resultados" ? "resultados" : "hoy";
  const setView = (next: string) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "resultados") params.set(VIEW_PARAM, next);
        else params.delete(VIEW_PARAM);
        return params;
      },
      { replace: true },
    );
  const reasonParam = searchParams.get(REASON_PARAM);
  const reason = QUEUE_REASONS.find((item) => item === reasonParam) ?? null;
  const setReason = (next: TodayReason | null) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next) params.set(REASON_PARAM, next);
        else params.delete(REASON_PARAM);
        return params;
      },
      { replace: true },
    );
    setSelected(new Set());
  };

  const rows = React.useMemo(() => (reason ? data.items.filter((item) => item.reason === reason) : data.items), [data.items, reason]);
  const counts = React.useMemo(() => Object.fromEntries(QUEUE_REASONS.map((id) => [id, data.items.filter((item) => item.reason === id).length])) as Record<TodayReason, number>, [data.items]);
  const messages = rows.filter((item) => item.channel === "message").length;
  const single = selected.size === 1 ? rows.find((item) => item.clientId === [...selected][0]) : undefined;
  const marked = rows.filter((item) => selected.has(item.clientId));

  const pauseFor = (item: QueueItem, days: number) => {
    const until = pauseUntil(days);
    pause.mutate(
      { clientId: item.clientId, pausedUntil: until },
      {
        onSuccess: () => {
          toast.success(t("book.fu.pause.done"), {
            description: t("book.fu.pause.doneHint", {
              name: item.name,
              date: formatDate(new Date(until), {
                weekday: "long",
                day: "numeric",
                month: "long",
              }),
            }),
          });
          setSelected(new Set());
        },
        onError: (error) =>
          toast.error(describeError(error).title, {
            description: describeError(error).description,
          }),
      },
    );
  };

  const actions: RailActionSpec[] = [
    ...(data.canApprove && rows.length > 0
      ? [
          {
            id: "review",
            label: t("book.fu.action.approve"),
            icon: <Send className="size-4" strokeWidth={2.5} />,
            scope: ["screen"],
            primary: true,
            onSelect: () => setReviewing(rows),
          } satisfies RailActionSpec,
        ]
      : []),
    ...(data.canApprove
      ? [
          {
            id: "review-selected",
            label: t("book.fu.action.approveSelected"),
            icon: <Send className="size-5" strokeWidth={2} />,
            scope: ["bulk", "single"],
            countInLabel: true,
            onSelect: () => setReviewing(marked),
          } satisfies RailActionSpec,
        ]
      : []),
    {
      id: "book",
      label: t("book.fu.action.book"),
      icon: <CalendarPlus className="size-5" strokeWidth={2} />,
      scope: ["single"],
      onSelect: () => single && navigate(`/calendario?cliente=${single.clientId}`),
    },
    {
      id: "pause-week",
      label: t("book.fu.pause.week"),
      icon: <CirclePause className="size-5" strokeWidth={2} />,
      scope: ["single"],
      onSelect: () => single && pauseFor(single, PAUSE_DAYS.week),
    },
    {
      id: "pause-month",
      label: t("book.fu.pause.month"),
      icon: <CirclePause className="size-5" strokeWidth={2} />,
      scope: ["single"],
      overflow: true,
      onSelect: () => single && pauseFor(single, PAUSE_DAYS.month),
    },
    {
      id: "open",
      label: t("book.fu.action.open"),
      icon: <Eye className="size-5" strokeWidth={2} />,
      scope: ["single"],
      onSelect: () => single && navigate(`/clientes-2/${single.clientId}`),
    },
    ...(data.canApprove
      ? [
          {
            id: "rules",
            label: t("book.fu.action.rules"),
            icon: <Settings2 className="size-5" strokeWidth={2} />,
            scope: ["screen"],
            onSelect: () => setRulesOpen(true),
          } satisfies RailActionSpec,
        ]
      : []),
  ];

  const columns: TableColumnSpec[] = [
    { id: "select", label: t("column.selection"), fixed: true },
    { id: "client", label: t("book.fu.column.client") },
    { id: "reason", label: t("book.fu.column.reason") },
    { id: "assignee", label: t("book.fu.column.assignee") },
    { id: "channel", label: t("book.fu.column.channel") },
    ...(showMoney ? [{ id: "ticket", label: t("book.fu.column.ticket") }] : []),
  ];
  const describe = (item: QueueItem) => {
    const rhythm =
      item.rhythmDays === null
        ? t("book.rhythm.none")
        : t(rhythmLabel(item.rhythmDays).key, {
            count: rhythmLabel(item.rhythmDays).count,
          });
    return [
      rhythm,
      item.lastVisitAt
        ? t("book.fu.lastVisit", {
            ago: formatAgo(item.lastVisitAt, formatRelativeTime),
          })
        : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const channelCell = (item: QueueItem) => {
    const why = callWhyOf(item);
    return (
      <span className="flex flex-col items-start gap-0.5">
        <Badge variant={item.channel === "message" ? "info" : "outline"}>{t(item.channel === "message" ? "book.fu.channel.message" : "book.fu.channel.call")}</Badge>
        {why && <span className="text-xs text-text-muted">{t(CALL_WHY_KEYS[why], { count: why === "misses" ? item.misses : item.attempts })}</span>}
      </span>
    );
  };
  const cells: TableColumnCells<QueueItem> = {
    client: {
      head: t("book.fu.column.client"),
      cell: (item) => (
        <span className="flex items-center gap-3">
          <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
          <span className="flex min-w-0 flex-col">
            <button
              type="button"
              onClick={() => navigate(`/clientes-2/${item.clientId}`)}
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
      head: t("book.fu.column.reason"),
      cell: (item) => <Badge variant={REASON_VARIANT[item.reason]}>{t(REASON_KEYS[item.reason])}</Badge>,
    },
    assignee: {
      head: t("book.fu.column.assignee"),
      cell: (item) => nameOf(item.assignee.barberId) ?? t("book.fu.assignee.desk"),
      cellClassName: "text-text-secondary",
    },
    channel: { head: t("book.fu.column.channel"), cell: channelCell },
    ticket: {
      head: t("book.fu.column.ticket"),
      headClassName: "text-right",
      cell: (item) => (item.ticket === null ? "—" : formatMoney(item.ticket)),
      cellClassName: "text-right tabular-nums",
    },
  };

  const empty = data.items.length === 0 && data.calls.length === 0;

  return (
    <div className="flex min-w-0 flex-col">
      {data.canApprove && (
        <ThemaTabs
          className="mb-section"
          variant="view"
          fitContent
          tabs={[
            { id: "hoy", label: t("book.fu.tab.today") },
            { id: "resultados", label: t("book.fu.tab.results") },
          ]}
          activeTabId={view}
          onTabChange={setView}
        />
      )}

      {view === "resultados" ? (
        <FollowUpResults />
      ) : (
        <>
          {!data.canApprove && (
            <Alert variant="info" className="mb-section">
              <Info />
              <AlertDescription>{t("book.fu.readonly")}</AlertDescription>
            </Alert>
          )}

          {empty ? (
            <EmptyState icon="check" title={t("book.fu.empty.title")} description={t("book.fu.empty.hint")} className="mb-section" />
          ) : (
            <>
              <FollowUpCalls calls={data.calls} nameOf={nameOf} showContact={perms.showContact} />

              {data.items.length > 0 && (
                <section aria-label={t("book.fu.queueTitle")} className="mb-section shrink-0">
                  <div className="mb-stack flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm text-text-secondary" data-testid="follow-up-summary">
                      {t("book.fu.queueHint", {
                        messages: formatNumber(messages),
                        calls: formatNumber(rows.length - messages),
                      })}
                      {showMoney && ` · ${t("book.fu.worth", { amount: formatMoney(worthOf(rows)) })}`}
                    </p>
                    {data.lastBatch && (
                      <p className="text-xs text-text-muted">
                        {t("book.fu.lastBatch", {
                          date: formatDate(new Date(data.lastBatch.at), DATE),
                          sent: data.lastBatch.sent,
                          calls: data.lastBatch.calls,
                        })}
                      </p>
                    )}
                  </div>
                  <div role="group" aria-label={t("book.fu.column.reason")} className="mb-stack flex flex-wrap gap-1.5" data-testid="follow-up-reasons">
                    <Button size="xs" variant={reason === null ? "default" : "outline"} aria-pressed={reason === null} onClick={() => setReason(null)}>
                      {t("book.stage.all")} <span className="tabular-nums opacity-70">{formatNumber(data.items.length)}</span>
                    </Button>
                    {QUEUE_REASONS.filter((id) => counts[id] > 0 || reason === id).map((id) => (
                      <Button key={id} size="xs" variant={reason === id ? "default" : "outline"} aria-pressed={reason === id} onClick={() => setReason(reason === id ? null : id)}>
                        {t(REASON_KEYS[id])} <span className="tabular-nums opacity-70">{formatNumber(counts[id])}</span>
                      </Button>
                    ))}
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
                    searchBy={(item) => `${item.name} · ${nameOf(item.assignee.barberId) ?? ""}`}
                    searchPlaceholder={t("customers.searchPlaceholder")}
                    pageSize={PAGE_SIZE}
                    selectable
                    selected={selected}
                    onSelectedChange={setSelected}
                    onActionsPlacementChange={setPlacement}
                    recordActions={actions}
                    emptyState={<p className="py-6 text-center text-sm text-text-muted">{t("book.emptyFiltered")}</p>}
                    renderListItem={(item, state) => (
                      <ListItem
                        leading={
                          <span className="flex items-center gap-3">
                            {state.checkbox}
                            <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
                          </span>
                        }
                        title={item.name}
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
                </section>
              )}
            </>
          )}

          <FollowUpLeftOut leftOut={data.leftOut} />
        </>
      )}

      {placement === "rail" && view === "hoy" && (
        <ShellRailSlot>
          <DataListActionRail selectedCount={selected.size} onClearSelection={() => setSelected(new Set())} actions={actions} gender="m" isBlocked={reviewing !== null || rulesOpen} />
        </ShellRailSlot>
      )}

      <FollowUpReviewDrawer
        items={reviewing}
        data={data}
        nameOf={nameOf}
        onClose={() => setReviewing(null)}
        onApproved={() => {
          setReviewing(null);
          setSelected(new Set());
        }}
      />
      {rulesOpen && <FollowUpRulesDrawer open onOpenChange={setRulesOpen} rules={data.rules} />}
    </div>
  );
}
