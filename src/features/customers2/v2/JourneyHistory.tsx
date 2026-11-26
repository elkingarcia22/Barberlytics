import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { MultiSelect } from "@/components/forms";
import { ChevronRight } from "lucide-react";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { EMPTY_HISTORY_FILTERS, HISTORY_PAGE as PAGE, filterHistory, groupByMonth, type HistoryEntry, type HistoryFilters, type HistoryStatus } from "../historyModel";
import type { BookDetail } from "../types";
import { JourneyVisitDetail } from "./JourneyVisitDetail";
import { EVENT_STYLE, GAP_STYLE, STATUS_STYLE, useJourneyEventText } from "./journeyEventStyle";
import { HistoryPane } from "./HistoryPane";

const STATUSES: readonly HistoryStatus[] = ["completed", "cancelled", "noShow", "booked"];
const MONTH_TITLE: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
const MONTH_SHORT: Intl.DateTimeFormatOptions = { month: "short" };
const DRAWER_DATE: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

const LEAF_TONE: Readonly<Record<HistoryStatus, string>> = {
  completed: "bg-primary/15 text-primary",
  booked: "bg-status-info/15 text-status-info",
  cancelled: "bg-muted text-text-muted",
  noShow: "bg-status-negative/10 text-status-negative",
};

interface JourneyHistoryProps {
  /** Las visitas que dejan los filtros de arriba de la pestaña (periodo, barbero, servicios). */
  entries: readonly HistoryEntry[];
  barbers: BookDetail["barbers"];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  /** La visita abierta en el cajón (la controla la pestaña: una barra de «Cada cuánto vuelve» también la abre). */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  /** Cuántas se muestran (la pestaña lo sube para llegar a una visita que abrió desde una gráfica). */
  shown: number;
  onShownChange: (shown: number) => void;
  onBarber: (barberId: string) => void;
  /** Sin tarjeta propia: va como sub-pestaña de «Su historial». */
  bare?: boolean;
}

/**
 * Su historial, visita a visita: los filtros que solo le tocan a él —buscar, estado y «solo con hitos»— en su tarjeta;
 * el periodo, el barbero y los servicios los pone la pestaña arriba. Cada visita abre su detalle en un cajón.
 */
export function JourneyHistory({ entries, barbers, nameOf, showMoney, formatMoney, openId, onOpenChange, shown, onShownChange, onBarber, bare = false }: JourneyHistoryProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [filters, setFilters] = React.useState<HistoryFilters>(EMPTY_HISTORY_FILTERS);
  const filtered = React.useMemo(() => filterHistory(entries, filters, nameOf), [entries, filters, nameOf]);
  const groups = groupByMonth(filtered.slice(0, shown));
  const openEntry = openId ? (entries.find((entry) => entry.visit.id === openId) ?? null) : null;
  const update = (patch: Partial<HistoryFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    onShownChange(PAGE);
  };
  const activeFilters: ActiveFilter[] = [
    ...filters.statuses.map((status) => ({ id: `status-${status}`, label: t("book.v2.explorer.statusLabel"), value: t(STATUS_STYLE[status].key), onRemove: () => update({ statuses: filters.statuses.filter((item) => item !== status) }) })),
    ...(filters.milestonesOnly ? [{ id: "milestones", label: t("book.v2.explorer.milestonesOnly"), onRemove: () => update({ milestonesOnly: false }) }] : []),
  ];

  return (
    <HistoryPane bare={bare} title={t("book.v2.explorer.historyTitle")} description={t("book.v2.explorer.historyCount", { count: filtered.length, total: formatNumber(entries.length) })}>
      {/* Los filtros que solo le tocan al historial, sobre él. */}
      <div className="mb-5 border-b border-border/60 pb-5">
        <FilterBar
          variant="inset"
          searchValue={filters.query}
          onSearchChange={(query) => update({ query })}
          searchPlaceholder={t("book.v2.explorer.search")}
          filters={
            <div className="grid w-full items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <MultiSelect
                className="w-full py-1.5"
                ariaLabel={t("book.v2.explorer.statusLabel")}
                placeholder={t("book.v2.explorer.statusLabel")}
                options={STATUSES.map((status) => ({ value: status, label: t(STATUS_STYLE[status].key) }))}
                value={[...filters.statuses]}
                onValueChange={(statuses) => update({ statuses: statuses as HistoryStatus[] })}
                data-testid="journey-filter-status"
              />
              <div className="flex items-center gap-2 whitespace-nowrap sm:pl-2">
                <Switch id="journey-milestones" checked={filters.milestonesOnly} onCheckedChange={(milestonesOnly) => update({ milestonesOnly })} />
                <Label htmlFor="journey-milestones" className="text-sm font-normal">
                  {t("book.v2.explorer.milestonesOnly")}
                </Label>
              </div>
            </div>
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
        // Con scroll propio: el historial no empuja los paneles de abajo; lo demás de la pestaña sigue a la vista.
        <div className="-mr-2 flex max-h-[36rem] flex-col gap-5 overflow-y-auto overscroll-contain pr-2" data-testid="journey-history">
          {groups.map((group) => (
            <section key={group.month} aria-labelledby={`month-${group.month}`}>
              <h4 id={`month-${group.month}`} className="mb-2 flex items-baseline justify-between text-xs font-medium text-text-muted">
                <span className="first-letter:uppercase">{formatDate(new Date(`${group.month}-15T12:00:00`), MONTH_TITLE)}</span>
                <span>{t("book.v2.explorer.visitsCount", { count: group.entries.length })}</span>
              </h4>
              <ListItemGroup>
                {group.entries.map((entry) => (
                  <HistoryRow key={entry.visit.id} entry={entry} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} selected={openId === entry.visit.id} onOpen={() => onOpenChange(entry.visit.id)} />
                ))}
              </ListItemGroup>
            </section>
          ))}
          {filtered.length > shown && (
            <Button type="button" variant="outline" className="self-center" onClick={() => onShownChange(shown + PAGE)}>
              {t("book.v2.explorer.more", { count: Math.min(PAGE, filtered.length - shown) })}
            </Button>
          )}
        </div>
      )}
      <VisitDrawer
        entry={openEntry}
        barbers={barbers}
        nameOf={nameOf}
        showMoney={showMoney}
        formatMoney={formatMoney}
        onClose={() => onOpenChange(null)}
        onBarber={(barberId) => {
          onOpenChange(null);
          onBarber(barberId);
        }}
      />
    </HistoryPane>
  );
}

/** Una visita del historial: la fecha como hoja, el servicio, con quién y cómo, lo cobrado y los hitos que trajo; al tocarla abre su detalle. */
function HistoryRow({ entry, nameOf, showMoney, formatMoney, selected, onOpen }: { entry: HistoryEntry; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; selected: boolean; onOpen: () => void }) {
  const t = useAppT();
  const eventText = useJourneyEventText(nameOf);
  const { visit } = entry;
  const status = STATUS_STYLE[visit.status];
  const preference = visit.preference === "requested" ? (visit.barberId === visit.requestedBarberId ? t("book.peek.requested") : t("book.v2.explorer.coveredFor", { name: nameOf(visit.requestedBarberId) ?? "—" })) : visit.walkIn ? t("book.peek.walkIn") : null;
  return (
    <ListItem
      id={`journey-visit-${visit.id}`}
      data-testid={`journey-visit-${visit.id}`}
      className="scroll-mt-24"
      selected={selected}
      onClick={onOpen}
      leading={<DateLeaf visit={visit} />}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <span className={cn("truncate", visit.status === "cancelled" && "line-through decoration-text-muted")}>{visit.service}</span>
          {visit.status !== "completed" && <Badge variant={status.variant}>{t(status.key)}</Badge>}
          {entry.milestones.map((event, index) => (
            <span key={`${event.kind}-${index}`} title={eventText(event).title} className="text-primary [&>svg]:size-3.5">
              {EVENT_STYLE[event.kind].icon}
              <span className="sr-only">{eventText(event).title}</span>
            </span>
          ))}
        </span>
      }
      description={[nameOf(visit.barberId) ?? "—", preference].filter(Boolean).join(" · ")}
      meta={
        <span className="flex items-center gap-3">
          <span className="flex flex-col items-end gap-1">
            {showMoney && visit.status === "completed" && <span className="text-sm font-medium text-text-primary">{formatMoney(visit.total)}</span>}
            {entry.gapTone !== "unknown" && entry.gapTone !== "onTime" && <Badge variant={GAP_STYLE[entry.gapTone].variant}>{t(GAP_STYLE[entry.gapTone].key)}</Badge>}
          </span>
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
    />
  );
}

/** La fecha como hoja de calendario, con el color de cómo terminó la visita. */
function DateLeaf({ visit }: { visit: HistoryEntry["visit"] }) {
  const { formatDate } = useLocale();
  const start = new Date(visit.start);
  return (
    <span aria-hidden className={cn("flex w-11 shrink-0 flex-col items-center rounded-lg py-1", LEAF_TONE[visit.status])}>
      <span className="text-xs font-semibold uppercase leading-none">{formatDate(start, MONTH_SHORT).replace(".", "")}</span>
      <span className="text-base font-semibold tabular-nums leading-tight">{start.getDate()}</span>
    </span>
  );
}

/** El detalle de una visita en un cajón: la cita y su lugar en el recorrido. */
function VisitDrawer({ entry, barbers, nameOf, showMoney, formatMoney, onClose, onBarber }: { entry: HistoryEntry | null; barbers: BookDetail["barbers"]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; onClose: () => void; onBarber: (barberId: string) => void }) {
  const { formatDate } = useLocale();
  const visit = entry?.visit;
  return (
    <DrawerShell
      open={entry !== null}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      title={visit?.service ?? ""}
      description={visit ? [formatDate(new Date(visit.start), DRAWER_DATE), nameOf(visit.barberId)].filter(Boolean).join(" · ") : undefined}
      leading={visit ? <DateLeaf visit={visit} /> : undefined}
    >
      {entry && <JourneyVisitDetail entry={entry} barbers={barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onBarber={onBarber} />}
    </DrawerShell>
  );
}
