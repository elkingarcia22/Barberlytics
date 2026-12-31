import { parseISO } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { findBarber } from "@/features/calendar/calendarModel";
import { dayWeightOf } from "@/features/calendar/dayWeight";
import { coverageFor, isShortHanded, type DayCoverage } from "@/features/calendar/timeOff/timeOffModel";
import type { DayRhythm } from "@/features/calendar/types";
import type { Absence } from "@/features/team/absenceTypes";
import { useAbsences, useDayRhythm, useDecideAbsence } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { ActionFooter, MetricRow } from "~/vaho/blocks";
import { Avatar, Badge } from "~/vaho/data-display";
import { shortDate, shortWeekday } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { Alert, toastError } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { goBack } from "~/vaho/navigation";
import { RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { agendaNotice } from "./agendaNotice";
import { openAppointment, rejectAbsence, showInAgenda } from "./agendaRoutes";
import { clock, dayText } from "./agendaText";
import { MissingRecord } from "./MissingRecord";
import { ABSENCE_KIND, daysText, TIME_OFF_BADGE } from "./timeOffText";
import { useAgendaDay } from "./useAgendaDay";

/** Cuántas citas afectadas se ven por día; el resto se cuenta. */
const PER_DAY = 3;

/** Lo que hay que saber para decidir una ausencia: los días, las citas que ya tiene y cómo queda el equipo. */
export function AbsenceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const absences = useAbsences();
  const absence = absences.data?.find((item) => item.id === id);
  const { ctx, can, now } = useAgendaDay(absence?.startDate ?? dayKey(new Date()));
  const { data: rhythm } = useDayRhythm();
  const decide = useDecideAbsence();
  const isOffline = useOnline() === false;

  if ((absences.error && !absences.data) || (absences.data && !absence)) {
    return <MissingRecord error={absences.data ? null : absences.error} title="No encontramos esta ausencia" onRetry={absences.refetch} />;
  }

  const approve = () =>
    decide.mutate(
      { id, decision: "approve" },
      {
        onSuccess: ({ memberName }) => {
          agendaNotice(t("calendar.timeOff.approved"), { description: memberName });
          goBack();
        },
        onError: toastError,
      },
    );
  const barber = ctx && absence ? findBarber(ctx.catalog, absence.memberId) : undefined;
  const canDecide = can.canDecideTimeOff && absence?.status === "pending";
  const coverage = ctx && absence ? coverageFor(absence, ctx.catalog.barbers, absences.data ?? []) : [];

  return (
    <RecordScreen
      ids={[id]}
      openId={id}
      onOpenChange={() => undefined}
      title={absence ? t("calendar.timeOff.whose", { kind: ABSENCE_KIND[absence.kind].label, name: absence.memberName.split(" ")[0] }) : "Abriendo la ausencia"}
      titleLeading={<Avatar name={absence?.memberName ?? ""} src={barber?.avatarUrl} size="lg" />}
      description={absence ? daysText(absence.startDate, absence.endDate, now) : undefined}
      footer={
        canDecide ? (
          <ActionFooter
            busy={decide.isPending}
            actions={[
              { id: "approve", label: t("calendar.timeOff.approve"), onSelect: approve, disabled: isOffline, loading: decide.isPending, testID: "ausencia-aprobar" },
              { id: "reject", label: t("calendar.timeOff.reject"), onSelect: () => rejectAbsence(id), disabled: isOffline, testID: "ausencia-rechazar" },
            ]}
          />
        ) : undefined
      }
    >
      <OfflineBanner lastSync={absences.dataUpdatedAt ? new Date(absences.dataUpdatedAt) : undefined} />
      {absence && ctx ? <AbsenceDetail absence={absence} coverage={coverage} rhythm={rhythm} now={now} showTeam={!can.ownBarberId} canDecide={canDecide} /> : <InfoCardSkeleton rows={4} />}
    </RecordScreen>
  );
}

interface AbsenceDetailProps {
  absence: Absence;
  coverage: readonly DayCoverage[];
  rhythm: DayRhythm | undefined;
  now: Date;
  /** Quién más falta es cosa de quien organiza al equipo; un barbero solo tiene lo suyo. */
  showTeam: boolean;
  canDecide: boolean;
}

const listDays = (days: readonly DayCoverage[]) => days.map(({ date }) => `${shortWeekday(date)} ${date.getDate()}`).join(", ");

/** Las citas que no caben y, en el último día de quien decide, qué pasa con ellas. */
function footerText(hidden: number, showHint: boolean): string | undefined {
  const parts = [hidden > 0 ? t("calendar.timeOff.moreThatDay", { count: hidden }) : null, showHint ? t("calendar.timeOff.bookedHint") : null];
  return parts.filter(Boolean).join(". ") || undefined;
}

function teamText({ works, alsoOff }: DayCoverage): string {
  if (!works) return t("calendar.timeOff.notWorking");
  if (alsoOff.length === 0) return t("calendar.timeOff.nobodyElse");
  return t("calendar.timeOff.alsoOff", { names: alsoOff.map(({ name, pending }) => (pending ? `${name} (${t("calendar.timeOff.pendingLower")})` : name)).join(", ") });
}

function AbsenceDetail({ absence, coverage, rhythm, now, showTeam, canDecide }: AbsenceDetailProps) {
  const working = coverage.filter((day) => day.works);
  const heavy = working.filter((day) => dayWeightOf(rhythm, day.date)?.level === "heavy");
  const short = showTeam ? working.filter(isShortHanded) : [];
  const { variant, label } = TIME_OFF_BADGE[absence.status];
  const requestedAt = parseISO(absence.requestedAt);
  const byDay = [...new Set(absence.affected.map(({ start }) => start.slice(0, 10)))].sort().map((day) => ({ day, items: absence.affected.filter(({ start }) => start.startsWith(day)) }));

  return (
    <>
      <View className="gap-3">
        <View className="flex-row">
          <Badge variant={variant}>{label}</Badge>
        </View>
        {absence.note ? <Text>{`«${absence.note}»`}</Text> : null}
        <Text size="sm" tone="muted">
          {t("calendar.timeOff.requested", { name: absence.requestedBy, when: `${shortDate(requestedAt, now)}, ${clock(requestedAt)}` })}
        </Text>
        {absence.status === "rejected" && absence.reason ? <Text size="sm">{`Motivo: ${absence.reason}`}</Text> : null}
        {/* La rechazada no está en la agenda, y un día que no trabaja no tiene columna: no habría nada que ver. */}
        {absence.status !== "rejected" && working.length > 0 ? (
          <Button variant="outline" onPress={() => showInAgenda(dayKey(working[0].date), { barberId: absence.memberId, timeOff: { type: "absence", id: absence.id } })} testID="ausencia-ver">
            {t("calendar.timeOff.showInCalendar")}
          </Button>
        ) : null}
      </View>
      <MetricRow
        label={t("calendar.timeOff.title")}
        items={[
          { label: t("calendar.timeOff.booked"), value: absence.affected.length },
          { label: t("calendar.timeOff.days"), value: coverage.length },
          { label: t("calendar.timeOff.workDays"), value: working.length },
        ]}
      />
      {heavy.length > 0 ? <Alert tone="warning" title={t("calendar.timeOff.heavyDays", { count: heavy.length, days: listDays(heavy) })} /> : null}
      {short.length > 0 ? <Alert tone="warning" title={t("calendar.timeOff.shortHanded", { days: listDays(short) })} /> : null}
      {byDay.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("calendar.timeOff.bookedNone")}
        </Text>
      ) : (
        <View className="gap-4">
          {byDay.map(({ day, items }, index) => (
            <ListSection records key={day} title={dayText(parseISO(day), now)} footer={footerText(items.length - PER_DAY, canDecide && index === byDay.length - 1)}>
              {items.slice(0, PER_DAY).map((item) => (
                <NavRow key={item.id} title={item.client || t("calendar.clientType.walkin")} meta={clock(parseISO(item.start))} onPress={() => openAppointment(item.id, day)} />
              ))}
            </ListSection>
          ))}
        </View>
      )}
      {showTeam ? (
        <ListSection title={t("calendar.timeOff.teamTitle")}>
          {coverage.map((day) => (
            <ListItem
              key={dayKey(day.date)}
              title={dayText(day.date, now)}
              description={teamText(day)}
              descriptionLines={2}
              meta={day.works ? t("calendar.timeOff.available", { count: day.available, total: day.scheduled }) : undefined}
            />
          ))}
        </ListSection>
      ) : null}
    </>
  );
}
