import { ScreenActions } from "@/components/app-shell";
import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { Eye } from "@/icons/glyphs/Eye";
import { Reply } from "@/icons/glyphs/Reply";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { rowOpen } from "./rowOpen";
import { useLocale } from "@/i18n";
import { sharedBy, type RailActionSpec } from "@/components/action-rail";
import { useFollowUpRulesAction } from "./useFollowUpRulesAction";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { REASON_KEYS, shareOf } from "./bookModel";
import { QueueDateFilter } from "./FollowUpQueueFilters";
import { useResponseLabel, useResultsTable, useStatusDetail } from "./followUpResultsCells";
import {
  RESULTS_DIR_PARAM,
  RESULTS_PARAM,
  RESULTS_SORT_PARAM,
  STATUS_KEYS,
  STATUS_VARIANT,
  hasResultsFilters,
  matchesResult,
  matchesResultExceptStatus,
  nextResultsSort,
  parseResultsFilters,
  parseResultsSort,
  shownStatusOf,
  sortResults,
  summaryOf,
  type ResultsFilters,
  type ResultsSortKey,
} from "./followUpResultsModel";
import type { CallOutcome, FollowUpResults as Results, ResultCase } from "./followUpTypes";
import { useDiscardConfirm } from "./useDiscardConfirm";
import { useFollowUpActions } from "./useFollowUpActions";
import { FollowUpReplyDialog } from "./FollowUpReplyDialog";
import type { FollowUpViewProps } from "./followUpShared";
import { StatusBadge } from "@/components/data-display";

const PAGE_SIZE = 20;

export interface FollowUpResultsProps {
  data: Results;
  /** Quien gestiona ve cifras; el barbero, solo sus clientes y lo que pasó, sin cifras. */
  showSummary: boolean;
  onOpen: (clientId: string) => void;
  blocked: boolean;
  /** Las vistas «Por hacer» · «Resultados», en la cabecera de la tabla. */
  viewProps: FollowUpViewProps;
}

/**
 * «Resultados» (docs/SEGUIMIENTO_REDISENO.md): las mismas personas de «Por hacer» después del contacto, cada una
 * con su estado —esperando, volvió, no volvió o apartada para medir—. En la cabecera, las cifras de lo que se
 * ve: cuántos volvieron con el contacto frente a los apartados, y lo que dejaron. El estado se filtra en su columna.
 */
export function FollowUpResults({ data, showSummary, onOpen, blocked, viewProps }: FollowUpResultsProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const responseLabel = useResponseLabel();
  const statusDetail = useStatusDetail();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const clear = () => setSelected(new Set());
  const actions = useFollowUpActions(clear);
  const discard = useDiscardConfirm(actions);
  const showMoney = data.cases.some((item) => item.revenue !== null);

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
  const filters = parseResultsFilters(searchParams);
  const setFilter = <K extends keyof ResultsFilters>(key: K, value: ResultsFilters[K]) => setParams({ [RESULTS_PARAM[key]]: value });
  const clearFilters = () => setParams(Object.fromEntries(Object.values(RESULTS_PARAM).map((key) => [key, null])));
  const sort = parseResultsSort(searchParams);
  const sortBy = (key: ResultsSortKey) => {
    const next = nextResultsSort(sort, key);
    setParams({ [RESULTS_SORT_PARAM]: next.key, [RESULTS_DIR_PARAM]: next.dir });
  };

  /* Los chips de estado y las cifras cuentan sobre lo filtrado menos el estado: cambiar de chip no las mueve. */
  const base = data.cases.filter((item) => matchesResultExceptStatus(item, filters));
  const rows = sortResults(
    data.cases.filter((item) => matchesResult(item, filters)),
    sort,
  );
  const single = selected.size === 1 ? rows.find((item) => item.id === [...selected][0]) : undefined;
  const picked = rows.filter((item) => selected.has(item.id));
  const marked = picked.filter((item) => !item.heldOut);
  /* Respuestas y descarte solo si todos los marcados fueron contactados: con uno del grupo de control en la mezcla no salen. */
  const allContacted = sharedBy(picked, (item) => !item.heldOut);

  /* A quiénes se les anota la respuesta: se fijan al abrir el modal, para que soltar la selección no los cambie. */
  const [replying, setReplying] = React.useState<readonly ResultCase[] | null>(null);
  /** Anotar lo que respondieron: a cada uno por el canal con el que se le contactó, con la misma nota. */
  const reply = (outcome: CallOutcome, note: string) => {
    for (const channel of ["whatsapp", "call"] as const) {
      const group = (replying ?? []).filter((item) => (item.channel === "call" ? "call" : "whatsapp") === channel);
      if (group.length > 0) actions.log(group, outcome, channel, note || undefined);
    }
  };

  const followUpRules = useFollowUpRulesAction();
  const rulesAction = viewProps.screenAction !== undefined ? viewProps.screenAction : followUpRules;
  const railActions: RailActionSpec[] = [
    { id: "detail", label: t("book.fu.action.detail"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && onOpen(single.clientId) },
    { id: "book", label: t("book.fu.action.book"), icon: <CalendarPlus className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/calendario?cliente=${single.clientId}`) },
    /* Al grupo de control no se le escribió: ni respuesta que anotar ni caso que descartar. */
    /* Una sola acción: el modal deja elegir la respuesta de la lista y escribir lo que dijo. */
    ...(allContacted
      ? [{ id: "reply", label: t("book.res.action.reply"), icon: <Reply className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], countInLabel: true, onSelect: () => setReplying(marked) } satisfies RailActionSpec]
      : []),
    ...(!allContacted ? [] : [{ id: "discard", label: t("book.fu.action.discard"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["bulk", "single"], tone: "danger", overflow: true, countInLabel: true, onSelect: () => discard.ask(marked) } satisfies RailActionSpec]),
    ...(rulesAction ? [rulesAction] : []),
  ];

  const { columns, cells } = useResultsTable({ items: base, filters, setFilter, sort, onSort: sortBy, showMoney, onOpen: (item) => onOpen(item.clientId) });

  const compact = useCompactViewport();
  const summary = useResultsSummary(base, data.windowDays, showSummary);

  const nothing = data.cases.length === 0;
  const nothingState = <EmptyState icon="chart" title={t("book.res.empty.title")} description={t("book.res.empty.hint")} />;

  return (
    <section aria-label={t("book.res.title")} className="mb-section flex flex-col gap-stack" data-testid="follow-up-results">
      <DataListBlock
        tableId="clientes-2-resultados"
        hostsScreenActions
        title={viewProps.tableTitle ?? t("book.fu.tableTitle")}
        {...viewProps}
        // En pantalla chica esas cifras ya van en la franja de arriba.
        description={compact ? undefined : summary}
        noun={t("customers.noun")}
        gender="m"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(item) => item.id}
        getRowLabel={(item) => item.name}
        searchBy={(item) => `${item.name} · ${item.by}`}
        searchPlaceholder={t("customers.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        recordActions={railActions}
        filterCount={filters.from || filters.to ? 1 : 0}
        filters={<QueueDateFilter from={filters.from} to={filters.to} placeholder={t("book.res.filter.date")} label={t("book.res.column.contact")} testId="follow-up-results-date" onChange={(from, to) => setParams({ [RESULTS_PARAM.from]: from, [RESULTS_PARAM.to]: to })} />}
        emptyState={nothingState}
        noMatch={nothing ? undefined : { title: t("book.emptyFiltered"), onClear: hasResultsFilters(filters) ? clearFilters : undefined, clearLabel: t("book.clearFilters") }}
        renderListItem={(item, state) => {
          const status = shownStatusOf(item);
          return (
            <ListItem
              leading={
                <span className="flex items-center gap-3">
                  {state.checkbox}
                  <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />
                </span>
              }
              {...rowOpen({ compact, selecting: Boolean(state.checkbox), name: item.name, open: () => onOpen(item.clientId) })}
              // En la tarjeta el plazo va al pie, frente al estado; arriba, cómo se le contactó y qué dijo.
              description={(compact ? [item.heldOut && item.reason ? t(REASON_KEYS[item.reason]) : t(item.heldOut ? "book.res.contact.heldOut" : item.channel === "call" ? "book.res.contact.call" : "book.res.contact.message", { by: item.by }), responseLabel(item)] : [responseLabel(item), statusDetail(item)]).filter(Boolean).join(" · ")}
              badge={<StatusBadge vocabulary={STATUS_VARIANT} status={status} label={t(STATUS_KEYS[status])} />}
              footer={statusDetail(item)}
              actions={state.menu}
              selected={state.selected}
            />
          );
        }}
      />
              <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={clear} actions={railActions} gender="m" isBlocked={blocked} />
      <FollowUpReplyDialog
        target={replying === null ? null : replying.length === 1 ? { name: replying[0].name } : { count: replying.length }}
        onClose={() => setReplying(null)}
        onSubmit={reply}
      />
      {discard.dialog}
    </section>
  );
}

/**
 * Las cifras de lo que se ve, en una línea para la cabecera de la tabla: contactados y cuántos volvieron, los
 * apartados que volvieron sin mensaje (para comparar) y lo que dejaron. Sin cifras (el barbero), qué se mide.
 */
function useResultsSummary(cases: readonly ResultCase[], windowDays: number, showSummary: boolean): string {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  if (!showSummary) return t("book.res.hintShort", { days: windowDays });
  const summary = summaryOf(cases);
  const percent = (part: number, total: number) => formatNumber(shareOf(part, total), { maximumFractionDigits: 0 });
  return [
    t("book.res.summary", { contacted: formatNumber(summary.contacted), returned: formatNumber(summary.returned), percent: percent(summary.returned, summary.contacted) }),
    summary.heldOut > 0 ? t("book.res.summaryHeldOut", { returned: formatNumber(summary.heldOutReturned), count: formatNumber(summary.heldOut), percent: percent(summary.heldOutReturned, summary.heldOut) }) : null,
    summary.revenue !== null ? t("book.res.summaryMoney", { amount: formatMoney(summary.revenue) }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
