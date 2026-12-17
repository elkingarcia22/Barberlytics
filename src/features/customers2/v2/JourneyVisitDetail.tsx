import type * as React from "react";
import { useBroughtByText } from "./broughtBy";
import { Scissors } from "@/icons/glyphs/Scissors";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { PanelField, PanelQuestion } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { rhythmLabel } from "../bookModel";
import type { HistoryEntry } from "../historyModel";
import type { BookBarber } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { EVENT_STYLE, GAP_STYLE, useJourneyEventText } from "./journeyEventStyle";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };
const HOUR: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

const TONE_CHIP: Readonly<Record<string, string>> = {
  default: "border-border bg-surface text-text-muted",
  primary: "border-primary/30 bg-primary/10 text-primary",
  positive: "border-success/30 bg-success/10 text-success",
  negative: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
};

interface JourneyVisitDetailProps {
  entry: HistoryEntry;
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  /** Ver solo las visitas con ese barbero en el historial. */
  onBarber: (barberId: string) => void;
}

/**
 * El detalle de una visita, en el cajón que abre su fila del historial: la cita (cuándo, con quién y cómo lo eligió, cómo
 * llegó y cómo pagó) y su lugar en el recorrido (qué visita fue, cuánto tardó en volver contra su ritmo de entonces y
 * los hitos que trajo).
 */
export function JourneyVisitDetail({ entry, barbers, nameOf, showMoney, formatMoney, onBarber }: JourneyVisitDetailProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const eventText = useJourneyEventText(nameOf);
  const broughtText = useBroughtByText();
  const { visit } = entry;
  const brought = entry.broughtBy ? broughtText(entry.broughtBy) : null;
  const start = new Date(visit.start);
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
  const lead = entry.leadDays > 0 ? t("book.v2.explorer.leadValue", { count: entry.leadDays }) : visit.walkIn ? t("book.peek.walkIn") : t("book.v2.explorer.sameDayShort");
  const counted = entry.number !== null;

  return (
    <div className="flex flex-col gap-4" data-testid="journey-visit-detail">
      {/* Arriba, las cifras de la visita en su recorrido, de a dos para que respiren. */}
      <div className={cn("grid gap-2", "grid-cols-2")}>
        {counted && (
          <>
            <Metric label={t("book.v2.explorer.number")}>{formatNumber(entry.number ?? 0)}</Metric>
            <Metric label={t("book.v2.explorer.cameBackIn")} badge={entry.gapTone !== "unknown" ? <Badge variant={GAP_STYLE[entry.gapTone].variant}>{t(GAP_STYLE[entry.gapTone].key)}</Badge> : undefined}>
              {entry.gapDays === null ? "—" : t("book.v2.journey.daysValue", { count: formatNumber(entry.gapDays) })}
            </Metric>
            <Metric label={t("book.v2.explorer.rhythmLabel")}>{rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.v2.explorer.rhythmUnknown")}</Metric>
          </>
        )}
        <Metric label={t("book.v2.explorer.leadLabel")}>{lead}</Metric>
        {!counted && <p className="self-center text-sm text-text-secondary">{t("book.v2.explorer.notCounted")}</p>}
      </div>

      {/* Debajo, la cita en campos del panel (como en Crear cita): cuándo, con quién, cómo llegó y cómo pagó. */}
      <PanelQuestion
        title={t("book.v2.explorer.visitTitle")}
        aside={
          visit.barberId && (
            <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => onBarber(visit.barberId!)}>
              {t("book.v2.explorer.allWith")}
            </Button>
          )
        }
      >
        {/* Una sola columna: el cajón es angosto y así la fecha y lo demás se leen enteros. */}
        <div className="grid gap-2">
          <PanelField eyebrow={t("book.v2.explorer.when")} value={`${formatDate(start, WHEN)}, ${formatDate(start, HOUR)}`} icon="calendar" />
          <PanelField eyebrow={t("book.v2.explorer.barber")} value={barber} detail={how} leading={<CustomerAvatar name={barber} avatarUrl={avatar} />} />
          <PanelField eyebrow={t("book.v2.explorer.channel")} value={t(SOURCE_KEYS[visit.source])} icon="globe" />
          {brought && <PanelField eyebrow={t("book.brought.eyebrow")} value={brought.long} detail={brought.detail ?? undefined} icon="sparkles" data-testid="journey-visit-brought-detail" />}
          {visit.status === "completed" && (
            <PanelField eyebrow={t("book.v2.explorer.payment")} value={visit.method ? t(METHOD_KEYS[visit.method]) : t("book.peek.unknown")} detail={showMoney ? formatMoney(visit.total) : undefined} icon="ticket" />
          )}
        </div>
      </PanelQuestion>

      {entry.milestones.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2" aria-label={t("book.v2.explorer.milestones")}>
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

      <p className="flex items-center gap-1.5 text-xs text-text-muted">
        <Scissors className="size-3.5" aria-hidden /> {t("book.v2.explorer.formulaHint")}
      </p>
    </div>
  );
}

/** Una cifra de la visita: etiqueta pequeña, el valor y, si hace falta, una insignia que lo califica. */
function Metric({ label, badge, children }: { label: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-subtle p-3">
      <p className="text-xs text-text-muted">{label}</p>
      {/* La insignia al lado del valor: las cuatro cajas quedan del mismo alto. */}
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-base font-semibold tabular-nums text-text-primary first-letter:uppercase">{children}</p>
        {badge}
      </div>
    </div>
  );
}
