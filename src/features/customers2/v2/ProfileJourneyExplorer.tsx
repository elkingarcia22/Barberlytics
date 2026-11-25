import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DateRangePicker } from "@/components/date";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { InfoCard } from "@/features/team/teamShared";
import { EMPTY_HISTORY_FILTERS, barberStatsOf, filterHistory, groupByMonth, historyOf, localDay, type HistoryEntry, type HistoryFilters, type HistoryStatus } from "../historyModel";
import type { JourneyEvent, VisitGap } from "../journey";
import type { BookDetail } from "../types";
import { JourneyBarbers } from "./JourneyBarbers";
import { GapChart } from "./JourneyGapChart";
import { JourneyVisitDetail } from "./JourneyVisitDetail";
import { EVENT_STYLE, GAP_STYLE, STATUS_STYLE, useJourneyEventText } from "./journeyEventStyle";

const STATUSES: readonly HistoryStatus[] = ["completed", "cancelled", "noShow", "booked"];
const ALL = "__all";
/** Estado, barbero y fechas en tres columnas iguales y el interruptor al final, todo en una línea. */
const SELECT_WIDTH = "w-full";
const RANGE_DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const dayToDate = (day: string) => new Date(`${day}T00:00:00`);
const PAGE = 20;
/** Esperar a que la fila se pinte (y se despliegue) antes de llevarla a la vista. */
const SCROLL_DELAY_MS = 150;
const MONTH_TITLE: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
const MONTH_SHORT: Intl.DateTimeFormatOptions = { month: "short" };

const LEAF_TONE: Readonly<Record<HistoryStatus, string>> = {
  completed: "bg-primary/15 text-primary",
  booked: "bg-status-info/15 text-status-info",
  cancelled: "bg-muted text-text-muted",
  noShow: "bg-status-negative/10 text-status-negative",
};

interface ProfileJourneyExplorerProps {
  detail: BookDetail;
  events: readonly JourneyEvent[];
  gaps: readonly VisitGap[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/**
 * El Recorrido como explorador: a la izquierda, su historial completo —cada visita con su lugar en el recorrido— con
 * buscador y filtros en su misma tarjeta (estado, barbero, fechas, solo las que trajeron un hito); a la derecha, cada cuánto vuelve (cada
 * barra despliega esa visita) y con quién se corta (cada barbero se despliega con su detalle y filtra el historial).
 * Todo detalle se despliega en su sitio, como acordeón: nada se abre encima. Lo que ya dicen
 * el Resumen y Visitas (sus números, sus etapas, cuánto deja cada mes) no se repite aquí.
 */
export function ProfileJourneyExplorer({ detail, events, gaps, nameOf, showMoney, formatMoney }: ProfileJourneyExplorerProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [filters, setFilters] = React.useState<HistoryFilters>(EMPTY_HISTORY_FILTERS);
  const [shown, setShown] = React.useState(PAGE);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const historyRef = React.useRef<HTMLDivElement>(null);
  const entries = React.useMemo(() => historyOf(detail.visits, events), [detail.visits, events]);
  const stats = React.useMemo(() => barberStatsOf(detail.visits), [detail.visits]);
  const filtered = React.useMemo(() => filterHistory(entries, filters, nameOf), [entries, filters, nameOf]);
  const groups = groupByMonth(filtered.slice(0, shown));

  const update = (patch: Partial<HistoryFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setShown(PAGE);
  };
  const scrollTo = (element: () => HTMLElement | null) => window.setTimeout(() => element()?.scrollIntoView({ behavior: "smooth", block: "start" }), SCROLL_DELAY_MS);
  const filterByBarber = (barberId: string | null) => {
    update({ barberId });
    setOpenId(null);
    scrollTo(() => historyRef.current);
  };
  // Una barra de «Cada cuánto vuelve» despliega su visita; si los filtros la esconden, se quitan.
  const openGap = (at: string) => {
    const entry = entries.find((item) => item.visit.start === at);
    if (!entry) return;
    const index = filtered.indexOf(entry);
    if (index < 0) {
      setFilters(EMPTY_HISTORY_FILTERS);
      setShown(Math.max(PAGE, entries.indexOf(entry) + 1));
    } else if (index >= shown) setShown(index + 1);
    setOpenId(entry.visit.id);
    scrollTo(() => document.getElementById(`journey-visit-${entry.visit.id}`));
  };

  const barberOptions = [{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...stats.map((stat) => ({ value: stat.barberId, label: nameOf(stat.barberId) ?? stat.barberId }))];
  const activeFilters: ActiveFilter[] = [
    ...filters.statuses.map((status) => ({ id: `status-${status}`, label: t("book.v2.explorer.statusLabel"), value: t(STATUS_STYLE[status].key), onRemove: () => update({ statuses: filters.statuses.filter((item) => item !== status) }) })),
    ...(filters.barberId ? [{ id: "barber", label: t("book.v2.explorer.barber"), value: nameOf(filters.barberId) ?? "—", onRemove: () => update({ barberId: null }) }] : []),
    ...(filters.from || filters.to
      ? [{ id: "dates", label: t("book.v2.explorer.dates"), value: [filters.from ? formatDate(dayToDate(filters.from), RANGE_DAY) : "…", filters.to ? formatDate(dayToDate(filters.to), RANGE_DAY) : "…"].join(" – "), onRemove: () => update({ from: null, to: null }) }]
      : []),
    ...(filters.milestonesOnly ? [{ id: "milestones", label: t("book.v2.explorer.milestonesOnly"), onRemove: () => update({ milestonesOnly: false }) }] : []),
  ];

  return (
    <div className="grid gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" data-testid="profile-journey-explorer">
      <div ref={historyRef} className="min-w-0 scroll-mt-24">
        <InfoCard title={t("book.v2.explorer.historyTitle")} description={t("book.v2.explorer.historyCount", { count: filtered.length, total: formatNumber(entries.length) })}>
          {/* Los filtros viven sobre lo que filtran: en la misma tarjeta del historial. */}
          <div className="mb-5 border-b border-border/60 pb-5">
          <FilterBar
            variant="inset"
            searchValue={filters.query}
            onSearchChange={(query) => update({ query })}
            searchPlaceholder={t("book.v2.explorer.search")}
            filters={
              <>
                <div className="grid w-full items-center gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
                <MultiSelect
                  className={cn(SELECT_WIDTH, "py-1.5")}
                  ariaLabel={t("book.v2.explorer.statusLabel")}
                  placeholder={t("book.v2.explorer.statusLabel")}
                  options={STATUSES.map((status) => ({ value: status, label: t(STATUS_STYLE[status].key) }))}
                  value={[...filters.statuses]}
                  onValueChange={(statuses) => update({ statuses: statuses as HistoryStatus[] })}
                  data-testid="journey-filter-status"
                />
                <SingleSelect className={SELECT_WIDTH} options={barberOptions} value={filters.barberId ?? ALL} onValueChange={(value) => update({ barberId: value === ALL ? null : value })} placeholder={t("book.v2.explorer.barber")} searchPlaceholder={t("book.v2.explorer.searchBarber")} />
                <DateRangePicker
                  className={SELECT_WIDTH}
                  value={filters.from || filters.to ? { from: filters.from ? dayToDate(filters.from) : undefined, to: filters.to ? dayToDate(filters.to) : undefined } : null}
                  onChange={(range) => update({ from: range?.from ? localDay(range.from) : null, to: range?.to ? localDay(range.to) : null })}
                  placeholder={t("book.v2.explorer.dates")}
                />
                <div className="flex items-center gap-2 whitespace-nowrap sm:pl-2">
                  <Switch id="journey-milestones" checked={filters.milestonesOnly} onCheckedChange={(milestonesOnly) => update({ milestonesOnly })} />
                  <Label htmlFor="journey-milestones" className="text-sm font-normal">
                    {t("book.v2.explorer.milestonesOnly")}
                  </Label>
                </div>
                </div>
              </>
            }
            activeFilters={activeFilters}
            onClearFilters={() => update(EMPTY_HISTORY_FILTERS)}
          />
          </div>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-text-secondary">{entries.length === 0 ? t("book.v2.journey.empty") : t("book.v2.explorer.noMatch")}</p>
              {entries.length > 0 && (
                <Button type="button" variant="outline" size="sm" onClick={() => update(EMPTY_HISTORY_FILTERS)}>
                  {t("book.v2.explorer.clear")}
                </Button>
              )}
            </div>
          ) : (
            <Accordion type="single" collapsible value={openId ?? ""} onValueChange={(value) => setOpenId(value || null)} className="gap-5" data-testid="journey-history">
              {groups.map((group) => (
                <section key={group.month} aria-labelledby={`month-${group.month}`}>
                  <h4 id={`month-${group.month}`} className="mb-2 flex items-baseline justify-between text-xs font-medium text-text-muted">
                    <span className="first-letter:uppercase">{formatDate(new Date(`${group.month}-15T12:00:00`), MONTH_TITLE)}</span>
                    <span>{t("book.v2.explorer.visitsCount", { count: group.entries.length })}</span>
                  </h4>
                  <div className="flex flex-col gap-2">
                    {group.entries.map((entry) => (
                      <HistoryRow key={entry.visit.id} entry={entry} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onBarber={filterByBarber} />
                    ))}
                  </div>
                </section>
              ))}
              {filtered.length > shown && (
                <Button type="button" variant="outline" className="self-center" onClick={() => setShown((current) => current + PAGE)}>
                  {t("book.v2.explorer.more", { count: Math.min(PAGE, filtered.length - shown) })}
                </Button>
              )}
            </Accordion>
          )}
        </InfoCard>
      </div>

      <div className="flex min-w-0 flex-col gap-stack">
        <GapChart gaps={gaps} rhythm={detail.item.state.rhythmDays} onSelect={openGap} />
        <JourneyBarbers stats={stats} barbers={detail.barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} activeId={filters.barberId} onFilter={filterByBarber} />
      </div>

    </div>
  );
}

/** Una visita del historial: la fecha como hoja, el servicio, con quién y cómo, lo cobrado y los hitos que trajo; al tocarla se despliega su detalle. */
function HistoryRow({ entry, barbers, nameOf, showMoney, formatMoney, onBarber }: { entry: HistoryEntry; barbers: BookDetail["barbers"]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; onBarber: (barberId: string) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const eventText = useJourneyEventText(nameOf);
  const { visit } = entry;
  const start = new Date(visit.start);
  const status = STATUS_STYLE[visit.status];
  const preference = visit.preference === "requested" ? (visit.barberId === visit.requestedBarberId ? t("book.peek.requested") : t("book.v2.explorer.coveredFor", { name: nameOf(visit.requestedBarberId) ?? "—" })) : visit.walkIn ? t("book.peek.walkIn") : null;
  return (
    <AccordionItem
      value={visit.id}
      id={`journey-visit-${visit.id}`}
      data-testid={`journey-visit-${visit.id}`}
      className="scroll-mt-24 rounded-xl border border-border/60 bg-surface px-4 transition-colors not-last:border-b hover:border-border data-open:border-primary/40 data-open:bg-surface-subtle/40"
    >
      <AccordionTrigger className="items-center gap-3 py-3 font-body hover:no-underline">
        <span aria-hidden className={cn("flex w-11 shrink-0 flex-col items-center rounded-lg py-1", LEAF_TONE[visit.status])}>
          <span className="text-xs font-semibold uppercase leading-none">{formatDate(start, MONTH_SHORT).replace(".", "")}</span>
          <span className="text-base font-semibold tabular-nums leading-tight">{start.getDate()}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-primary">
            <span className={cn("truncate", visit.status === "cancelled" && "line-through decoration-text-muted")}>{visit.service}</span>
            {visit.status !== "completed" && <Badge variant={status.variant}>{t(status.key)}</Badge>}
            {entry.milestones.map((event, index) => (
              <span key={`${event.kind}-${index}`} title={eventText(event).title} className="text-primary [&>svg]:size-3.5">
                {EVENT_STYLE[event.kind].icon}
                <span className="sr-only">{eventText(event).title}</span>
              </span>
            ))}
          </span>
          <span className="truncate text-xs font-normal text-text-secondary">{[nameOf(visit.barberId) ?? "—", preference].filter(Boolean).join(" · ")}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {showMoney && visit.status === "completed" && <span className="text-sm font-medium tabular-nums text-text-primary">{formatMoney(visit.total)}</span>}
          {entry.gapTone !== "unknown" && entry.gapTone !== "onTime" && <Badge variant={GAP_STYLE[entry.gapTone].variant}>{t(GAP_STYLE[entry.gapTone].key)}</Badge>}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <JourneyVisitDetail entry={entry} barbers={barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onBarber={onBarber} />
      </AccordionContent>
    </AccordionItem>
  );
}
