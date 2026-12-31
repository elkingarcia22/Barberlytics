import { format } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { canOpen } from "@/features/access/access";
import { appointmentStart, findBarber, findClient, lateMinutes, durationLabel, servicesOf, type ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment } from "@/features/calendar/types";
import { summarize } from "@/features/transactions/accountSummary";
import type { Account } from "@/features/transactions/types";
import { newAppointment, openAppointment, payAppointment } from "~/agenda/agendaRoutes";
import { clock, dayText } from "~/agenda/agendaText";
import { useAgendaDay } from "~/agenda/useAgendaDay";
import { useNow } from "~/agenda/useNow";
import { dayKey } from "~/data/calendar";
import { useMonthGoal } from "~/data/goal";
import { useAccountsBetween, useUnpaidAccounts } from "~/data/register";
import { t } from "~/i18n";
import { accountName } from "~/register/accountText";
import { LoadFailure } from "~/register/LoadFailure";
import { openRegister } from "~/register/registerRoutes";
import { useRegisterAccess } from "~/register/useRegisterAccess";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { BarChart, BarList } from "~/vaho/charts";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { AttentionCenter, EmptyState, Progress, type AttentionTopic } from "~/vaho/feedback";
import { InfoCard, InfoCardSkeleton, Stat } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Text } from "~/vaho/typography";

import { GoalCard } from "./GoalCard";
import { countDay, inStage, teamLoad, weekOfSales, weekStart } from "./homeModel";
import { openAgenda } from "./homeRoutes";

const NEXT_SHOWN = 4;
const EMPTY: readonly never[] = [];
/** Un porcentaje de 0 a 100. */
const share = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Cómo va el día: lo que entra, lo que toca y lo que se cayó. Es de quien gestiona la barbería. */
export function HomeScreen() {
  const { access, status } = useSession();
  const canSee = status === "demo" || (!access.isBarber && canOpen(access, "metrics"));
  if (!canSee) return <ModuleScreen title="Inicio" forbidden="El resumen del negocio lo ven el dueño y la administración." />;
  return <Home />;
}

function Home() {
  const { status } = useSession();
  const { formatMoney } = useRegisterAccess();
  const now = useNow();
  const today = dayKey(now);
  const agenda = useAgendaDay(today);
  const accounts = useAccountsBetween(dayKey(weekStart(now)), today);
  const unpaid = useUnpaidAccounts();
  const goal = useMonthGoal(format(now, "yyyy-MM"));
  const isOffline = useOnline() === false;
  const { ctx, day } = agenda;

  const refetch = () => Promise.all([agenda.refetch(), accounts.refetch(), unpaid.refetch(), goal.refetch()]);
  const actions: RailAction[] = [
    { id: "create", label: t("calendar.create.title"), icon: "plus", scope: ["screen"], primary: true, create: true, blockedReason: isOffline ? "Sin conexión. Crear una cita necesita internet." : null, onSelect: () => newAppointment({ date: today }) },
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void refetch() },
  ];
  const items = accounts.data?.items ?? EMPTY;
  const failed = agenda.error ?? (accounts.data ? null : accounts.error);

  return (
    <ModuleScreen title="Inicio" description={dayText(now, now)} actions={actions}>
      <OfflineBanner lastSync={agenda.updatedAt} />
      <View className="gap-section">
        {status === "demo" ? null : failed ? (
          <LoadFailure error={failed} onRetry={() => void refetch()} />
        ) : !ctx || !day || !accounts.data ? (
          <>
            <InfoCardSkeleton title="Cobrado hoy" rows={2} />
            <InfoCardSkeleton title="Las citas de hoy" rows={2} />
            <InfoCardSkeleton rows={4} />
          </>
        ) : (
          <>
            <TodayMoney accounts={items.filter(({ date }) => date.slice(0, 10) === today)} />
            <Attention appointments={day.appointments} unpaid={unpaid.data?.items ?? EMPTY} ctx={ctx} now={now} date={today} />
            <TodayAppointments appointments={day.appointments} ctx={ctx} now={now} date={today} />
            <BarChart title="La semana" description="Lo cobrado en los últimos siete días." seriesName="Cobrado" data={weekOfSales(items, now)} formatValue={formatMoney} />
            <GoalCard goal={goal.data} error={goal.error} onRetry={() => void goal.refetch()} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

/** Lo cobrado hoy frente a lo que suman las cuentas del día: las mismas cifras que Caja. */
function TodayMoney({ accounts }: { accounts: readonly Account[] }) {
  const { access } = useSession();
  const { formatMoney } = useRegisterAccess();
  const { collected, billed, receivable, tips } = summarize(accounts);
  const percent = share(collected, billed);
  return (
    <InfoCard testID="inicio-cobrado" title="Cobrado hoy" onPress={() => openRegister(access.role)} description={billed > 0 ? `De ${formatMoney(billed)} que suman las cuentas del día` : "Hoy aún no hay cuentas"}>
      <View className="gap-3">
        <Text weight="bold" tabular adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 34, lineHeight: 41 }}>
          {formatMoney(collected)}
        </Text>
        {billed > 0 ? <Progress value={percent} label={`Cobrado el ${percent} por ciento`} /> : null}
        <View className="flex-row flex-wrap gap-4">
          <Stat label="Por cobrar" value={formatMoney(receivable)} />
          <Stat label="Propinas" value={formatMoney(tips)} />
        </View>
      </View>
    </InfoCard>
  );
}

interface DayProps {
  appointments: readonly Appointment[];
  ctx: ModelContext;
  now: Date;
  date: string;
}

const nameOf = (appointment: Appointment, ctx: ModelContext): string => findClient(ctx.catalog, appointment.clientId)?.name ?? t("calendar.clientType.walkin");
const barberOf = (appointment: Appointment, ctx: ModelContext): string => findBarber(ctx.catalog, appointment.barberId)?.name.split(" ")[0] ?? "";
const lineOf = (appointment: Appointment, ctx: ModelContext): string => [barberOf(appointment, ctx), servicesOf(ctx.catalog, appointment).map(({ name }) => name).join(", ")].filter(Boolean).join(" · ");

/** Lo que no puede esperar, del más urgente al menos: cobrar, recibir, llamar y lo que quedó de otros días. */
function Attention({ appointments, unpaid, ctx, now, date }: DayProps & { unpaid: readonly Account[] }) {
  const { formatMoney } = useRegisterAccess();
  const casesOf = (stage: "toCollect" | "waiting" | "late") =>
    inStage(appointments, stage, now).map((appointment) => ({
      id: appointment.id,
      title: nameOf(appointment, ctx),
      description: lineOf(appointment, ctx),
      meta: stage === "late" ? `${durationLabel(lateMinutes(appointment, now) ?? 0)} tarde` : clock(appointmentStart(appointment)),
      action: stage === "toCollect" ? { label: t("transactions.unpaid.charge"), icon: "wallet" as const, onSelect: () => payAppointment(appointment.id, date) } : undefined,
      onView: () => openAppointment(appointment.id, date),
    }));
  const toCollect = casesOf("toCollect");
  const waiting = casesOf("waiting");
  const late = casesOf("late");
  const topics: AttentionTopic[] = [
    { id: "toCollect", icon: "wallet", label: "Listas para cobrar", hint: "Ya terminó su servicio y falta cobrarlas.", count: toCollect.length, tone: "warning", cases: toCollect },
    { id: "waiting", icon: "barberChair", label: "En la sala", hint: "Ya llegaron y esperan su turno.", count: waiting.length, tone: "neutral", cases: waiting },
    { id: "late", icon: "clock", label: "Pasaron de su hora", hint: "Su hora ya pasó y no han llegado. Llama o marca «No vino».", count: late.length, tone: "warning", cases: late },
    {
      id: "unpaid",
      icon: "cashRegister",
      label: t("transactions.unpaid.topic"),
      hint: "Citas de los últimos 30 días que nadie cobró. Si el cliente no vino, márcalo en la cita.",
      count: unpaid.length,
      tone: "warning",
      cases: unpaid.map((account) => ({
        id: account.id,
        title: accountName(account),
        description: [dayText(new Date(account.date), now), account.barber?.split(" ")[0]].filter(Boolean).join(" · "),
        meta: formatMoney(account.balance),
        action: account.appointmentId ? { label: t("transactions.unpaid.charge"), icon: "wallet" as const, onSelect: () => payAppointment(account.appointmentId!, account.date.slice(0, 10)) } : undefined,
        onView: account.appointmentId ? () => openAppointment(account.appointmentId!, account.date.slice(0, 10)) : undefined,
      })),
    },
  ];
  return <AttentionCenter testID="inicio-por-atender" label="Por atender" topics={topics} calmTitle="Todo al día" calmDetail="Nadie espera y no hay nada por cobrar." />;
}

function TodayAppointments({ appointments, ctx, now, date }: DayProps) {
  const { total, done, lost } = countDay(appointments, now);
  const next = inStage(appointments, "upcoming", now);
  const team = teamLoad(appointments, ctx.catalog.barbers, now);
  if (total + lost === 0) return <EmptyState icon="calendar" title="Hoy no hay citas" description="Cuando agendes una, aparece aquí con quien la atiende." />;
  return (
    <>
      <InfoCard testID="inicio-citas" title="Las citas de hoy" onPress={openAgenda}>
        <View className="flex-row flex-wrap gap-4">
          <Stat label="Atendidas" value={`${done} de ${total}`} />
          <Stat label="Por llegar" value={String(next.length)} />
          <Stat label="Se cayeron" value={String(lost)} tone={lost > 0 ? "warning" : undefined} hint={lost > 0 ? "Canceladas o no vinieron" : undefined} />
        </View>
      </InfoCard>
      {next.length > 0 ? (
        <ListSection records title="Lo que sigue">
          {[
            ...next.slice(0, NEXT_SHOWN).map((appointment) => (
              <ListItem key={appointment.id} title={nameOf(appointment, ctx)} description={lineOf(appointment, ctx)} meta={clock(appointmentStart(appointment))} onPress={() => openAppointment(appointment.id, date)} />
            )),
            ...(next.length > NEXT_SHOWN ? [<NavRow key="all" title="Ver la agenda" description={`${next.length - NEXT_SHOWN} más por llegar`} onPress={openAgenda} />] : []),
          ]}
        </ListSection>
      ) : null}
      {team.length > 0 ? <BarList title="El equipo hoy" description="Las citas de cada quien." unit="citas" items={team.map(({ id, name, total: count, done: attended }) => ({ id, label: name.split(" ")[0] ?? name, value: count, meta: attended > 0 ? `${attended} ${attended === 1 ? "atendida" : "atendidas"}` : undefined }))} /> : null}
    </>
  );
}
