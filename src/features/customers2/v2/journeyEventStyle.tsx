import type * as React from "react";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { CalendarX } from "@/icons/glyphs/CalendarX";
import { MapPin } from "@/icons/glyphs/MapPin";
import { Repeat } from "@/icons/glyphs/Repeat";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Trophy } from "@/icons/glyphs/Trophy";
import { TrendingDown } from "@/icons/glyphs/TrendingDown";
import { Unlink } from "@/icons/glyphs/Unlink";
import { UserX } from "@/icons/glyphs/UserX";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import type { TimelineItem } from "@/components/data-display/Timeline";
import { CONDITION_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import type { GapTone } from "../historyModel";
import type { JourneyEvent } from "../journey";
import type { BookVisit } from "../types";

/** Cada hito del recorrido con su icono, su tono y sus textos: lo comparten la línea de tiempo y el Explorador. */
export type JourneyTone = NonNullable<React.ComponentProps<typeof TimelineItem>["tone"]>;

export const EVENT_STYLE: Readonly<Record<JourneyEvent["kind"], { icon: React.ReactNode; tone: JourneyTone; title: AppMessageKey; hint?: AppMessageKey }>> = {
  firstVisit: { icon: <Sparkles />, tone: "primary", title: "book.v2.journey.firstVisit", hint: "book.v2.journey.firstVisitHint" },
  stage: { icon: <Trophy />, tone: "positive", title: "book.v2.journey.stage", hint: "book.v2.journey.visitNumber" },
  rhythm: { icon: <Repeat />, tone: "default", title: "book.v2.journey.rhythm", hint: "book.v2.journey.rhythmHint" },
  earned: { icon: <Scissors />, tone: "primary", title: "book.v2.journey.earned", hint: "book.v2.journey.earnedHint" },
  released: { icon: <Unlink />, tone: "warning", title: "book.v2.journey.released", hint: "book.v2.journey.releasedHint" },
  slipped: { icon: <TrendingDown />, tone: "warning", title: "book.v2.journey.slipped", hint: "book.v2.journey.tookDays" },
  lost: { icon: <UserX />, tone: "negative", title: "book.v2.journey.lost", hint: "book.v2.journey.lostHint" },
  cameBack: { icon: <RotateCcw />, tone: "positive", title: "book.v2.journey.cameBack", hint: "book.v2.journey.tookDays" },
  cancelled: { icon: <CalendarX />, tone: "default", title: "book.v2.journey.cancelled" },
  noShow: { icon: <UserX />, tone: "negative", title: "book.v2.journey.noShow" },
  today: { icon: <MapPin />, tone: "primary", title: "book.v2.journey.today", hint: "book.v2.journey.todayHint" },
  booked: { icon: <CalendarClock />, tone: "primary", title: "book.v2.journey.booked", hint: "book.v2.journey.withBarber" },
};

/** El título y la línea que explica un hito, ya con el barbero, la etapa, los días y el ritmo puestos. */
export function useJourneyEventText(nameOf: (id: string | null) => string | null): (event: JourneyEvent) => { title: string; description?: string } {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (event) => {
    const style = EVENT_STYLE[event.kind];
    const rhythm = event.days === undefined ? null : rhythmLabel(event.days);
    const params = {
      stage: event.stage ? t(STAGE_KEYS[event.stage]) : "",
      barber: nameOf(event.barberId ?? null) ?? t("book.v2.journey.someone"),
      days: formatNumber(event.days ?? 0),
      visit: formatNumber(event.visit ?? 0),
      rhythm: rhythm ? t(rhythm.key, { count: rhythm.count }).toLocaleLowerCase() : "",
      condition: event.condition ? t(CONDITION_KEYS[event.condition]) : "",
    };
    return { title: t(style.title, params), description: style.hint ? t(style.hint, params) : undefined };
  };
}

/** El estado de una visita como insignia. */
export const STATUS_STYLE: Readonly<Record<BookVisit["status"], { key: AppMessageKey; variant: "positive" | "info" | "neutral" | "negative" }>> = {
  completed: { key: "book.visit.completed", variant: "positive" },
  booked: { key: "book.visit.booked", variant: "info" },
  cancelled: { key: "book.visit.cancelled", variant: "neutral" },
  noShow: { key: "book.visit.noShow", variant: "negative" },
};

/** Cómo volvió contra su ritmo de entonces. */
export const GAP_STYLE: Readonly<Record<Exclude<GapTone, "unknown">, { key: AppMessageKey; variant: "positive" | "warning" | "negative" }>> = {
  onTime: { key: "book.v2.explorer.gapOnTime", variant: "positive" },
  long: { key: "book.v2.explorer.gapLong", variant: "warning" },
  absence: { key: "book.v2.explorer.gapAbsence", variant: "negative" },
};

