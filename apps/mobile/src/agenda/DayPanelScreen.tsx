import { isBefore, isSameDay, parseISO, startOfDay } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { applyDayHours, appointmentTotal, barberLoad, findBarber, findClient, isActive, isUnpaid, isWorkingOn, type ModelContext } from "@/features/calendar/calendarModel";
import { dayBrief, type BriefLine } from "@/features/calendar/dayBrief";
import { absencesOn, clientsOf } from "@/features/calendar/dayPanel/dayPanelModel";
import { dayWeightOf } from "@/features/calendar/dayWeight";
import { ABSENCE_BLOCK_PREFIX, blockAppliesOn } from "@/features/calendar/timeOff/timeOffModel";
import { BLOCK_CATEGORY_KEYS, type Appointment, type CalendarDay, type TimeBlock } from "@/features/calendar/types";
import type { Absence } from "@/features/team/absenceTypes";
import { openCustomer } from "~/customers/customerRoutes";
import { useAbsences, useDayRhythm } from "~/data/agendaViews";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { MetricRow } from "~/vaho/blocks";
import { Avatar, Badge, IconTile } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState, Progress } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { AgendaError } from "./AgendaError";
import { newAppointment, openAbsence, openBlockReview, showInAgenda } from "./agendaRoutes";
import { clock, countText, dateOfRoute, dayText } from "./agendaText";
import { AppointmentRow } from "./AppointmentRow";
import { ABSENCE_KIND, blockStatus, daysText, TIME_OFF_BADGE } from "./timeOffText";
import { useAgendaDay } from "./useAgendaDay";

type Tab = "summary" | "appointments" | "clients" | "off";

/** Un día entero de un vistazo: cómo viene, quién trabaja, quién viene y quién falta. */
export function DayPanelScreen() {
  const { fecha } = useLocalSearchParams<{ fecha?: string }>();
  const { status, access } = useSession();
  const dateKey = dateOfRoute(fecha);
  const { ctx, day, date, now, can, error, updatedAt, refetch } = useAgendaDay(dateKey);
  const allAbsences = useAbsences();
  const isOffline = useOnline() === false;
  const [tab, setTab] = React.useState<Tab>("summary");

  const appointments = [...(day?.appointments ?? [])].sort((a, b) => a.start.localeCompare(b.start));
  const clients = clientsOf(appointments);
  const absences = absencesOn(allAbsences.data ?? [], dateKey, can.ownBarberId);
  const blocks = (day?.blocks ?? []).filter((block) => blockAppliesOn(block, date) && !block.id.startsWith(ABSENCE_BLOCK_PREFIX));
  const actions: RailAction[] = [
    ...(can.canCreateAppointments ? [{ id: "book", label: t("calendar.dayPanel.book"), icon: "plus" as const, scope: ["screen" as const], primary: true, create: true, blockedReason: isOffline ? "Sin conexión. Crear una cita necesita internet." : null, onSelect: () => newAppointment({ date: dateKey }) }] : []),
    { id: "open", label: t("calendar.dayPanel.openDay"), icon: "calendar", scope: ["screen"], group: "view", onSelect: () => showInAgenda(dateKey) },
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], group: "view", onSelect: () => void Promise.all([refetch(), allAbsences.refetch()]) },
  ];

  return (
    <ModuleScreen
      title={dayText(date, now)}
      actions={actions}
      tabs={[
        { id: "summary", label: "Resumen" },
        { id: "appointments", label: "Citas", count: appointments.length },
        { id: "clients", label: "Clientes", count: clients.length },
        { id: "off", label: "Fuera", count: absences.length + blocks.length },
      ]}
      tab={tab}
      onTabChange={(id) => setTab(id as Tab)}
    >
      <View className="gap-5">
        <OfflineBanner lastSync={updatedAt} />
        {error ? (
          <AgendaError error={error} onRetry={refetch} />
        ) : !ctx || !day ? (
          status === "demo" ? <EmptyState icon="calendar" title={t("calendar.dayPanel.empty.appointments")} /> : <InfoCardSkeleton rows={5} />
        ) : tab === "summary" ? (
          <DaySummary day={day} ctx={ctx} date={date} now={now} absences={absences} blocks={blocks} onOpenBarber={(barberId) => showInAgenda(dateKey, { barberId })} />
        ) : tab === "appointments" ? (
          appointments.length ? (
            <ListSection>
              {appointments.map((item) => (
                <AppointmentRow key={item.id} appointment={item} ctx={ctx} />
              ))}
            </ListSection>
          ) : (
            <EmptyState icon="calendar" title={t("calendar.dayPanel.empty.appointments")} />
          )
        ) : tab === "clients" ? (
          clients.length ? (
            <ListSection>
              {clients.map(({ clientId, first, count }) => {
                const client = findClient(ctx.catalog, clientId);
                const isKnown = Boolean(client) && client?.type !== "walkin";
                const row = {
                  leading: <Avatar name={client?.name ?? ""} src={client?.avatarUrl} />,
                  title: client?.name ?? t("calendar.clientType.walkin"),
                  description: [clock(parseISO(first.start)), isKnown && client ? t("calendar.dayPanel.client.visits", { count: client.visits }) : null, count > 1 ? countText(count) : null].filter(Boolean).join(" · "),
                  badge: client?.notes.some(({ kind }) => kind === "allergy") ? <Badge variant="warning">{t("calendar.dayPanel.client.allergy")}</Badge> : undefined,
                };
                return isKnown ? <NavRow key={clientId} {...row} onPress={() => openCustomer(access, clientId)} /> : <ListItem key={clientId} {...row} />;
              })}
            </ListSection>
          ) : (
            <EmptyState icon="users" title={t("calendar.dayPanel.empty.clients")} />
          )
        ) : (
          <DayOff absences={absences} blocks={blocks} ctx={ctx} now={now} />
        )}
      </View>
    </ModuleScreen>
  );
}

interface DaySummaryProps {
  day: CalendarDay;
  ctx: ModelContext;
  date: Date;
  now: Date;
  absences: readonly Absence[];
  blocks: readonly TimeBlock[];
  onOpenBarber: (barberId: string) => void;
}

const BRIEF_DOT: Readonly<Record<BriefLine["tone"], string>> = { negative: "bg-status-negative", warning: "bg-status-warning", positive: "bg-status-positive", info: "bg-status-info" };

/** Las cifras del día, como en la web. */
export function dayFigures(appointments: readonly Appointment[], ctx: ModelContext) {
  const active = appointments.filter(isActive);
  return {
    booked: active.length,
    unpaid: active.filter(isUnpaid).length,
    lost: appointments.length - active.length,
    total: active.reduce((sum, item) => sum + (item.payment?.total ?? appointmentTotal(ctx.catalog, item)), 0),
    collected: active.filter((item) => item.status === "paid").reduce((sum, item) => sum + (item.payment?.total ?? 0), 0),
  };
}

function DaySummary({ day, ctx, date, now, absences, blocks, onOpenBarber }: DaySummaryProps) {
  const { data: rhythm } = useDayRhythm();
  const weight = dayWeightOf(rhythm, date);
  const isPast = isBefore(startOfDay(date), startOfDay(now));
  const { booked, unpaid, lost, total, collected } = dayFigures(day.appointments, ctx);
  const lines = dayBrief(day, ctx.catalog, date, now);
  const own = ctx.access?.ownBarberId;
  const team = applyDayHours(ctx.catalog.barbers, date, day.hours)
    .map((barber) => ({ barber, off: absences.find(({ memberId }) => memberId === barber.id), works: isWorkingOn(barber, date), load: isWorkingOn(barber, date) ? barberLoad(barber, date, day.appointments) : 0, count: day.appointments.filter((item) => item.barberId === barber.id && isActive(item)).length }))
    .filter(({ works, off }) => works || off)
    .sort((a, b) => b.load - a.load);
  const working = team.filter(({ works, off }) => works && off?.status !== "approved").length;

  return (
    <>
      <View className="flex-row flex-wrap gap-2">
        {weight ? <Badge variant={weight.level === "heavy" ? "warning" : "neutral"}>{t(`calendar.weight.${weight.level}`)}</Badge> : null}
        {isSameDay(date, now) ? <Badge variant="outline">{t("calendar.dayPanel.tag.today")}</Badge> : null}
        {isPast ? <Badge variant="neutral">{t("calendar.dayPanel.tag.past")}</Badge> : null}
        {absences.length ? <Badge variant="warning">{t("calendar.dayPanel.tag.off", { count: absences.length })}</Badge> : null}
        {blocks.some((block) => block.status === "pending") ? <Badge variant="warning">{t("calendar.dayPanel.tag.pendingBlocks")}</Badge> : null}
      </View>
      <MetricRow
        label={t("calendar.dayPanel.hint")}
        items={[
          { label: t("calendar.dayPanel.stat.appointments"), value: booked, caption: weight ? t("calendar.dayPanel.stat.usually", { count: weight.expected }) : undefined },
          { label: t(isPast ? "calendar.dayPanel.stat.unpaid" : "calendar.dayPanel.stat.pending"), value: unpaid },
          { label: t("calendar.dayPanel.stat.lost"), value: lost },
          Boolean(ctx.access?.showTotals) && { label: t("calendar.dayPanel.stat.money"), value: ctx.formatMoney(total), caption: t("calendar.dayPanel.stat.collected", { amount: ctx.formatMoney(collected) }) },
        ]}
      />
      {lines.length ? (
        <View className="gap-2">
          <Text variant="eyebrow" accessibilityRole="header" className="px-card">
            {t("calendar.dayPanel.insights")}
          </Text>
          {lines.map((line) => (
            <View key={line.id} className="flex-row items-center gap-3 px-card">
              <View className={cn("h-2 w-2 rounded-full", BRIEF_DOT[line.tone])} />
              <Text className="flex-1">{t(line.textKey, line.params)}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {team.length ? (
        <ListSection title={own ? "Tu jornada" : t("calendar.dayPanel.team")} footer={own ? undefined : t("calendar.dayPanel.teamHint", { working, total: ctx.catalog.barbers.length })}>
          {team.map(({ barber, off, load, count }) => {
            const percent = Math.round(load * 100);
            return (
              <NavRow
                key={barber.id}
                leading={<Avatar name={barber.name} src={barber.avatarUrl} />}
                title={barber.name}
                description={off ? t(off.status === "pending" ? "calendar.dayPanel.offPending" : "calendar.dayPanel.off") : `${countText(count)} · ${percent} %`}
                badge={
                  off?.status === "approved" ? undefined : (
                    <View className="w-14">
                      <Progress value={percent} className="h-1" />
                    </View>
                  )
                }
                aria-label={off ? undefined : t("calendar.dayPanel.barberAria", { name: barber.name, percent, count })}
                onPress={() => onOpenBarber(barber.id)}
              />
            );
          })}
        </ListSection>
      ) : null}
    </>
  );
}

/** Quién falta y qué ratos están bloqueados. */
function DayOff({ absences, blocks, ctx, now }: Pick<DaySummaryProps, "absences" | "blocks" | "ctx" | "now">) {
  if (absences.length + blocks.length === 0) return <EmptyState icon="users" title={t("calendar.dayPanel.empty.absences")} description={t("calendar.dayPanel.empty.blocks")} />;
  const badgeOf = (status: Absence["status"]) => <Badge variant={TIME_OFF_BADGE[status].variant}>{TIME_OFF_BADGE[status].label}</Badge>;
  return (
    <>
      {absences.length ? (
        <ListSection title="Ausencias">
          {absences.map((absence) => (
            <NavRow
              key={absence.id}
              leading={<IconTile icon={ABSENCE_KIND[absence.kind].icon} tone={absence.status === "pending" ? "warning" : "neutral"} />}
              title={`${ABSENCE_KIND[absence.kind].label} · ${absence.memberName.split(" ")[0]}`}
              description={daysText(absence.startDate, absence.endDate, now)}
              descriptionLines={2}
              badge={badgeOf(absence.status)}
              onPress={() => openAbsence(absence.id)}
            />
          ))}
        </ListSection>
      ) : null}
      {blocks.length ? (
        <ListSection title={t("calendar.timeOff.blocks")}>
          {blocks.map((block) => (
            <NavRow
              key={block.id}
              leading={<IconTile icon="lock" tone={block.status === "pending" ? "warning" : "neutral"} />}
              title={[t(BLOCK_CATEGORY_KEYS[block.category]), findBarber(ctx.catalog, block.barberId)?.name.split(" ")[0]].filter(Boolean).join(" · ")}
              description={`${block.startTime}–${block.endTime}`}
              badge={block.status === "pending" ? badgeOf(blockStatus(block)) : undefined}
              onPress={() => openBlockReview(block.id)}
            />
          ))}
        </ListSection>
      ) : null}
    </>
  );
}
