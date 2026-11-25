import { Check } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, SLIPPING_AT, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { EARN_AFTER } from "@/features/customers/engine/rules";
import { InfoCard } from "@/features/team/teamShared";
import { lastBarberVisits, requestStreakOf } from "../journey";
import { CONDITION_HINT_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StateMarks } from "../bookShared";
import type { BookBarber, BookRow, BookStage, BookVisit } from "../types";

/**
 * «Su momento»: dónde está hoy el cliente en las tres cosas que mide el motor, cada una dibujada para leerse de un
 * vistazo. Cuántas veces vino es un camino de cuatro paradas; cómo va contra su ritmo, una regla con sus zonas y la
 * marca de hoy; de quién es, la tira de sus últimas visitas con su barbero y si lo pidió por nombre. Sustituye a los recuadros sueltos de la ficha actual.
 */

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const COLUMN = "flex min-w-0 flex-col gap-3 lg:px-5 lg:first:pl-0 lg:last:pr-0";
const HEADING = "text-xs font-medium text-text-muted";

const STEPS: readonly { stage: BookStage; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

export function ProfileMoment({ row, visits, barbers, nameOf, now, lastBarber = null }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; now: Date; /** Con quién fue su última visita, para decirlo junto a la fecha. */ lastBarber?: string | null }) {
  const t = useAppT();
  return (
    <InfoCard title={t("book.v2.moment.title")} description={t("book.v2.moment.hint")}>
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border/60" data-testid="profile-v2-moment">
        <StagePath row={row} />
        <RhythmMeter row={row} now={now} lastBarber={lastBarber} />
        <RelationshipBlock row={row} visits={visits} barbers={barbers} nameOf={nameOf} />
      </div>
    </InfoCard>
  );
}

/** Cuántas veces vino, como camino: Nuevo → Retenido → Recurrente → VIP, con lo que le falta para la siguiente. */
function StagePath({ row }: { row: BookRow }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const visits = row.state.completedVisits;
  const currentIndex = STEPS.findIndex((step) => step.stage === row.state.stage);
  const following = STEPS[currentIndex + 1];
  return (
    <section className={COLUMN} aria-labelledby="moment-stage">
      <h3 id="moment-stage" className={HEADING}>
        {t("book.facts.stage")}
      </h3>
      <ol className="flex items-start" aria-label={t("book.v2.moment.stagePath")}>
        {STEPS.map((step, index) => {
          const reached = index <= currentIndex;
          const current = index === currentIndex;
          return (
            <li key={step.stage} className="relative flex flex-1 flex-col items-center gap-1.5 text-center" aria-current={current ? "step" : undefined}>
              {index > 0 && <span aria-hidden className={cn("absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2", reached ? "bg-primary" : "bg-border")} />}
              <span
                className={cn(
                  "relative flex size-6 items-center justify-center rounded-full border-2 text-xs font-semibold tabular-nums",
                  reached ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-text-muted",
                  current && "ring-4 ring-primary/20"
                )}
              >
                {reached && !current ? <Check className="size-3.5" strokeWidth={3} /> : step.from}
              </span>
              <span className={cn("text-xs", current ? "font-semibold text-text-primary" : "text-text-muted")}>{t(STAGE_KEYS[step.stage])}</span>
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-text-secondary">
        {following
          ? t("book.v2.moment.stageLeft", { visits: formatNumber(visits), left: formatNumber(following.from - visits), stage: t(STAGE_KEYS[following.stage]) })
          : t("book.v2.moment.stageTop", { visits: formatNumber(visits) })}
      </p>
    </section>
  );
}

interface Zone {
  /** Hasta qué múltiplo de su ritmo (o hasta qué día, sin ritmo) llega la zona. */
  to: number;
  key: AppMessageKey;
  className: string;
}

/** Las zonas de la regla: con ritmo, en veces su ritmo; sin él, en días mientras se aprende. Lo de después es «perdido». */
const RHYTHM_ZONES: readonly Zone[] = [
  { to: 1, key: "book.condition.onRhythm", className: "bg-success/70" },
  { to: LATE_AT, key: "book.condition.due", className: "bg-info/70" },
  { to: SLIPPING_AT, key: "book.condition.late", className: "bg-warning/50" },
  { to: LOST_AT, key: "book.condition.slipping", className: "bg-warning" },
];
const LEARNING_ZONES: readonly Zone[] = [
  { to: LEARNING_LATE_DAYS, key: "book.condition.learning", className: "bg-success/70" },
  { to: LEARNING_LOST_DAYS, key: "book.condition.late", className: "bg-warning/50" },
];
/** Un tramo de «perdido» al final, para que la marca de hoy no quede pegada al borde. */
const LOST_TAIL = 0.25;

/** Cómo va contra su ritmo: una regla desde su última visita hasta «perdido», con sus zonas y la marca de hoy. */
function RhythmMeter({ row, now, lastBarber }: { row: BookRow; now: Date; lastBarber: string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { state } = row;
  const rhythm = state.rhythmDays;
  const label = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  if (!state.lastVisitAt || !state.condition) {
    return (
      <section className={COLUMN} aria-labelledby="moment-rhythm">
        <h3 id="moment-rhythm" className={HEADING}>
          {t("book.facts.condition")}
        </h3>
        <p className="text-sm text-text-secondary">{t("book.v2.moment.noVisits")}</p>
      </section>
    );
  }
  const days = Math.max(0, Math.round((now.getTime() - new Date(state.lastVisitAt).getTime()) / DAY_MS));
  const zones = rhythm === null ? LEARNING_ZONES : RHYTHM_ZONES;
  const end = zones[zones.length - 1].to * (1 + LOST_TAIL);
  const position = Math.min(days / (rhythm ?? 1), end);
  const percent = (value: number) => `${(value / end) * 100}%`;
  return (
    <section className={COLUMN} aria-labelledby="moment-rhythm">
      <h3 id="moment-rhythm" className={HEADING}>
        {t("book.facts.condition")}
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        <ConditionBadge kind={state.condition.kind} />
        <span className="text-sm text-text-secondary">{label}</span>
      </div>
      <div className="pt-5" role="img" aria-label={t("book.v2.moment.meterLabel", { days: formatNumber(days), rhythm: label })} data-testid="profile-v2-meter">
        <div className="relative">
          <div className="flex h-2 overflow-hidden rounded-full bg-destructive/60">
            {zones.map((zone, index) => (
              <span key={zone.key} className={zone.className} style={{ width: percent(zone.to - (index === 0 ? 0 : zones[index - 1].to)) }} />
            ))}
          </div>
          <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-text-primary" style={{ left: percent(position) }}>
            {t("book.v2.moment.today")}
          </span>
          <span aria-hidden className="absolute -top-1 h-4 w-0.5 -translate-x-1/2 rounded-full bg-text-primary" style={{ left: percent(position) }} />
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-text-muted">
          <span>{lastBarber ? t("book.v2.moment.lastVisitWith", { date: formatDate(new Date(state.lastVisitAt), DATE), barber: lastBarber }) : t("book.v2.moment.lastVisit", { date: formatDate(new Date(state.lastVisitAt), DATE) })}</span>
          <span>{t("book.condition.lost")}</span>
        </div>
      </div>
      <p className="text-sm text-text-secondary">
        {t("book.v2.moment.daysSince", { days: formatNumber(days) })} {t(CONDITION_HINT_KEYS[state.condition.kind])}
      </p>
    </section>
  );
}

const STRIP_VISITS = 5;

/**
 * De quién es cliente, dibujado como lo decide el motor: sus últimas visitas en fila, cada una con el barbero que lo
 * atendió (con anillo si lo pidió por nombre), y cuánto le falta para que un barbero se lo gane. Debajo, lo que además
 * hay que saber (recuperado, restricciones).
 */
function RelationshipBlock({ row, visits, barbers, nameOf }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { relationship } = row.state;
  const barber = nameOf(relationship.barberId);
  const strip = lastBarberVisits(visits, STRIP_VISITS);
  const streak = requestStreakOf(visits);
  const streakName = nameOf(streak.barberId);
  const avatarOf = (id: string | null) => barbers.find((item) => item.id === id)?.avatarUrl ?? null;
  const hasMarks = row.state.wonBackAt !== null || row.state.nextAppointment?.newToBarber === true || row.restrictions.length > 0;
  const summary =
    relationship.kind === "barber" && barber
      ? `${t("book.facts.relationshipBarber", { name: barber })}${relationship.since ? ` ${t("book.v2.moment.since", { date: formatDate(new Date(relationship.since), DATE) })}` : ""}`
      : strip.length === 0
        ? t("book.v2.moment.barberNone")
        : streak.count > 0 && streakName
          ? t("book.v2.moment.barberStreak", { name: streakName, count: formatNumber(streak.count), needed: formatNumber(EARN_AFTER) })
          : t("book.v2.moment.barberFree", { needed: formatNumber(EARN_AFTER) });
  return (
    <section className={COLUMN} aria-labelledby="moment-relationship">
      <h3 id="moment-relationship" className={HEADING}>
        {t("book.facts.relationship")}
      </h3>
      <div>
        <RelationshipBadge row={row} nameOf={nameOf} />
      </div>
      {strip.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <ol className="flex items-start" aria-label={t("book.v2.moment.barberStrip")} data-testid="profile-v2-barber-strip">
            {strip.map((visit, index) => {
              const name = nameOf(visit.barberId) ?? t("book.v2.journey.someone");
              const label = t(visit.requested ? "book.v2.moment.barberVisitRequested" : "book.v2.moment.barberVisitFree", { date: formatDate(new Date(visit.start), DATE), name });
              return (
                <li key={visit.start} className="relative flex flex-1 flex-col items-center gap-1.5" title={label} aria-label={label} data-requested={visit.requested}>
                  {index > 0 && <span aria-hidden className="absolute top-4 right-1/2 h-px w-full bg-border" />}
                  <span className={cn("relative block rounded-full", visit.requested ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : "opacity-50 grayscale")}>
                    <CustomerAvatar name={name} avatarUrl={avatarOf(visit.barberId)} />
                  </span>
                  {/* Solo la primera y la última llevan fecha (las del medio, al pasar el cursor): en el celular no caben. */}
                  <span className={cn("whitespace-nowrap text-xs tabular-nums", index === strip.length - 1 ? "font-semibold text-text-primary" : "text-text-muted", index !== 0 && index !== strip.length - 1 && "invisible")}>{formatDate(new Date(visit.start), SHORT_DATE)}</span>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-text-muted">{t("book.v2.moment.barberLegend")}</p>
        </div>
      )}
      <p className="text-sm text-text-secondary">{summary}</p>
      {hasMarks && (
        <div className="flex flex-wrap gap-1 border-t border-border/60 pt-3">
          <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
          <RestrictionBadges restrictions={row.restrictions} />
        </div>
      )}
    </section>
  );
}
