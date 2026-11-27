import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { goldCss } from "@/components/charts";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { EARN_AFTER, LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { InfoCard } from "@/features/team/teamShared";
import { lastBarberVisits, requestStreakOf, type Forecast } from "../journey";
import { CONDITION_HINT_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "../bookShared";
import type { BookBarber, BookRow, BookStage, BookVisit } from "../types";
import { ForecastYearCard, RhythmForecast } from "./RhythmForecast";

/**
 * «Su momento»: dónde está hoy el cliente en las tres cosas que mide el motor, cada una con la forma que le va:
 * - cuántas veces vino: un anillo de avance hacia la etapa siguiente y las cuatro etapas como barra;
 * - cómo va con su ritmo: un medidor de días, de su última visita a «perdido», con hoy marcado encima;
 * - de quién es cliente: su barbero (o la racha que lleva para ganárselo) y sus últimas visitas con quién lo atendió.
 */

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const STRIP_VISITS = 5;
/** Aire a la derecha de «perdido» en el medidor, para que un «hoy» muy pasado no quede pegado al borde. */
const GAUGE_TAIL = 1.15;

const STEPS: readonly { stage: BookStage; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

/** Si las columnas van como tarjetas sueltas (Resumen 2) o como columnas de una sola tarjeta (Resumen). */
const TiledContext = React.createContext(false);

/** La cabecera común: la pregunta y su insignia. Lo de abajo es de cada columna. */
function MomentColumn({ id, title, badge, children, className }: { id: string; title: string; badge: React.ReactNode; children: React.ReactNode; className?: string }) {
  const tiled = React.useContext(TiledContext);
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-4",
        tiled ? "rounded-2xl border border-border/60 bg-surface p-card shadow-card" : "lg:px-6 lg:first:pl-0 lg:last:pr-0",
        className
      )}
      aria-labelledby={id}
    >
      <div className="flex flex-col gap-2">
        {tiled ? (
          // Como tarjeta, el título lleva el acento de las tarjetas de cifras.
          <h3 id={id} className="flex items-center gap-inline text-sm font-semibold text-text-primary">
            <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
            {title}
          </h3>
        ) : (
          <h3 id={id} className="font-body text-xs font-medium text-text-muted">
            {title}
          </h3>
        )}
        <div className="flex min-h-6 flex-wrap items-center gap-2">{badge}</div>
      </div>
      {children}
    </section>
  );
}

export function ProfileMoment({ row, visits, barbers, nameOf, now, lastBarber = null }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; now: Date; /** Con quién fue su última visita, para decirlo junto a la fecha. */ lastBarber?: string | null }) {
  const t = useAppT();
  return (
    <InfoCard title={t("book.v2.moment.title")} description={t("book.v2.moment.hint")}>
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border/60" data-testid="profile-v2-moment">
        <StageColumn row={row} />
        <RhythmColumn row={row} now={now} lastBarber={lastBarber} />
        <RelationshipColumn row={row} visits={visits} barbers={barbers} nameOf={nameOf} />
      </div>
    </InfoCard>
  );
}

/**
 * «Su momento y lo que viene» para Resumen 2: arriba, a lo ancho, su ritmo y lo que viene en una sola gráfica a escala
 * (`RhythmForecast`); debajo, en una fila, su etapa con su anillo, de quién es cliente con sus fotos y un año a su ritmo.
 * En tarjeta cada columna va compacta: sin las frases largas que sí caben en el Resumen.
 */
export function MomentTiles({ row, visits, barbers, nameOf, now, forecast, avgTicket, showMoney, formatMoney }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; now: Date; forecast: Forecast; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string }) {
  return (
    <TiledContext.Provider value={true}>
      <div className="grid grid-cols-1 gap-stack md:grid-cols-2 lg:grid-cols-3" data-testid="profile-v2-moment">
        <RhythmForecast className="md:col-span-2 lg:col-span-3" row={row} forecast={forecast} now={now} nameOf={nameOf} />
        <StageColumn row={row} />
        <RelationshipColumn row={row} visits={visits} barbers={barbers} nameOf={nameOf} />
        <ForecastYearCard className="md:col-span-2 lg:col-span-1" forecast={forecast} avgTicket={avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
      </div>
    </TiledContext.Provider>
  );
}

/** Cuántas veces vino: un anillo con lo que lleva hacia la etapa siguiente y las cuatro etapas como barra por tramos. */
function StageColumn({ row, className }: { row: BookRow; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const visits = row.state.completedVisits;
  const currentIndex = STEPS.findIndex((step) => step.stage === row.state.stage);
  const current = STEPS[currentIndex];
  const following = STEPS[currentIndex + 1];
  const span = following && current ? following.from - current.from : 1;
  const progress = following && current ? visits - current.from : span;
  const tiled = React.useContext(TiledContext);
  return (
    <MomentColumn
      className={className}
      id="moment-stage"
      title={t("book.facts.stage")}
      badge={
        <>
          {row.state.stage !== "none" && <StageBadge stage={row.state.stage} />}
          <span className="text-sm text-text-secondary">{t("book.v2.moment.paidVisits", { count: visits })}</span>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <ProgressRing size="lg" value={Math.max(0, progress)} max={span} aria-label={t("book.v2.moment.stageRing", { visits: formatNumber(visits) })}>
          <span className="text-lg font-semibold tabular-nums text-text-primary">{formatNumber(visits)}</span>
        </ProgressRing>
        <p className="min-w-0 text-sm text-text-secondary">
          {following ? t("book.v2.moment.stageLeft", { left: formatNumber(following.from - visits), stage: t(STAGE_KEYS[following.stage]) }) : t("book.v2.moment.stageTop")}
        </p>
      </div>
      {/* Las cuatro etapas como barra por tramos: llenas hasta la suya; debajo, desde cuántas visitas se llega. */}
      <ol className={cn("grid grid-cols-4 gap-1.5", tiled && "mt-auto")} aria-label={t("book.v2.moment.stagePath")}>
        {STEPS.map((step, index) => (
          <li key={step.stage} className="flex min-w-0 flex-col gap-1.5" aria-current={index === currentIndex ? "step" : undefined} title={t("book.v2.moment.stageStop", { stage: t(STAGE_KEYS[step.stage]), visits: formatNumber(step.from) })}>
            <span aria-hidden className={cn("h-1.5 rounded-full", index <= currentIndex ? "bg-primary" : "bg-border-strong")} />
            <span className={cn("truncate text-xs", index === currentIndex ? "font-semibold text-text-primary" : "text-text-muted")}>{t(STAGE_KEYS[step.stage])}</span>
            {!tiled && <span className="text-xs tabular-nums text-text-muted">{t("book.v2.moment.fromVisits", { count: step.from })}</span>}
          </li>
        ))}
      </ol>
    </MomentColumn>
  );
}

interface Zone {
  key: string;
  label: string;
  /** Día (desde la última visita) en que empieza el tramo. */
  from: number;
  color: string;
}

/**
 * Cómo va con su ritmo, como medidor: los días desde su última visita en tramos —a tiempo, le toca, tarde, perdido—
 * en la escala dorada y el rojo, con «hoy» marcado encima. Sin ritmo aún, los tramos son los de los días de aprendizaje.
 */
function RhythmColumn({ row, now, lastBarber, className }: { row: BookRow; now: Date; lastBarber: string | null; className?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { state } = row;
  const rhythm = state.rhythmDays;
  const rhythmText = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  const tiled = React.useContext(TiledContext);

  if (!state.lastVisitAt || !state.condition) {
    return (
      <MomentColumn className={className} id="moment-rhythm" title={t("book.facts.condition")} badge={<span className="text-sm text-text-secondary">{rhythmText}</span>}>
        <p className="text-sm text-text-secondary">{t("book.v2.moment.noVisits")}</p>
      </MomentColumn>
    );
  }

  const last = new Date(state.lastVisitAt).getTime();
  const days = Math.max(0, Math.round((now.getTime() - last) / DAY_MS));
  const zones: Zone[] =
    rhythm === null
      ? [
          { key: "ok", label: t("book.v2.moment.zoneOnTime"), from: 0, color: goldCss(1) },
          { key: "late", label: t("book.v2.moment.stopLate"), from: LEARNING_LATE_DAYS, color: goldCss(2) },
          { key: "lost", label: t("book.v2.moment.stopLost"), from: LEARNING_LOST_DAYS, color: "var(--color-negative)" },
        ]
      : [
          { key: "ok", label: t("book.v2.moment.zoneOnTime"), from: 0, color: goldCss(1) },
          { key: "due", label: t("book.v2.moment.stopDue"), from: rhythm, color: goldCss(0) },
          { key: "late", label: t("book.v2.moment.stopLate"), from: Math.round(rhythm * LATE_AT), color: goldCss(2) },
          { key: "lost", label: t("book.v2.moment.stopLost"), from: Math.round(rhythm * LOST_AT), color: "var(--color-negative)" },
        ];
  const lostAt = zones[zones.length - 1].from;
  const end = Math.max(lostAt * GAUGE_TAIL, days * 1.05);
  const pct = (day: number) => `${Math.min(100, (day / end) * 100)}%`;
  const next = zones.find((zone) => zone.from > days);
  const dateOf = (day: number) => formatDate(new Date(last + day * DAY_MS), SHORT_DATE);

  return (
    <MomentColumn
      className={className}
      id="moment-rhythm"
      title={t("book.facts.condition")}
      badge={
        <>
          <ConditionBadge kind={state.condition.kind} />
          <span className="text-sm text-text-secondary">{rhythmText}</span>
        </>
      }
    >
      <p className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold tracking-tight tabular-nums text-text-primary">{t("book.v2.moment.daysValue", { count: days })}</span>
        <span className="text-sm text-text-muted">{t("book.v2.moment.sinceLast")}</span>
      </p>
      {tiled && <p className="-mt-2 text-xs text-text-muted">{t(CONDITION_HINT_KEYS[state.condition.kind])}</p>}
      {/* El medidor: los tramos en su largo real y el día de hoy marcado encima. */}
      <div className={cn("flex flex-col gap-1.5", tiled && "mt-auto")} role="img" aria-label={t("book.v2.moment.meterLabel", { days: formatNumber(days), rhythm: rhythmText })} data-testid="profile-v2-meter">
        <div className="relative pt-5">
          <span className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-text-primary" style={{ left: pct(days) }}>
            {t("book.v2.moment.today")}
          </span>
          <div className="flex h-2 overflow-hidden rounded-full">
            {zones.map((zone, index) => (
              <span key={zone.key} className="h-full" style={{ width: `calc(${pct((zones[index + 1]?.from ?? end) )} - ${pct(zone.from)})`, backgroundColor: zone.color }} />
            ))}
          </div>
          <span aria-hidden className="absolute bottom-[-3px] size-3.5 -translate-x-1/2 rounded-full border-2 border-surface bg-text-primary shadow-sm" style={{ left: pct(days) }} />
        </div>
        {/* Los tramos como leyenda: con su color, su nombre y desde cuándo (en la barra no caben sin encimarse). */}
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-muted">
          {zones.slice(1).map((zone) => (
            <li key={zone.key} className="flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: zone.color }} />
              <span>{zone.label}</span>
              <span className="tabular-nums text-text-secondary">{dateOf(zone.from)}</span>
            </li>
          ))}
        </ul>
      </div>
      {!tiled && <p className="text-sm text-text-secondary">{t(CONDITION_HINT_KEYS[state.condition.kind])}</p>}
      <p className={cn("text-xs text-text-muted", tiled && "hidden")}>
        {[lastBarber ? t("book.v2.moment.lastVisitWith", { date: formatDate(new Date(last), DATE), barber: lastBarber }) : t("book.v2.moment.lastVisit", { date: formatDate(new Date(last), DATE) }), next ? t("book.v2.moment.nextStop", { stop: next.label, date: dateOf(next.from) }) : null].filter(Boolean).join(" · ")}
      </p>
    </MomentColumn>
  );
}

/**
 * De quién es cliente: si un barbero se lo ganó, su foto y desde cuándo; si no, la racha que lleva pidiendo al mismo
 * (en puntos hasta las que hacen falta). Debajo, sus últimas visitas como fotos encimadas: con anillo si lo pidió.
 */
function RelationshipColumn({ row, visits, barbers, nameOf, className }: { className?: string; row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { relationship } = row.state;
  const barber = nameOf(relationship.barberId);
  const strip = lastBarberVisits(visits, STRIP_VISITS);
  const streak = requestStreakOf(visits);
  const streakName = nameOf(streak.barberId);
  const avatarOf = (id: string | null) => barbers.find((item) => item.id === id)?.avatarUrl ?? null;
  const hasMarks = row.state.wonBackAt !== null || row.state.nextAppointment?.newToBarber === true || row.restrictions.length > 0;
  const earned = relationship.kind === "barber" && barber;
  const focusId = earned ? relationship.barberId : streak.barberId;
  const focusName = earned ? barber : streakName;
  const tiled = React.useContext(TiledContext);

  return (
    <MomentColumn className={className} id="moment-relationship" title={t("book.facts.relationship")} badge={<RelationshipBadge row={row} nameOf={nameOf} />}>
      {strip.length === 0 ? (
        <p className="text-sm text-text-secondary">{t("book.v2.moment.barberNone")}</p>
      ) : (
        <>
          <div className="flex items-center gap-3">
            {focusName ? (
              <span className={cn("rounded-full", earned && "ring-2 ring-primary ring-offset-2 ring-offset-surface")}>
                <CustomerAvatar name={focusName} avatarUrl={avatarOf(focusId)} size="lg" />
              </span>
            ) : (
              <span aria-hidden className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-border text-xs text-text-muted">?</span>
            )}
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-text-primary">{focusName ?? t("book.v2.moment.anyBarber")}</p>
              {earned ? (
                <p className="text-xs text-text-muted">{relationship.since ? t("book.v2.moment.since", { date: formatDate(new Date(relationship.since), DATE) }) : t("book.facts.relationshipBarber", { name: barber })}</p>
              ) : (
                // La racha hacia ganárselo: un punto por cada vez seguida que lo pidió, hasta las que hacen falta.
                <div className="mt-1 flex items-center gap-2" aria-label={t("book.v2.moment.streakAria", { count: formatNumber(streak.count), needed: formatNumber(EARN_AFTER) })}>
                  <span className="flex gap-1">
                    {Array.from({ length: EARN_AFTER }, (_, index) => (
                      <span key={index} aria-hidden className={cn("h-1.5 w-5 rounded-full", index < streak.count ? "bg-primary" : "bg-border-strong")} />
                    ))}
                  </span>
                  <span className="text-xs tabular-nums text-text-muted">{t("book.v2.moment.streakValue", { count: formatNumber(streak.count), needed: formatNumber(EARN_AFTER) })}</span>
                </div>
              )}
            </div>
          </div>
          <p className={cn("text-sm text-text-secondary", tiled && "hidden")}>
            {earned
              ? t("book.v2.moment.earnedHint")
              : streak.count > 0 && streakName
                ? t("book.v2.moment.barberStreak", { name: streakName, count: formatNumber(streak.count), needed: formatNumber(EARN_AFTER) })
                : t("book.v2.moment.barberFree", { needed: formatNumber(EARN_AFTER) })}
          </p>
          {/* Sus últimas visitas, de la más vieja a la más nueva, como fotos encimadas. */}
          {tiled && <p className="mt-auto text-xs text-text-muted">{t("book.v2.moment.barberStripShort")}</p>}
          <div className="flex items-center gap-3" data-testid="profile-v2-barber-strip">
            <ol className="flex -space-x-2" aria-label={t("book.v2.moment.barberStrip")}>
              {strip.map((visit) => {
                const name = nameOf(visit.barberId) ?? t("book.v2.journey.someone");
                const label = t(visit.requested ? "book.v2.moment.barberVisitRequested" : "book.v2.moment.barberVisitFree", { date: formatDate(new Date(visit.start), DATE), name });
                return (
                  <li key={visit.start} title={label} aria-label={label} className={cn("rounded-full ring-2 ring-surface", visit.requested ? "z-10 outline outline-2 outline-offset-1 outline-primary" : "opacity-60 grayscale")}>
                    <CustomerAvatar name={name} avatarUrl={avatarOf(visit.barberId)} size={tiled ? "default" : "sm"} />
                  </li>
                );
              })}
            </ol>
            <span className={cn("text-xs text-text-muted", tiled && "sr-only")}>{t("book.v2.moment.barberLegend")}</span>
          </div>
        </>
      )}
      {hasMarks && (
        <div className="flex flex-wrap gap-1 border-t border-border/60 pt-3">
          <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
          <RestrictionBadges restrictions={row.restrictions} />
        </div>
      )}
    </MomentColumn>
  );
}
