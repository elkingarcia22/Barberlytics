import { Check } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, SLIPPING_AT, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { InfoCard } from "@/features/team/teamShared";
import { CONDITION_HINT_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StateMarks } from "../bookShared";
import type { BookRow, BookStage } from "../types";

/**
 * «Su momento»: dónde está hoy el cliente en las tres cosas que mide el motor, cada una dibujada para leerse de un
 * vistazo. Cuántas veces vino es un camino de cuatro paradas; cómo va contra su ritmo, una regla con sus zonas y la
 * marca de hoy; de quién es, una línea. Sustituye a los recuadros sueltos de la ficha actual.
 */

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const COLUMN = "flex min-w-0 flex-col gap-3 lg:px-5 lg:first:pl-0 lg:last:pr-0";
const HEADING = "text-xs font-medium text-text-muted";

const STEPS: readonly { stage: BookStage; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

export function ProfileMoment({ row, nameOf, now, lastBarber = null }: { row: BookRow; nameOf: (id: string | null) => string | null; now: Date; /** Con quién fue su última visita, para decirlo junto a la fecha. */ lastBarber?: string | null }) {
  const t = useAppT();
  return (
    <InfoCard title={t("book.v2.moment.title")} description={t("book.v2.moment.hint")}>
      <div className="grid gap-6 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border/60" data-testid="profile-v2-moment">
        <StagePath row={row} />
        <RhythmMeter row={row} now={now} lastBarber={lastBarber} />
        <RelationshipBlock row={row} nameOf={nameOf} />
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

/** De quién es cliente, desde cuándo, y lo que además hay que saber (recuperado, restricciones). */
function RelationshipBlock({ row, nameOf }: { row: BookRow; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { relationship } = row.state;
  const barber = nameOf(relationship.barberId);
  const hasMarks = row.state.wonBackAt !== null || row.state.nextAppointment?.newToBarber === true || row.restrictions.length > 0;
  return (
    <section className={COLUMN} aria-labelledby="moment-relationship">
      <h3 id="moment-relationship" className={HEADING}>
        {t("book.facts.relationship")}
      </h3>
      <div>
        <RelationshipBadge row={row} nameOf={nameOf} />
      </div>
      <p className="text-sm text-text-secondary">
        {relationship.kind === "barber" && barber ? t("book.facts.relationshipBarber", { name: barber }) : t("book.facts.relationshipShop")}
        {relationship.since && ` ${t("book.v2.moment.since", { date: formatDate(new Date(relationship.since), DATE) })}`}
      </p>
      {hasMarks && (
        <div className="flex flex-wrap gap-1 border-t border-border/60 pt-3">
          <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
          <RestrictionBadges restrictions={row.restrictions} />
        </div>
      )}
    </section>
  );
}
