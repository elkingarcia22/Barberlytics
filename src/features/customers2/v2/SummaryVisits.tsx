import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { BookBarber, BookVisit } from "../types";
import { FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";

const DAY_MS = 86_400_000;
const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "long" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

/**
 * Su próxima cita y su última visita del Resumen, lado a lado y con forma de agenda: la fecha en una hoja de calendario
 * (teñida la que viene, apagada la que pasó), cuánto falta o cuánto hace, a qué hora, qué se hizo o se hará y con quién,
 * con su foto.
 */
export function SummaryVisits({ visits, barbers, nameOf, now }: { visits: readonly BookVisit[]; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; now: Date }) {
  const t = useAppT();
  const upcoming = React.useMemo(() => visits.filter((visit) => visit.status === "booked" && new Date(visit.start) > now).sort((a, b) => a.start.localeCompare(b.start))[0], [visits, now]);
  const last = React.useMemo(() => visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now).sort((a, b) => b.start.localeCompare(a.start))[0], [visits, now]);
  const avatarOf = (id: string | null) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;

  return (
    <div className="grid grid-cols-1 gap-stack md:grid-cols-2" data-testid="profile-summary-visits">
      <VisitSheet kind="next" title={t("book.v2.summary.nextVisit")} empty={t("book.v2.summary.noNext")} visit={upcoming} now={now} nameOf={nameOf} avatarOf={avatarOf} />
      <VisitSheet kind="last" title={t("book.v2.summary.lastVisit")} empty={t("book.v2.summary.noLast")} visit={last} now={now} nameOf={nameOf} avatarOf={avatarOf} />
    </div>
  );
}

function VisitSheet({ kind, title, empty, visit, now, nameOf, avatarOf }: { kind: "next" | "last"; title: string; empty: string; visit: BookVisit | undefined; now: Date; nameOf: (id: string | null) => string | null; avatarOf: (id: string | null) => string | null }) {
  const act = useProfileActions();
  const t = useAppT();
  const { formatDate } = useLocale();
  const next = kind === "next";
  const date = visit ? new Date(visit.start) : null;
  const barber = visit ? nameOf(visit.barberId) : null;
  const days = date ? Math.round(Math.abs(startOfDay(date) - startOfDay(now)) / DAY_MS) : 0;
  const relative = !date ? null : days === 0 ? t("book.peek.today") : next ? t("book.v2.summary.visitIn", { count: days }) : t("book.peek.ago", { count: days });

  const action =
    date && visit ? (
      <FieldAction label={t("book.act.seeDetail")} onClick={() => act.openVisits({ openId: visit.id })} testId={`profile-summary-${kind}-detail`} />
    ) : next ? (
      <FieldAction kind="add" label={t("book.act.book")} onClick={act.book} testId="profile-summary-next-book" />
    ) : null;

  return (
    // Como las demás tarjetas: arriba el título y, a la derecha, su acción; debajo la hoja, el día y con quién.
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/60 bg-surface p-card shadow-card" aria-label={title} data-testid={`profile-summary-${kind}`}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
          <span className="font-medium uppercase tracking-wide">{title}</span>
          {relative && <span className={cn("rounded-full px-2 py-0.5 font-medium", next ? "bg-primary/10 text-primary" : "bg-surface-subtle text-text-secondary")}>{relative}</span>}
        </p>
        {action}
      </div>

      <div className="flex min-w-0 items-center gap-4">
        {/* La hoja de calendario: el mes arriba, el día en grande. La que viene lleva el color de marca; la que pasó, apagada. */}
        <div
          aria-hidden
          className={cn(
            "flex w-16 shrink-0 flex-col items-center rounded-xl border py-2",
            !date ? "border-dashed border-border text-text-muted" : next ? "border-primary/40 bg-primary/10 text-primary" : "border-border/60 bg-surface-subtle text-text-secondary"
          )}
        >
          <span className="text-xs font-semibold uppercase tracking-wide">{date ? formatDate(date, MONTH).replace(".", "") : "—"}</span>
          <span className="text-2xl font-semibold leading-tight tabular-nums">{date ? date.getDate() : "·"}</span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {date && visit ? (
            <>
              <p className="truncate text-base font-semibold text-text-primary">{capitalize(`${formatDate(date, WEEKDAY)} · ${formatDate(date, TIME)}`)}</p>
              <p className="truncate text-sm text-text-secondary">{visit.service}</p>
            </>
          ) : (
            <p className="text-sm text-text-muted">{empty}</p>
          )}
        </div>

        {/* Con quién: su foto y su nombre a la derecha. */}
        {barber && visit && (
          <div className="flex shrink-0 flex-col items-center gap-1">
            <CustomerAvatar name={barber} avatarUrl={avatarOf(visit.barberId)} />
            <span className="max-w-20 truncate text-xs text-text-muted">{barber.split(" ")[0]}</span>
          </div>
        )}
      </div>
    </section>
  );
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
