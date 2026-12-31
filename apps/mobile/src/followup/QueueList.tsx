import * as React from "react";
import { View } from "react-native";

import { DESK, matchesQueue, NO_QUEUE_FILTERS, QUEUE_TASKS, assigneeOf, sortQueue } from "@/features/customers2/followUpQueueModel";
import { QUEUE_REASONS } from "@/features/customers2/bookModel";
import type { FollowUpsResponse, QueueItem, QueueTask } from "@/features/customers2/followUpTypes";
import { describeError } from "@/lib/api/errors";
import { newAppointment } from "~/agenda/agendaRoutes";
import { setListOrder } from "~/customers/listOrder";
import { useFollowUps } from "~/data/followUps";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import type { RailAction } from "~/vaho/actions";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { FilterChip, FilterSheet, FilterTiles, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { DataList, type DataListAction, type ListItemSpec } from "~/vaho/lists";
import { PanelCard, PanelCardHead } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Select } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { useFollowUpRoutes } from "./followUpRoutes";
import { PAUSED_STYLE, reasonText, TASK_VOCABULARY, taskWhy } from "./followUpText";
import { useFollowUpAccess } from "./useFollowUpAccess";

type TaskView = Exclude<QueueTask, "write"> | "all" | "paused";
const ANY = "any";
const EMPTY: readonly never[] = [];
const TASK_VIEWS = QUEUE_TASKS.filter((task): task is Exclude<QueueTask, "write"> => task !== "write");
const VIEW_LABEL: Readonly<Record<TaskView, string>> = { all: "Todo", reschedule: "Agendar", callBack: "Volver a llamar", call: "Llamar", paused: t("book.fu.paused") };

const inView = (item: QueueItem, view: TaskView): boolean => {
  if (view === "paused") return item.pausedUntil !== null;
  // Los mensajes se aprueban juntos, en su tarjeta: en la lista solo va lo que hace una persona.
  return item.pausedUntil === null && item.task !== "write" && (view === "all" || item.task === view);
};

const styleOf = (item: QueueItem) => (item.pausedUntil ? PAUSED_STYLE : TASK_VOCABULARY[item.task]);
const whyOf = (item: QueueItem) => [reasonText(item.reason), taskWhy(item)].filter(Boolean).join(" · ");

const queueItem = (item: QueueItem): ListItemSpec => ({
  title: item.name,
  description: whyOf(item),
  // La etiqueta no entra en el nombre de la fila, y es lo que hay que hacer.
  "aria-label": [item.name, styleOf(item).label, whyOf(item)].join(", "),
  descriptionLines: 2,
  leading: <Avatar name={item.name} src={item.avatarUrl} />,
  badge: <StatusBadge status="style" vocabulary={{ style: styleOf(item) }} />,
});

const BOOK: DataListAction<QueueItem> = { id: "book", label: "Agendar", icon: "calendarAdd", tone: "positive", swipe: "trailing", onPress: ([item]) => item && newAppointment({ clientId: item.clientId }) };

export interface FollowUpListProps {
  /** Lo que va sobre la lista: el control que la cambia por la otra. */
  tabs: React.ReactNode;
  /** El de la cabecera; sin él, «Seguimiento». */
  title?: string;
  screenActions?: readonly RailAction[];
}

/** «Por hacer»: los mensajes que esperan aprobación y, debajo, a quién llamar o agendar, lo más urgente arriba. */
export function QueueList({ tabs, title = t("book.fu.title"), screenActions }: FollowUpListProps) {
  const { openCase, callAndLog } = useFollowUpRoutes();
  const call: DataListAction<QueueItem> = { id: "call", label: "Llamar", icon: "phone", swipe: "trailing", onPress: ([item]) => item && callAndLog(item.clientId, item.phone) };
  const { status } = useSession();
  const { canWrite, seesAll, showContact } = useFollowUpAccess();
  const { data, error, isPending, refetch, dataUpdatedAt } = useFollowUps();
  const [view, setView] = React.useState<TaskView>("all");
  const [reason, setReason] = React.useState<string>(ANY);
  const [assignee, setAssignee] = React.useState<string>(ANY);
  const loading = isPending && status !== "demo";

  const items = data?.items ?? EMPTY;
  const filters = { ...NO_QUEUE_FILTERS, reason: reason === ANY ? null : (reason as QueueItem["reason"]), assignee: assignee === ANY ? null : assignee };
  const matching = items.filter((item) => matchesQueue(item, filters, { cuts: null }));
  const countOf = (value: TaskView) => matching.filter((item) => inView(item, value)).length;
  // Si la última llamada del grupo ya se hizo, el filtro vuelve a «Todo».
  const active: TaskView = view !== "all" && countOf(view) === 0 ? "all" : view;
  const visible = sortQueue(matching.filter((item) => inView(item, active)), null, () => "");
  const writes = canWrite ? items.filter((item) => item.task === "write" && !item.pausedUntil) : EMPTY;
  const total = items.filter((item) => inView(item, "all")).length;

  const nameOf = (id: string) => (id === DESK ? t("book.fu.assignee.desk") : (data?.barbers.find((barber) => barber.id === id)?.name ?? id));
  const reasons = QUEUE_REASONS.filter((value) => items.some((item) => item.reason === value && (item.task !== "write" || item.pausedUntil)));
  const assignees = seesAll ? [...new Set(items.map(assigneeOf))] : [];
  const chips: ActiveFilter[] = [
    ...(reason === ANY ? [] : [{ id: "reason", label: reasonText(reason as QueueItem["reason"]) ?? reason, onRemove: () => setReason(ANY) }]),
    ...(assignee === ANY ? [] : [{ id: "assignee", label: nameOf(assignee), onRemove: () => setAssignee(ANY) }]),
  ];
  const clear = () => {
    setReason(ANY);
    setAssignee(ANY);
  };

  return (
    <DataList
      title={title}
      rows={visible}
      getRowId={(item) => item.clientId}
      item={queueItem}
      noun="cliente"
      onRowPress={(item) => {
        setListOrder(visible.map(({ clientId }) => clientId));
        openCase(item.clientId);
      }}
      screenActions={screenActions}
      actions={showContact ? [BOOK, call] : [BOOK]}
      loading={loading}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      noMatch={chips.length > 0 ? { onClear: clear } : undefined}
      header={
        <>
          {tabs}
          <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
          {data && writes.length > 0 ? <ToApprove data={data} count={writes.length} /> : null}
          {data && !canWrite ? (
            <Text size="sm" tone="secondary" className="px-page">
              {t("book.fu.readonly")}
            </Text>
          ) : null}
          {loading || total > 0 || countOf("paused") > 0 || chips.length > 0 ? (
            <FilterTiles
              label="Qué hacer"
              loading={loading}
              value={active}
              onValueChange={setView}
              items={(["all", ...TASK_VIEWS, "paused"] as const).filter((value) => value === "all" || countOf(value) > 0).map((value) => ({ value, label: VIEW_LABEL[value], count: countOf(value) }))}
              leading={
                <>
                  <FilterSheet label="Filtros" count={chips.length} resultCount={visible.length} noun="cliente" onClear={clear}>
                    <Field label={t("book.fu.column.reason")}>
                      <Select inSheet value={reason} onValueChange={setReason} options={[{ value: ANY, label: t("book.fu.metrics.filter.allReasons") }, ...reasons.map((value) => ({ value, label: reasonText(value) ?? value }))]} />
                    </Field>
                    {assignees.length > 1 ? (
                      <Field label={t("book.fu.column.assignee")}>
                        <Select inSheet value={assignee} onValueChange={setAssignee} options={[{ value: ANY, label: t("book.fu.metrics.filter.allOwners") }, ...assignees.map((value) => ({ value, label: nameOf(value) }))]} />
                      </Field>
                    ) : null}
                  </FilterSheet>
                  {chips.map((filter) => (
                    <FilterChip key={filter.id} filter={filter} />
                  ))}
                </>
              }
            />
          ) : null}
        </>
      }
      emptyState={
        <EmptyState
          icon="success"
          title={t(writes.length > 0 ? "book.fu.empty.restTitle" : "book.fu.empty.title")}
          description={writes.length > 0 ? t("book.fu.empty.restHint") : canWrite && data?.autoToday ? t("book.fu.empty.hintAuto", { count: data.autoToday }) : t("book.fu.empty.hint")}
        />
      }
    />
  );
}

/** Los mensajes que las reglas ya escribieron: nada sale sin que alguien los lea. */
function ToApprove({ data, count }: { data: FollowUpsResponse; count: number }) {
  const isOffline = useOnline() === false;
  const { reviewMessages } = useFollowUpRoutes();
  return (
    <View className="px-page">
      <PanelCard tone="info" testID="seguimiento-por-aprobar">
        <PanelCardHead
          eyebrow={data.autoToday > 0 ? t("book.fu.autoToday", { count: data.autoToday }) : "Nadie los ha recibido todavía"}
          title={count === 1 ? "1 mensaje por aprobar" : t("book.fu.todo.writes", { count })}
          lead="Ya llevan el nombre, la firma y la hora que se le ofrece. Léelos y mándalos."
        />
        <Button disabled={isOffline} onPress={() => reviewMessages()}>
          {isOffline ? "Sin conexión" : t("book.fu.approve.review")}
        </Button>
      </PanelCard>
    </View>
  );
}
