import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { EARN_AFTER, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { lastBarberVisits, requestStreakOf, type Forecast } from "../journey";
import { STAGE_KEYS } from "../bookModel";
import { RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "../bookShared";
import type { BookBarber, BookRow, BookStage, BookVisit } from "../types";
import { RhythmForecast } from "./RhythmForecast";
import { FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";

/**
 * «Su momento»: dónde está hoy el cliente en las tres cosas que mide el motor, cada una en su tarjeta y con su forma:
 * - cómo va con su ritmo y lo que viene: una gráfica a escala (`RhythmForecast`);
 * - cuántas veces vino: un anillo de avance hacia la etapa siguiente y las cuatro etapas como barra;
 * - de quién es cliente: su barbero (o la racha que lleva para ganárselo) y sus últimas visitas con quién lo atendió.
 */

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const STRIP_VISITS = 5;

const STEPS: readonly { stage: BookStage; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

/** La cabecera común: la pregunta y su insignia. Lo de abajo es de cada columna. */
function MomentColumn({ id, title, badge, action, children, className }: { id: string; title: string; badge: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card", className)} aria-labelledby={id}>
      <div className="flex flex-col gap-2">
        {/* El título lleva el acento de las tarjetas de cifras. */}
        <div className="flex items-center justify-between gap-2">
          <h3 id={id} className="flex items-center gap-inline text-sm font-semibold text-text-primary">
            <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
            {title}
          </h3>
          {action}
        </div>
        <div className="flex min-h-6 flex-wrap items-center gap-2">{badge}</div>
      </div>
      {children}
    </section>
  );
}

/**
 * «Su momento y lo que viene» del Resumen: arriba, a lo ancho, su ritmo y lo que viene en una sola gráfica a escala
 * (`RhythmForecast`, con un año a su ritmo); debajo, lado a lado, su etapa con su anillo y de quién es cliente con sus fotos.
 */
export function MomentTiles({ row, visits, barbers, nameOf, now, forecast, avgTicket, showMoney, formatMoney }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; now: Date; forecast: Forecast; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-stack md:grid-cols-2" data-testid="profile-v2-moment">
        <RhythmForecast className="md:col-span-2" row={row} forecast={forecast} now={now} nameOf={nameOf} avgTicket={avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
        <StageColumn row={row} />
        <RelationshipColumn row={row} visits={visits} barbers={barbers} nameOf={nameOf} />
      </div>
    </>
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
  const act = useProfileActions();
  return (
    <MomentColumn
      className={className}
      id="moment-stage"
      title={t("book.facts.stage")}
      action={visits > 0 ? <FieldAction label={t("book.act.seeVisits")} onClick={() => act.openVisits({ subTab: "citas", statuses: ["completed"] })} testId="profile-moment-stage-visits" /> : undefined}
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
      <ol className="mt-auto grid grid-cols-4 gap-1.5" aria-label={t("book.v2.moment.stagePath")}>
        {STEPS.map((step, index) => (
          <li key={step.stage} className="flex min-w-0 flex-col gap-1.5" aria-current={index === currentIndex ? "step" : undefined} title={t("book.v2.moment.stageStop", { stage: t(STAGE_KEYS[step.stage]), visits: formatNumber(step.from) })}>
            <span aria-hidden className={cn("h-1.5 rounded-full", index <= currentIndex ? "bg-primary" : "bg-border-strong")} />
            <span className={cn("truncate text-xs", index === currentIndex ? "font-semibold text-text-primary" : "text-text-muted")}>{t(STAGE_KEYS[step.stage])}</span>
          </li>
        ))}
      </ol>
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
  const act = useProfileActions();

  return (
    <MomentColumn
      className={className}
      id="moment-relationship"
      title={t("book.facts.relationship")}
      badge={<RelationshipBadge row={row} nameOf={nameOf} />}
      action={strip.length > 0 ? <FieldAction label={t("book.act.byBarber")} onClick={() => act.openVisits({ subTab: "barberos" })} testId="profile-moment-barbers" /> : undefined}
    >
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
          {/* Sus últimas visitas, de la más vieja a la más nueva, como fotos encimadas. */}
          <p className="mt-auto text-xs text-text-muted">{t("book.v2.moment.barberStripShort")}</p>
          <div className="flex items-center gap-3" data-testid="profile-v2-barber-strip">
            <ol className="flex -space-x-2" aria-label={t("book.v2.moment.barberStrip")}>
              {strip.map((visit) => {
                const name = nameOf(visit.barberId) ?? t("book.v2.journey.someone");
                const label = t(visit.requested ? "book.v2.moment.barberVisitRequested" : "book.v2.moment.barberVisitFree", { date: formatDate(new Date(visit.start), DATE), name });
                return (
                  <li key={visit.start} title={label} aria-label={label} className={cn("rounded-full ring-2 ring-surface", visit.requested ? "z-10 outline outline-2 outline-offset-1 outline-primary" : "opacity-60 grayscale")}>
                    <CustomerAvatar name={name} avatarUrl={avatarOf(visit.barberId)} size="default" />
                  </li>
                );
              })}
            </ol>
            <span className="sr-only">{t("book.v2.moment.barberLegend")}</span>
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
