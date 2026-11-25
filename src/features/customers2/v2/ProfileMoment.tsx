import type * as React from "react";
import { CalendarCheck, Check, Clock, Scissors, UserX } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { EARN_AFTER, LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, STAGE_REPEAT_AT, STAGE_RETAINED_AT, STAGE_VIP_AT } from "@/features/customers/engine/rules";
import { InfoCard } from "@/features/team/teamShared";
import { lastBarberVisits, requestStreakOf } from "../journey";
import { CONDITION_HINT_KEYS, STAGE_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "../bookShared";
import type { BookBarber, BookRow, BookStage, BookVisit } from "../types";

/**
 * «Su momento»: dónde está hoy el cliente en las tres cosas que mide el motor. Las tres columnas se arman igual
 * —pregunta, insignia, un recorrido de paradas, una frase y una nota— para leerse en paralelo:
 * - cuántas veces vino: las cuatro etapas, con la suya marcada;
 * - cómo va con su ritmo: de su última visita a «perdido», con hoy entre las paradas;
 * - de quién es cliente: sus últimas visitas, cada una con su barbero y si lo pidió por nombre.
 */

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const STRIP_VISITS = 5;

const STEPS: readonly { stage: BookStage; from: number }[] = [
  { stage: "new", from: 1 },
  { stage: "retained", from: STAGE_RETAINED_AT },
  { stage: "repeat", from: STAGE_REPEAT_AT },
  { stage: "vip", from: STAGE_VIP_AT },
];

type StopState = "done" | "current" | "pending";

interface Stop {
  key: string;
  /** Lo que va dentro del círculo (número, icono o avatar). */
  mark: React.ReactNode;
  label: string;
  /** El texto completo de la parada (al pasar el cursor y para lectores de pantalla). */
  title?: string;
  state: StopState;
  /** Clases del círculo cuando la parada ya pasó (su tono). Por defecto, el primario. */
  doneClassName?: string;
  /** El círculo es un avatar: sin relleno propio. */
  bare?: boolean;
  /** Etiqueta en negrita (la parada de ahora o la más reciente). */
  strong?: boolean;
  /** La etiqueta no se enseña (no cabe), pero la parada conserva su sitio. */
  hideLabel?: boolean;
}

/** El recorrido común a las tres columnas: círculos del mismo tamaño unidos por una línea, con su etiqueta debajo. */
function StopTrack({ stops, label, testId }: { stops: readonly Stop[]; label: string; testId?: string }) {
  const lastReached = stops.reduce((at, stop, index) => (stop.state === "pending" ? at : index), -1);
  return (
    <ol className="flex items-start" aria-label={label} data-testid={testId}>
      {stops.map((stop, index) => (
        <li key={stop.key} className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center" title={stop.title} aria-label={stop.title} aria-current={stop.state === "current" ? "step" : undefined}>
          {/* La línea va de borde a borde de los círculos: no pasa por debajo (los de tono suave son translúcidos). */}
          {index > 0 && <span aria-hidden className={cn("absolute top-4 right-[calc(50%+1.25rem)] left-[calc(-50%+1.25rem)] h-0.5 -translate-y-1/2 rounded-full", index <= lastReached ? "bg-primary" : "bg-border")} />}
          <span
            className={cn(
              "relative flex size-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums [&>svg]:size-3.5",
              stop.bare
                ? stop.state === "current" && "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                : stop.state === "pending"
                  ? "border-2 border-border bg-surface text-text-muted"
                  : (stop.doneClassName ?? "bg-primary text-primary-foreground"),
              !stop.bare && stop.state === "current" && "ring-4 ring-primary/25"
            )}
          >
            {stop.mark}
          </span>
          <span className={cn("max-w-full truncate whitespace-nowrap text-xs", stop.strong ? "font-semibold text-text-primary" : "text-text-muted", stop.hideLabel && "invisible")}>{stop.label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Una columna de «Su momento»: siempre en el mismo orden para que las tres se alineen. */
function MomentColumn({ id, title, badge, track, description, note, children }: { id: string; title: string; badge: React.ReactNode; track: React.ReactNode; description: string; note?: string; children?: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 lg:px-5 lg:first:pl-0 lg:last:pr-0" aria-labelledby={id}>
      <h3 id={id} className="text-xs font-medium text-text-muted">
        {title}
      </h3>
      <div className="flex min-h-6 flex-wrap items-center gap-2">{badge}</div>
      <div className="flex min-h-14 flex-col justify-center">{track}</div>
      <p className="text-sm text-text-secondary">{description}</p>
      {note && <p className="text-xs text-text-muted">{note}</p>}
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

/** Cuántas veces vino: Nuevo → Retenido → Recurrente → VIP, cada parada con desde cuántas visitas se llega. */
function StageColumn({ row }: { row: BookRow }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const visits = row.state.completedVisits;
  const currentIndex = STEPS.findIndex((step) => step.stage === row.state.stage);
  const following = STEPS[currentIndex + 1];
  const stops: Stop[] = STEPS.map((step, index) => ({
    key: step.stage,
    mark: index < currentIndex ? <Check strokeWidth={3} /> : formatNumber(step.from),
    label: t(STAGE_KEYS[step.stage]),
    title: t("book.v2.moment.stageStop", { stage: t(STAGE_KEYS[step.stage]), visits: formatNumber(step.from) }),
    state: index < currentIndex ? "done" : index === currentIndex ? "current" : "pending",
    strong: index === currentIndex,
  }));
  return (
    <MomentColumn
      id="moment-stage"
      title={t("book.facts.stage")}
      badge={
        <>
          {row.state.stage !== "none" && <StageBadge stage={row.state.stage} />}
          <span className="text-sm text-text-secondary">{t("book.v2.moment.paidVisits", { count: visits })}</span>
        </>
      }
      track={<StopTrack stops={stops} label={t("book.v2.moment.stagePath")} />}
      description={following ? t("book.v2.moment.stageLeft", { left: formatNumber(following.from - visits), stage: t(STAGE_KEYS[following.stage]) }) : t("book.v2.moment.stageTop")}
      note={t("book.v2.moment.stageLegend")}
    />
  );
}

interface RhythmStop {
  key: string;
  icon: React.ReactNode;
  label: AppMessageKey;
  at: number;
  doneClassName: string;
}

/**
 * Cómo va con su ritmo, como recorrido: su última visita, cuándo le toca volver, cuándo pasa a tarde y cuándo se da
 * por perdido, con «hoy» puesto entre las paradas. Sin ritmo aún, las paradas son las de los días de aprendizaje.
 */
function RhythmColumn({ row, now, lastBarber }: { row: BookRow; now: Date; lastBarber: string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { state } = row;
  const rhythm = state.rhythmDays;
  const rhythmText = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });

  if (!state.lastVisitAt || !state.condition) {
    return <MomentColumn id="moment-rhythm" title={t("book.facts.condition")} badge={<span className="text-sm text-text-secondary">{rhythmText}</span>} track={null} description={t("book.v2.moment.noVisits")} />;
  }

  const last = new Date(state.lastVisitAt).getTime();
  const at = (days: number) => last + days * DAY_MS;
  const milestones: RhythmStop[] =
    rhythm === null
      ? [
          { key: "late", icon: <Clock />, label: "book.v2.moment.stopLate", at: at(LEARNING_LATE_DAYS), doneClassName: "bg-warning/15 text-warning" },
          { key: "lost", icon: <UserX />, label: "book.v2.moment.stopLost", at: at(LEARNING_LOST_DAYS), doneClassName: "bg-destructive/15 text-destructive" },
        ]
      : [
          { key: "due", icon: <CalendarCheck />, label: "book.v2.moment.stopDue", at: at(rhythm), doneClassName: "bg-info/15 text-info" },
          { key: "late", icon: <Clock />, label: "book.v2.moment.stopLate", at: at(rhythm * LATE_AT), doneClassName: "bg-warning/15 text-warning" },
          { key: "lost", icon: <UserX />, label: "book.v2.moment.stopLost", at: at(rhythm * LOST_AT), doneClassName: "bg-destructive/15 text-destructive" },
        ];
  const today = now.getTime();
  const passed = milestones.filter((stop) => stop.at <= today);
  const ahead = milestones.filter((stop) => stop.at > today);
  const titleOf = (label: AppMessageKey, when: number) => `${t(label)} · ${formatDate(new Date(when), DATE)}`;
  const stops: Stop[] = [
    { key: "last", mark: <Scissors />, label: t("book.v2.moment.stopLast"), title: lastBarber ? t("book.v2.moment.lastVisitWith", { date: formatDate(new Date(last), DATE), barber: lastBarber }) : titleOf("book.v2.moment.stopLast", last), state: "done", doneClassName: "bg-success/15 text-success" },
    ...passed.map((stop): Stop => ({ key: stop.key, mark: stop.icon, label: t(stop.label), title: titleOf(stop.label, stop.at), state: "done", doneClassName: stop.doneClassName })),
    { key: "today", mark: <span className="size-2 rounded-full bg-primary" />, label: t("book.v2.moment.today"), title: titleOf("book.v2.moment.today", today), state: "current", doneClassName: "bg-surface", strong: true },
    ...ahead.map((stop): Stop => ({ key: stop.key, mark: stop.icon, label: t(stop.label), title: titleOf(stop.label, stop.at), state: "pending" })),
  ];
  const days = Math.max(0, Math.round((today - last) / DAY_MS));
  const next = ahead[0];
  return (
    <MomentColumn
      id="moment-rhythm"
      title={t("book.facts.condition")}
      badge={
        <>
          <ConditionBadge kind={state.condition.kind} />
          <span className="text-sm text-text-secondary">{rhythmText}</span>
        </>
      }
      track={<StopTrack stops={stops} label={t("book.v2.moment.meterLabel", { days: formatNumber(days), rhythm: rhythmText })} testId="profile-v2-meter" />}
      description={`${t("book.v2.moment.daysSince", { days: formatNumber(days) })} ${t(CONDITION_HINT_KEYS[state.condition.kind])}`}
      note={next ? t("book.v2.moment.nextStop", { stop: t(next.label), date: formatDate(new Date(next.at), SHORT_DATE) }) : undefined}
    />
  );
}

/**
 * De quién es cliente, dibujado como lo decide el motor: sus últimas visitas en fila, cada una con el barbero que lo
 * atendió (con anillo si lo pidió por nombre), y cuánto le falta para que un barbero se lo gane. Debajo, lo que además
 * hay que saber (recuperado, restricciones).
 */
function RelationshipColumn({ row, visits, barbers, nameOf }: { row: BookRow; visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { relationship } = row.state;
  const barber = nameOf(relationship.barberId);
  const strip = lastBarberVisits(visits, STRIP_VISITS);
  const streak = requestStreakOf(visits);
  const streakName = nameOf(streak.barberId);
  const avatarOf = (id: string | null) => barbers.find((item) => item.id === id)?.avatarUrl ?? null;
  const hasMarks = row.state.wonBackAt !== null || row.state.nextAppointment?.newToBarber === true || row.restrictions.length > 0;
  const description =
    relationship.kind === "barber" && barber
      ? `${t("book.facts.relationshipBarber", { name: barber })}${relationship.since ? ` ${t("book.v2.moment.since", { date: formatDate(new Date(relationship.since), DATE) })}` : ""}`
      : strip.length === 0
        ? t("book.v2.moment.barberNone")
        : streak.count > 0 && streakName
          ? t("book.v2.moment.barberStreak", { name: streakName, count: formatNumber(streak.count), needed: formatNumber(EARN_AFTER) })
          : t("book.v2.moment.barberFree", { needed: formatNumber(EARN_AFTER) });
  const stops: Stop[] = strip.map((visit, index) => {
    const name = nameOf(visit.barberId) ?? t("book.v2.journey.someone");
    const isLast = index === strip.length - 1;
    return {
      key: visit.start,
      mark: (
        <span className={cn("block rounded-full", visit.requested ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : "opacity-50 grayscale")}>
          <CustomerAvatar name={name} avatarUrl={avatarOf(visit.barberId)} />
        </span>
      ),
      label: formatDate(new Date(visit.start), SHORT_DATE),
      title: t(visit.requested ? "book.v2.moment.barberVisitRequested" : "book.v2.moment.barberVisitFree", { date: formatDate(new Date(visit.start), DATE), name }),
      state: "done",
      bare: true,
      strong: isLast,
      // Solo la primera y la última llevan fecha (las del medio, al pasar el cursor): en el celular no caben.
      hideLabel: index !== 0 && !isLast,
    };
  });
  return (
    <MomentColumn
      id="moment-relationship"
      title={t("book.facts.relationship")}
      badge={<RelationshipBadge row={row} nameOf={nameOf} />}
      track={stops.length > 0 ? <StopTrack stops={stops} label={t("book.v2.moment.barberStrip")} testId="profile-v2-barber-strip" /> : null}
      description={description}
      note={stops.length > 0 ? t("book.v2.moment.barberLegend") : undefined}
    >
      {hasMarks && (
        <div className="flex flex-wrap gap-1 border-t border-border/60 pt-3">
          <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
          <RestrictionBadges restrictions={row.restrictions} />
        </div>
      )}
    </MomentColumn>
  );
}
