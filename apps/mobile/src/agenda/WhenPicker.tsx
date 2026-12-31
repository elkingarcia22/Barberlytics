import { differenceInCalendarDays, min, parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { atMinutes, parseClock } from "@/components/scheduling/scheduleUtils";
import { freeTimes, windowOf, type FreeTime } from "@/features/calendar/createAppointment/daySlots";
import { findBarber, placementProblem, placementReason, toLocalIso } from "@/features/calendar/calendarModel";
import { resourceConflict, resourceReason, type AgendaResource, type ResourceConflict } from "@/features/calendar/resourceModel";
import { describeError } from "@/lib/api/errors";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { TimePicker } from "~/vaho/date";
import { Alert, Skeleton } from "~/vaho/feedback";
import { PanelQuestion } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { DayStrip, TimeSlotGroups, type TimeSlotGroup } from "~/vaho/scheduling";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { Text } from "~/vaho/typography";

import { clock, dayText } from "./agendaText";
import type { AgendaDay } from "./useAgendaDay";

const DAYS_AHEAD = 60;
const MARGIN_DAYS = 14;
const STEP_MINUTES = 15;
const WINDOWS = [
  { id: "morning", label: "Mañana" },
  { id: "afternoon", label: "Tarde" },
  { id: "evening", label: "Noche" },
] as const;
const SKELETON_SLOTS = 8;

export interface When {
  /** «2026-12-22». */
  date: string;
  /** «15:30», o `null` mientras no se elige. */
  time: string | null;
}

/** La visita a la que se le busca hora: con quién, qué se hace y cuánto dura. */
export interface Visit {
  barberId: string;
  serviceIds: readonly string[];
  durationMin: number;
  /** La cita que se está moviendo: no se estorba a sí misma. */
  excludeId?: string;
  resources: readonly AgendaResource[];
}

/** El recurso especial que esa visita pediría y ya está ocupado, con la regla de la web. */
function conflictAt({ ctx, day, date }: AgendaDay, { barberId, serviceIds, durationMin, excludeId, resources }: Visit, minute: number): ResourceConflict | null {
  if (!ctx || !day || resources.length === 0) return null;
  const candidate = { id: excludeId ?? "", serviceIds: [...serviceIds], barberId, durationMin, start: toLocalIso(atMinutes(date, minute)), status: "scheduled" as const };
  return resourceConflict(resources, day.appointments, ctx.catalog, candidate);
}

/** Las horas en que el barbero puede y no falta ningún recurso. */
function timesFor(agenda: AgendaDay, visit: Visit): readonly FreeTime[] {
  const { ctx, day, date, now } = agenda;
  const barber = ctx ? findBarber(ctx.catalog, visit.barberId) : undefined;
  if (!day || !barber) return [];
  return freeTimes({ data: day, day: date, barbers: [barber], durationMin: visit.durationMin, now, excludeId: visit.excludeId, isTaken: (_, minute) => conflictAt(agenda, visit, minute) !== null });
}

/** Si esa hora está libre y, si no, por qué. `null` mientras el día no ha llegado. */
export function checkWhen(agenda: AgendaDay, { time }: When, visit: Visit): { isFree: boolean; reason: string | null } | null {
  const { ctx, day, date } = agenda;
  if (!ctx || !day) return null;
  const barber = findBarber(ctx.catalog, visit.barberId);
  if (!barber || !time) return { isFree: false, reason: null };
  const from = parseClock(time);
  if (timesFor(agenda, visit).some(({ minute }) => minute === from)) return { isFree: true, reason: null };
  return { isFree: false, reason: placementReason(placementProblem(day, barber, date, from, from + visit.durationMin, visit.excludeId), ctx, barber) ?? resourceReason(conflictAt(agenda, visit, from), ctx) };
}

interface WhenPickerProps {
  value: When;
  onChange: (value: When) => void;
  agenda: AgendaDay;
  visit: Visit;
}

/** El día en la tira y las horas libres del barbero. Quien puede saltarse el horario tiene además «Otra hora». */
export function WhenPicker({ value, onChange, agenda, visit }: WhenPickerProps) {
  const { ctx, day, date, now, can, error, refetch } = agenda;
  // La tira arranca hoy, o en el día de la cita si ya pasó, y no se corre mientras la hoja está abierta.
  const [strip] = React.useState(() => {
    const first = min([now, parseISO(value.date)]);
    return { first, count: Math.max(DAYS_AHEAD, differenceInCalendarDays(parseISO(value.date), first) + MARGIN_DAYS) };
  });
  const barber = ctx ? findBarber(ctx.catalog, visit.barberId) : undefined;
  const slots = timesFor(agenda, visit);
  const timeOf = (start: Date) => `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;
  const groups: TimeSlotGroup[] = WINDOWS.map(({ id, label }) => ({
    id,
    label,
    options: slots.filter(({ minute }) => windowOf(minute) === id).map(({ start }) => ({ time: timeOf(start), label: clock(start), ariaLabel: `${clock(start)} con ${barber?.name ?? ""}`, selected: timeOf(start) === value.time })),
  }));
  const isOther = Boolean(value.time) && !slots.some(({ start }) => timeOf(start) === value.time);

  return (
    <PanelQuestion title={t("calendar.createV.whenTitle")}>
      <View className="-mx-page">
        <DayStrip inset={SCREEN_MARGIN} first={strip.first} count={strip.count} value={parseISO(value.date)} onValueChange={(next) => onChange({ date: dayKey(next), time: value.time })} />
      </View>
      {/* La tira no dice el mes: con una fecha lejana, «12» a secas no se entiende. */}
      <Text weight="semibold" accessibilityLiveRegion="polite">
        {[dayText(date, now), value.time ? clock(startOf(value)!) : null].filter(Boolean).join(", ")}
      </Text>
      {!barber && ctx ? (
        <Alert title={t("calendar.create.pickBarber")}>Con el barbero elegido salen sus horas libres.</Alert>
      ) : error ? (
        <Alert
          tone="negative"
          title={describeError(error).title}
          action={
            <Button size="sm" variant="outline" onPress={() => void refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : !day ? (
        <View className="flex-row flex-wrap gap-2" accessibilityLabel="Buscando horas libres">
          {Array.from({ length: SKELETON_SLOTS }, (_, index) => (
            <Skeleton key={index} width={84} height={44} className="rounded-full" />
          ))}
        </View>
      ) : slots.length === 0 ? (
        <Alert title={barber ? t("calendar.createV.noTimesBarber", { name: barber.name.split(" ")[0] }) : t("calendar.createV.noTimes")}>{t("calendar.createV.noTimesHint")}</Alert>
      ) : (
        <TimeSlotGroups groups={groups} onPick={(time) => onChange({ ...value, time })} />
      )}
      {can.canForce && barber ? (
        <TimePicker label="Otra hora" description="Aunque no esté libre o quede fuera de su horario." value={isOther ? value.time : null} onValueChange={(time) => onChange({ ...value, time })} step={STEP_MINUTES} />
      ) : null}
    </PanelQuestion>
  );
}

/** El momento elegido, ya como fecha. */
export const startOf = ({ date, time }: When): Date | null => (time ? atMinutes(parseISO(date), parseClock(time)) : null);
