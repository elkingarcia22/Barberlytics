import { CalendarDays, ChevronLeft, ChevronRight, Clock, CreditCard, Flag, Route, Scissors, UserRound, Waypoints } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { InfoRow } from "@/features/team/teamShared";
import { rhythmLabel } from "../bookModel";
import type { HistoryEntry } from "../historyModel";
import type { BookBarber } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { EVENT_STYLE, GAP_STYLE, STATUS_STYLE, useJourneyEventText } from "./journeyEventStyle";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
const HOUR: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

const TONE_CHIP: Readonly<Record<string, string>> = {
  default: "border-border bg-surface text-text-muted",
  primary: "border-primary/30 bg-primary/10 text-primary",
  positive: "border-success/30 bg-success/10 text-success",
  negative: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
};

interface JourneyVisitDrawerProps {
  entry: HistoryEntry | null;
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  onClose: () => void;
  /** Ir a la visita anterior o siguiente de la lista filtrada; sin él, no hay flechas. */
  onStep?: (direction: -1 | 1) => void;
  canStep: { previous: boolean; next: boolean };
  /** Ver solo las visitas con ese barbero en el historial. */
  onBarber: (barberId: string) => void;
}

/**
 * El detalle de una visita del historial: la cita (cuándo, con quién y cómo lo eligió, cómo llegó y cómo pagó) y su
 * lugar en el recorrido (qué visita fue, cuánto tardó en volver contra su ritmo de entonces y los hitos que trajo).
 */
export function JourneyVisitDrawer({ entry, barbers, nameOf, showMoney, formatMoney, onClose, onStep, canStep, onBarber }: JourneyVisitDrawerProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const eventText = useJourneyEventText(nameOf);
  if (!entry) return null;
  const { visit } = entry;
  const start = new Date(visit.start);
  const status = STATUS_STYLE[visit.status];
  const barber = nameOf(visit.barberId) ?? "—";
  const avatar = barbers.find((item) => item.id === visit.barberId)?.avatarUrl ?? null;
  const how =
    visit.preference === "unknown"
      ? t("book.peek.unknown")
      : visit.preference === "requested"
        ? visit.barberId === visit.requestedBarberId
          ? t("book.peek.requested")
          : t("book.v2.explorer.coveredFor", { name: nameOf(visit.requestedBarberId) ?? "—" })
        : visit.walkIn
          ? t("book.peek.walkIn")
          : t("book.peek.noPreference");
  const rhythm = entry.rhythmThen === null ? null : rhythmLabel(entry.rhythmThen);

  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      size="md"
      title={visit.service}
      description={formatDate(start, WHEN)}
      actions={
        onStep && (
          <div className="flex w-full items-center justify-between gap-2">
            <Button type="button" variant="outline" size="sm" disabled={!canStep.previous} onClick={() => onStep(-1)} data-testid="visit-step-newer">
              <ChevronLeft /> {t("book.v2.explorer.newer")}
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={!canStep.next} onClick={() => onStep(1)} data-testid="visit-step-older">
              {t("book.v2.explorer.older")} <ChevronRight />
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col gap-4" data-testid="journey-visit-detail">
        <DrawerSection icon={CalendarDays} tone="brand" title={t("book.v2.explorer.visitTitle")} hint={t("book.v2.explorer.visitHint")} badge={t(status.key)}>
          <InfoRow icon={<Clock />} label={t("book.v2.explorer.when")}>
            <span className="first-letter:uppercase">{formatDate(start, HOUR)}</span>
            {entry.leadDays > 0 ? ` · ${t("book.v2.explorer.leadDays", { count: entry.leadDays })}` : visit.walkIn ? ` · ${t("book.peek.walkIn")}` : ` · ${t("book.v2.explorer.sameDay")}`}
          </InfoRow>
          <InfoRow icon={<UserRound />} label={t("book.v2.explorer.barber")}>
            <span className="mt-1 flex flex-wrap items-center gap-2">
              <CustomerAvatar name={barber} avatarUrl={avatar} size="sm" />
              <span className="font-medium text-text-primary">{barber}</span>
              <span>· {how}</span>
              {visit.barberId && (
                <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => onBarber(visit.barberId!)}>
                  {t("book.v2.explorer.allWith")}
                </Button>
              )}
            </span>
          </InfoRow>
          <InfoRow icon={<Waypoints />} label={t("book.v2.explorer.channel")}>
            {t(SOURCE_KEYS[visit.source])}
          </InfoRow>
          {visit.status === "completed" && (
            <InfoRow icon={<CreditCard />} label={t("book.v2.explorer.payment")}>
              {[visit.method ? t(METHOD_KEYS[visit.method]) : t("book.peek.unknown"), showMoney ? formatMoney(visit.total) : null].filter(Boolean).join(" · ")}
            </InfoRow>
          )}
        </DrawerSection>

        <DrawerSection icon={Route} tone="neutral" title={t("book.v2.explorer.inJourney")} hint={t("book.v2.explorer.inJourneyHint")}>
          {entry.number === null ? (
            <p className="text-sm text-text-secondary">{t("book.v2.explorer.notCounted")}</p>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-surface-subtle p-3">
                  <p className="text-xs text-text-muted">{t("book.v2.explorer.number")}</p>
                  <p className="text-lg font-semibold tabular-nums text-text-primary">{formatNumber(entry.number)}</p>
                </div>
                <div className="rounded-lg bg-surface-subtle p-3">
                  <p className="text-xs text-text-muted">{t("book.v2.explorer.cameBackIn")}</p>
                  <p className="text-lg font-semibold tabular-nums text-text-primary">{entry.gapDays === null ? "—" : t("book.v2.journey.daysValue", { count: formatNumber(entry.gapDays) })}</p>
                </div>
              </div>
              {entry.gapTone !== "unknown" && rhythm && (
                <p className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
                  <Badge variant={GAP_STYLE[entry.gapTone].variant}>{t(GAP_STYLE[entry.gapTone].key)}</Badge>
                  {t("book.v2.explorer.rhythmThen", { rhythm: t(rhythm.key, { count: rhythm.count }).toLocaleLowerCase() })}
                </p>
              )}
              {entry.milestones.length > 0 && (
                <ul className="flex flex-col gap-2" aria-label={t("book.v2.explorer.milestones")}>
                  {entry.milestones.map((event, index) => {
                    const style = EVENT_STYLE[event.kind];
                    const text = eventText(event);
                    return (
                      <li key={`${event.kind}-${index}`} className="flex items-start gap-3 rounded-lg border border-border/60 p-3">
                        <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border [&>svg]:size-4", TONE_CHIP[style.tone])}>
                          {style.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-text-primary">{text.title}</p>
                          {text.description && <p className="text-xs text-text-muted">{text.description}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {entry.milestones.length === 0 && (
                <p className="flex items-center gap-2 text-xs text-text-muted">
                  <Flag className="size-3.5" aria-hidden /> {t("book.v2.explorer.noMilestones")}
                </p>
              )}
            </div>
          )}
        </DrawerSection>
        <p className="flex items-center gap-1.5 text-xs text-text-muted">
          <Scissors className="size-3.5" aria-hidden /> {t("book.v2.explorer.formulaHint")}
        </p>
      </div>
    </DrawerShell>
  );
}
