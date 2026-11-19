import type * as React from "react";
import { CalendarClock, CalendarX, MapPin, Repeat, RotateCcw, Scissors, Sparkles, Trophy, TrendingDown, Unlink, UserX } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { BarList } from "@/components/charts";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { LOST_AT, SLIPPING_AT } from "@/features/customers/engine/rules";
import { InfoCard, Stat } from "@/features/team/teamShared";
import { CONDITION_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import type { JourneyEvent, VisitGap } from "../journey";
import type { BookDetail } from "../types";

/**
 * El recorrido del cliente por la barbería: los hitos por los que pasó —primera visita, cada etapa, cuándo se supo su
 * ritmo, qué barbero se lo ganó, cuándo se fue y volvió— de lo más reciente a lo más viejo, y al lado cada cuánto
 * vuelve en realidad y con quién se corta. Las citas sueltas no están: viven en «Visitas».
 */

type Tone = React.ComponentProps<typeof TimelineItem>["tone"];
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

const EVENT_STYLE: Readonly<Record<JourneyEvent["kind"], { icon: React.ReactNode; tone: Tone; title: AppMessageKey; hint?: AppMessageKey }>> = {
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

export function ProfileJourney({ detail, events, gaps, nameOf }: { detail: BookDetail; events: readonly JourneyEvent[]; gaps: readonly VisitGap[]; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { state } = detail.item;
  const barbers = barberCounts(detail, nameOf);
  const count = (kind: JourneyEvent["kind"]) => events.filter((event) => event.kind === kind).length;
  return (
    <div className="grid gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <InfoCard title={t("book.v2.journey.title")} description={t("book.v2.journey.hint")}>
        {events.length === 0 ? (
          <p className="text-sm text-text-secondary">{t("book.v2.journey.empty")}</p>
        ) : (
          <Timeline data-testid="profile-v2-journey">
            {[...events].reverse().map((event, index) => (
              <JourneyItem key={`${event.kind}-${event.at}-${index}`} event={event} nameOf={nameOf} />
            ))}
          </Timeline>
        )}
      </InfoCard>
      <div className="flex min-w-0 flex-col gap-stack">
        <InfoCard title={t("book.v2.journey.summary")}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t("book.v2.journey.since")}>{state.firstVisitAt ? formatDate(new Date(state.firstVisitAt), DATE) : "—"}</Stat>
            <Stat label={t("book.profile.completed")}>{formatNumber(state.completedVisits)}</Stat>
            <Stat label={t("book.v2.journey.slippedCount")}>{formatNumber(count("slipped"))}</Stat>
            <Stat label={t("book.v2.journey.lostCount")}>{formatNumber(count("lost"))}</Stat>
          </div>
        </InfoCard>
        <GapChart gaps={gaps} rhythm={state.rhythmDays} />
        <BarList
          title={t("book.v2.journey.barbers")}
          description={t("book.v2.journey.barbersHint")}
          items={barbers}
          formatValue={formatNumber}
          emptyLabel={t("book.v2.journey.empty")}
        />
      </div>
    </div>
  );
}

/** Un hito, con su icono, su tono y una línea que lo explica. */
function JourneyItem({ event, nameOf: name }: { event: JourneyEvent; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const style = EVENT_STYLE[event.kind];
  const rhythm = event.days === undefined ? null : rhythmLabel(event.days);
  const params = {
    stage: event.stage ? t(STAGE_KEYS[event.stage]) : "",
    barber: name(event.barberId ?? null) ?? t("book.v2.journey.someone"),
    days: formatNumber(event.days ?? 0),
    visit: formatNumber(event.visit ?? 0),
    rhythm: rhythm ? t(rhythm.key, { count: rhythm.count }).toLocaleLowerCase() : "",
    condition: event.condition ? t(CONDITION_KEYS[event.condition]) : "",
  };
  return (
    <TimelineItem
      icon={style.icon}
      tone={event.kind === "today" && (event.condition === "lost" || event.condition === "slipping") ? "warning" : style.tone}
      title={t(style.title, params)}
      time={formatDate(new Date(event.at), DATE)}
      description={style.hint ? t(style.hint, params) : undefined}
    />
  );
}

/** Cuántas visitas cobradas le hizo cada barbero, para ver con quién se corta y si es fiel o rota. */
function barberCounts(detail: BookDetail, nameOf: (id: string | null) => string | null) {
  const counts = new Map<string, number>();
  for (const visit of detail.visits) {
    if (visit.status !== "completed" || !visit.barberId) continue;
    counts.set(visit.barberId, (counts.get(visit.barberId) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, value]) => ({ id, label: nameOf(id) ?? id, value }));
}

/** El tono de cada intervalo contra su ritmo de hoy: a tiempo, largo (el doble) o una ausencia (el triple). */
function gapTone(days: number, rhythm: number | null): string {
  if (rhythm === null) return "bg-primary/70";
  if (days >= rhythm * LOST_AT) return "bg-destructive/70";
  if (days >= rhythm * SLIPPING_AT) return "bg-warning";
  return "bg-primary/70";
}

/** Cuántos días tardó en volver cada vez, en barras, con una línea en su ritmo: se ve si es constante o si se va y vuelve. */
function GapChart({ gaps, rhythm }: { gaps: readonly VisitGap[]; rhythm: number | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const recent = gaps.slice(-12);
  const label = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  if (recent.length === 0) {
    return (
      <InfoCard title={t("book.v2.journey.gaps")} description={t("book.v2.journey.gapsNone")}>
        <p className="text-sm text-text-secondary">{t("book.v2.journey.gapsEmpty")}</p>
      </InfoCard>
    );
  }
  const max = Math.max(...recent.map((gap) => gap.days), rhythm ?? 0) * 1.1;
  return (
    <InfoCard title={t("book.v2.journey.gaps")} description={t("book.v2.journey.gapsHint", { rhythm: label.toLocaleLowerCase() })}>
      <figure className="flex flex-col gap-2" data-testid="profile-v2-gaps">
        <div className="relative h-32">
          {rhythm !== null && (
            <div className="absolute inset-x-0 border-t border-dashed border-text-muted" style={{ bottom: `${(rhythm / max) * 100}%` }}>
              <span className="absolute -top-4 right-0 text-xs text-text-muted">{label}</span>
            </div>
          )}
          <ol className="flex h-full items-end gap-1">
            {recent.map((gap) => (
              <li key={gap.at} className="flex h-full flex-1 flex-col justify-end" title={`${formatDate(new Date(gap.at), SHORT)} · ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`}>
                <span className={cn("block w-full rounded-t-sm", gapTone(gap.days, rhythm))} style={{ height: `${Math.max(4, (gap.days / max) * 100)}%` }} />
                <span className="sr-only">{`${formatDate(new Date(gap.at), SHORT)}: ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`}</span>
              </li>
            ))}
          </ol>
        </div>
        <figcaption className="flex justify-between text-xs text-text-muted">
          <span>{formatDate(new Date(recent[0].at), SHORT)}</span>
          <span>{formatDate(new Date(recent[recent.length - 1].at), SHORT)}</span>
        </figcaption>
      </figure>
    </InfoCard>
  );
}
