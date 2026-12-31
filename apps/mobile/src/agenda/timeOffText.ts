import { addDays, eachDayOfInterval, max, parseISO, startOfDay } from "date-fns";

import type { AbsenceKind, Absence } from "@/features/team/absenceTypes";
import { blockAppliesOn, daysOf } from "@/features/calendar/timeOff/timeOffModel";
import { BLOCK_REPEAT_KEYS, type TimeBlock } from "@/features/calendar/types";
import type { IconName } from "@/icons/iconTypes";
import { t } from "~/i18n";
import type { BadgeVariant } from "~/vaho/data-display";
import { shortRange } from "~/vaho/date/dateText";

import { dayText } from "./agendaText";

/** Cómo se dicen las ausencias en la app. Los nombres son los de Equipo en la web. */
export const ABSENCE_KIND: Readonly<Record<AbsenceKind, { label: string; icon: IconName }>> = {
  vacation: { label: "Vacaciones", icon: "sun" },
  sick: { label: "Incapacidad", icon: "warning" },
  personal: { label: "Permiso", icon: "users" },
};

export const TIME_OFF_BADGE: Readonly<Record<Absence["status"], { variant: BadgeVariant; label: string }>> = {
  pending: { variant: "warning", label: t("calendar.timeOff.pending") },
  approved: { variant: "positive", label: t("calendar.timeOff.approved") },
  rejected: { variant: "neutral", label: t("calendar.timeOff.rejected") },
};

export const blockStatus = (block: Pick<TimeBlock, "status">): Absence["status"] => (block.status === "pending" ? "pending" : "approved");

/** «Mié 23 dic» o «23 – 25 dic · 3 días». */
export function daysText(startDate: string, endDate: string, now: Date): string {
  const days = daysOf(startDate, endDate);
  if (days.length === 1) return dayText(days[0], now);
  return `${shortRange(days[0], days[days.length - 1], now)} · ${t("calendar.timeOff.daysCount", { count: days.length })}`;
}

/** En qué día enseñarlo: el próximo que toque o, si ya pasó, el primero. */
export function blockDay(block: Pick<TimeBlock, "startDate" | "endDate" | "repeat">, now: Date): Date {
  const first = parseISO(block.startDate);
  const from = max([first, startOfDay(now)]);
  // Dos meses alcanzan hasta para el que se repite un 31.
  return eachDayOfInterval({ start: from, end: addDays(from, 62) }).find((day) => blockAppliesOn(block, day)) ?? first;
}

/** Cuándo está el bloqueo, con sus horas. Uno que se repite dice cada cuánto y no cuántos días abarca: el almuerzo de cada día no son «730 días». */
export function blockText(block: Pick<TimeBlock, "startDate" | "endDate" | "startTime" | "endTime" | "repeat">, now: Date): string {
  const when = block.repeat === "none" ? daysText(block.startDate, block.endDate, now) : t(BLOCK_REPEAT_KEYS[block.repeat]);
  return `${when} · ${block.startTime}–${block.endTime}`;
}
