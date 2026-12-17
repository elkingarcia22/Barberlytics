import { useNavigate } from "react-router";
import type { GlyphIcon } from "@/icons/glyphs";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { Phone } from "@/icons/glyphs/Phone";
import { PhoneMissed } from "@/icons/glyphs/PhoneMissed";
import { Send } from "@/icons/glyphs/Send";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing } from "@/components/charts";
import { AttentionCenter, type AttentionTone } from "@/components/feedback";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { shareOf } from "./bookModel";
import { useDescribeQueueItem, useTaskWhy } from "./followUpQueueCells";
import { QUEUE_TASKS, TASK_KEYS } from "./followUpQueueModel";
import { summaryOf } from "./followUpResultsModel";
import type { FollowUpResults, FollowUpsResponse, QueueItem, QueueTask } from "./followUpTypes";


const TASK_ICON: Readonly<Record<QueueTask, GlyphIcon>> = { reschedule: CalendarPlus, callBack: PhoneMissed, call: Phone, write: MessageSquareText };
const TASK_TONE: Readonly<Record<QueueTask, AttentionTone>> = { reschedule: "positive", callBack: "warning", call: "brand", write: "brand" };
const TASK_HINT: Readonly<Record<QueueTask, AppMessageKey>> = {
  reschedule: "book.fu.taskHint.reschedule",
  callBack: "book.fu.taskHint.callBack",
  call: "book.fu.taskHint.call",
  write: "book.fu.taskHint.write",
};

export interface FollowUpOverviewProps {
  data: FollowUpsResponse;
  results: FollowUpResults;
  /** Las cifras de la barbería: solo para quien ve todo. */
  showNumbers: boolean;
  /** Las cifras aún no llegan (quien ve todo): sus tarjetas con título y skeleton en el número. */
  numbersPending?: boolean;
  onOpen: (clientId: string) => void;
  onWrite: (items: readonly QueueItem[]) => void;
  /** Lleva a «Por hacer» con la tabla filtrada por una tarea. */
  onTask: (task: QueueTask) => void;
  /** El nombre de «Por atender»; sin él, el del seguimiento. */
  attentionLabel?: string;
}

/**
 * Lo de arriba de Seguimiento, como en la Lista: tres cifras de cómo va (cuántos volvieron tras el contacto, lo que
 * dejaron y cuántos esperan respuesta) y «Por atender», con una fila por tarea —agendar, volver a llamar, llamar y
 * los mensajes por aprobar— del más urgente al menos. Cada caso abre su panel; cada tema lleva a la tabla filtrada.
 */
export function FollowUpOverview({ data, results, showNumbers, numbersPending = false, onOpen, onWrite, onTask, attentionLabel }: FollowUpOverviewProps) {
  return (
    <>
      {showNumbers ? <FollowUpNumbers results={results} /> : numbersPending && <FollowUpNumbersSkeleton />}
      <FollowUpAttention data={data} onOpen={onOpen} onWrite={onWrite} onTask={onTask} attentionLabel={attentionLabel} />
    </>
  );
}

function FollowUpNumbers({ results }: { results: FollowUpResults }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const summary = summaryOf(results.cases);
  const returned = shareOf(summary.returned, summary.contacted);
  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const waiting = results.cases.filter((item) => item.status === "waiting" && !item.heldOut).length;
  const days = formatNumber(results.windowDays);
  return (
    <section aria-label={t("book.fu.ov.aria")} className="mb-section shrink-0">
      <div className={summary.revenue !== null ? "grid gap-stack lg:grid-cols-3" : "grid gap-stack lg:grid-cols-2"} data-testid="follow-up-numbers">
        <MetricCard
          label={t("book.fu.ov.returned")}
          value={formatPercent(returned)}
          caption={t("book.fu.ov.returnedCaption", { returned: formatNumber(summary.returned), contacted: formatNumber(summary.contacted), days })}
          hint={t("book.fu.ov.returnedHint")}
          tone="brand"
          icon="users"
          chart={<MetricRing value={returned} ariaLabel={`${t("book.fu.ov.returned")}: ${formatPercent(returned)}`} />}
        />
        {summary.revenue !== null && (
          <MetricCard
            label={t("book.fu.ov.revenue")}
            value={formatMoney(summary.revenue)}
            caption={t("book.fu.ov.revenueCaption", { count: formatNumber(summary.returned) })}
            hint={t("book.fu.ov.revenueHint")}
            tone="positive"
            icon="chart"
          />
        )}
        <MetricCard label={t("book.fu.ov.waiting")} value={formatNumber(waiting)} caption={t("book.fu.ov.waitingCaption", { days })} hint={t("book.fu.ov.waitingHint")} tone="warning" icon="calendar" />
      </div>
    </section>
  );
}

/** Las tres cifras de arriba mientras llegan los resultados: cada tarjeta conserva su título y su icono. */
export function FollowUpNumbersSkeleton() {
  const t = useAppT();
  const { showMoney } = useCustomerPermissions();
  return (
    <section aria-label={t("book.fu.ov.aria")} className="mb-section shrink-0">
      <div className={showMoney ? "grid gap-stack lg:grid-cols-3" : "grid gap-stack lg:grid-cols-2"}>
        <MetricCard loading label={t("book.fu.ov.returned")} value="" tone="brand" icon="users" />
        {showMoney && <MetricCard loading label={t("book.fu.ov.revenue")} value="" tone="positive" icon="chart" />}
        <MetricCard loading label={t("book.fu.ov.waiting")} value="" tone="warning" icon="calendar" />
      </div>
    </section>
  );
}

function FollowUpAttention({ data, onOpen, onWrite, onTask, attentionLabel }: Omit<FollowUpOverviewProps, "results" | "showNumbers">) {
  const t = useAppT();
  const navigate = useNavigate();
  const taskWhy = useTaskWhy();
  const describe = useDescribeQueueItem();
  /* Escribir es del dueño: a los demás los mensajes por aprobar no les tocan. */
  const active = data.items.filter((item) => item.pausedUntil === null && (data.canApprove || item.task !== "write"));
  const caseAction = (item: QueueItem) =>
    item.task === "write"
      ? { label: t("book.fu.ov.review"), icon: <Send />, onSelect: () => onWrite([item]) }
      : item.task === "reschedule"
        ? { label: t("customers.action.book"), icon: <CalendarPlus />, onSelect: () => navigate(`/calendario?cliente=${item.clientId}`) }
        : undefined;
  return (
    <AttentionCenter
      className="mb-section shrink-0 max-sm:order-first"
      label={attentionLabel ?? t("book.fu.ov.attention")}
      calmTitle={t("book.fu.empty.title")}
      calmDetail={t("book.fu.empty.hint")}
      topics={QUEUE_TASKS.map((task) => {
        const items = active.filter((item) => item.task === task);
        return {
          id: task,
          icon: TASK_ICON[task],
          label: task === "write" ? t("book.fu.ov.writeTopic") : t(TASK_KEYS[task]),
          hint: t(TASK_HINT[task]),
          count: items.length,
          tone: TASK_TONE[task],
          action: task === "write" ? { label: t("book.fu.approve.review"), icon: <Send />, onSelect: () => onWrite(items) } : { label: t("book.fu.ov.seeInTable"), onSelect: () => onTask(task) },
          cases: items.map((item) => ({
            id: item.clientId,
            title: item.name,
            leading: <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="sm" />,
            description: taskWhy(item) ?? describe(item),
            action: caseAction(item),
            onView: () => onOpen(item.clientId),
          })),
        };
      })}
      data-testid="follow-up-attention"
    />
  );
}
