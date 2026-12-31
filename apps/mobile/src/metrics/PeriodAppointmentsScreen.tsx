import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { periodRange } from "@/components/date/periodRange";
import type { Appointment } from "@/features/calendar/types";
import { ALL_BARBERS } from "@/features/metrics/types";
import { describeError } from "@/lib/api/errors";
import { openAppointment } from "~/agenda/agendaRoutes";
import { appointmentText, StageBadge } from "~/agenda/AppointmentRow";
import { useAgendaDay } from "~/agenda/useAgendaDay";
import { useCalendarRange } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { FilterChip, FilterTiles } from "~/vaho/filters";
import { DataList, type ListItemSpec } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";

import { MetricsPeriodStepper } from "./MetricsPeriodStepper";
import { ALERT_STATUSES, alertFrom, type AlertStatus } from "./metricsRoutes";
import { useMetricsView, type MetricsView } from "./metricsView";
import { appointmentsOf } from "./periodAppointments";

const ORDER = Object.keys(ALERT_STATUSES) as AlertStatus[];
const LABEL: Readonly<Record<AlertStatus, string>> = { pendingCollection: t("metrics.alert.pending"), noShow: t("metrics.alert.noShow"), cancelled: t("metrics.alert.cancelled") };
const EMPTY_TITLE: Readonly<Record<AlertStatus, string>> = {
  pendingCollection: "Nada por cobrar en este periodo",
  noShow: "Todos llegaron a su cita en este periodo",
  cancelled: "Ninguna cita cancelada en este periodo",
};
const NONE: readonly never[] = [];

/** Las citas detrás de un aviso de Métricas: las que no se cobraron, a las que no llegaron o que se cancelaron. */
export function PeriodAppointmentsScreen() {
  const view = useMetricsView();
  if (view.forbidden) return <ModuleScreen title={t("metrics.kpi.appointments")} forbidden={view.forbidden} />;
  return <PeriodAppointments view={view} />;
}

function PeriodAppointments({ view }: { view: MetricsView }) {
  const { estado } = useLocalSearchParams<{ estado?: string }>();
  const { branch } = useSession();
  const [status, setStatus] = React.useState(() => alertFrom(estado));
  const [today] = React.useState(() => dayKey(new Date()));
  const { ctx, now, can, error: contextError, refetch } = useAgendaDay(today);
  const { from, to } = periodRange(view.date, view.granularity);
  const range = useCalendarRange(dayKey(from), dayKey(to));

  const items = range.data ?? NONE;
  const byStatus = React.useMemo(() => new Map(ORDER.map((id) => [id, appointmentsOf(items, id, view.barberId, now)])), [items, view.barberId, now]);
  const rows = ctx ? (byStatus.get(status) ?? NONE) : NONE;
  const ready = Boolean(ctx && range.data);
  const error = ready ? null : (range.error ?? contextError);
  const barber = view.isOwn || view.barberId === ALL_BARBERS ? undefined : (ctx?.catalog.barbers.find(({ id }) => id === view.barberId)?.name ?? t("metrics.barber"));

  const itemOf = (appointment: Appointment): ListItemSpec => {
    if (!ctx) return { title: "" };
    const { client, name, badge, description } = appointmentText(appointment, ctx, true);
    // En «Inasistencias» y «Canceladas» el estado ya lo dice la ficha elegida.
    return { leading: <Avatar name={name} src={client?.avatarUrl} />, title: name, description, descriptionLines: 2, badge: badge && status === "pendingCollection" ? <StageBadge {...badge} /> : undefined };
  };

  return (
    <DataList
      title={t("metrics.kpi.appointments")}
      rows={rows}
      getRowId={({ id }) => id}
      item={itemOf}
      noun="cita"
      gender="f"
      onRowPress={({ id, start }) => openAppointment(id, start.slice(0, 10))}
      searchBy={(appointment) => {
        if (!ctx) return "";
        const { client, name, description } = appointmentText(appointment, ctx, true);
        return [name, description, can.canContact ? client?.phone : null].filter(Boolean).join(" ");
      }}
      searchPlaceholder={can.canContact ? "Nombre, celular, barbero o servicio" : "Nombre, barbero o servicio"}
      loading={!ready && !error && !view.isDemo}
      error={error ? describeError(error).title : null}
      onRetry={() => void Promise.all([range.refetch(), refetch()])}
      onRefresh={() => range.refetch({ throwOnError: true })}
      // Métricas puede sumar todas las sucursales; las citas se abren de una en una.
      summary={view.allBranches && branch ? `Solo las de ${branch.name}` : undefined}
      header={
        <>
          <OfflineBanner lastSync={range.dataUpdatedAt ? new Date(range.dataUpdatedAt) : undefined} />
          <View className="px-page pt-3">
            <MetricsPeriodStepper view={view} />
          </View>
          <FilterTiles
            label={t("metrics.alert.aria")}
            leading={barber ? <FilterChip filter={{ id: "barber", label: barber, onRemove: () => view.setBarberId(ALL_BARBERS) }} /> : undefined}
            value={status}
            onValueChange={setStatus}
            items={ORDER.map((value) => ({ value, label: LABEL[value], count: ready ? byStatus.get(value)?.length : undefined }))}
          />
        </>
      }
      emptyState={<EmptyState icon="check" title={EMPTY_TITLE[status]} />}
    />
  );
}
