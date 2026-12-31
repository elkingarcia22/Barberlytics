import { format } from "date-fns";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { FilterPanel, FilterPanelSelect } from "@/components/filters";
import { PanelQuestion } from "@/components/panel";
import { SegmentedControl } from "@/components/selection";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ABSENCE_KIND_KEYS } from "@/features/team/workforce";
import { useLocale } from "@/i18n";
import { CalendarX2 } from "@/icons/glyphs/CalendarX2";
import { findBarber, type ModelContext } from "../calendarModel";
import { PersonAvatar } from "../calendarShared";
import { BLOCK_CATEGORY_KEYS, BLOCK_REPEAT_KEYS } from "../types";
import { countFilters, filterTimeOff, NO_FILTERS, TIME_OFF_FILTER_KINDS, type TimeOffBooked, type TimeOffFilters, type TimeOffKindFilter, type TimeOffRow, type TimeOffStatusTab, type TimeOffWhen } from "./timeOffFilters";
import { daysOf } from "./timeOffModel";

/**
 * La lista de ausencias y bloqueos: el estado arriba, y debajo cuántas hay con
 * un solo botón «Filtros» al lado. Cada fila dice cuántas citas hay que mover,
 * que es lo que decide; en «Todas» van agrupadas por estado.
 */

export interface TimeOffListProps {
  rows: readonly TimeOffRow[];
  today: string;
  ctx: ModelContext;
  status: TimeOffStatusTab;
  onStatusChange: (status: TimeOffStatusTab) => void;
  filters: TimeOffFilters;
  onFiltersChange: (filters: TimeOffFilters) => void;
  onOpen: (row: TimeOffRow) => void;
}

const STATUS_LABEL: Record<TimeOffStatusTab, AppMessageKey> = { pending: "calendar.timeOff.pending", approved: "calendar.timeOff.approvedShort", all: "calendar.timeOff.all" };
const STATUS_COUNT: Record<TimeOffStatusTab, AppMessageKey> = { pending: "calendar.timeOff.countPending", approved: "calendar.timeOff.countApproved", all: "calendar.timeOff.countAll" };
const WHEN_LABEL: Record<TimeOffWhen, AppMessageKey> = { week: "calendar.timeOff.whenWeek", month: "calendar.timeOff.whenMonth", later: "calendar.timeOff.whenLater" };
const BOOKED_LABEL: Record<TimeOffBooked, AppMessageKey> = { with: "calendar.timeOff.bookedWith", without: "calendar.timeOff.bookedWithout" };
const keysOf = <T extends string>(labels: Record<T, AppMessageKey>) => Object.keys(labels) as T[];

export function TimeOffList({ rows, today, ctx, status, onStatusChange, filters, onFiltersChange, onOpen }: TimeOffListProps) {
  const t = useAppT();
  const inStatus = status === "all" ? rows : rows.filter((row) => row.status === status);
  const shown = filterTimeOff(inStatus, filters, today);
  const active = countFilters(filters);
  const clear = () => onFiltersChange(NO_FILTERS);
  // Cada opción dice cuántas hay de este estado, así se ve qué trae antes de elegirla.
  const count = (one: Partial<TimeOffFilters>) => String(filterTimeOff(inStatus, { ...NO_FILTERS, ...one }, today).length);
  const barberIds = [...new Set(rows.map((row) => row.barberId))];
  const kindLabel = (kind: TimeOffKindFilter) => t(kind === "block" ? "calendar.timeOff.blocks" : ABSENCE_KIND_KEYS[kind]);

  const list = (items: readonly TimeOffRow[]) => (
    <ListItemGroup records>
      {items.map((row) => (
        <Row key={`${row.type}-${row.id}`} row={row} today={today} ctx={ctx} onOpen={() => onOpen(row)} />
      ))}
    </ListItemGroup>
  );

  return (
    <div className="flex flex-col gap-4" data-testid="time-off">
      <SegmentedControl
        fullWidth
        size="sm"
        ariaLabel={t("calendar.timeOff.show")}
        value={status}
        onChange={(value) => onStatusChange(value as TimeOffStatusTab)}
        options={keysOf(STATUS_LABEL).map((value) => ({ value, label: t(STATUS_LABEL[value]) }))}
      />
      <PanelQuestion
        title={active > 0 ? t("calendar.timeOff.countFiltered", { count: shown.length, total: inStatus.length }) : t(STATUS_COUNT[status], { count: shown.length })}
        className="gap-3"
        aside={
          <FilterPanel count={active} onClear={clear} ariaLabel={t("calendar.timeOff.filters")} testId="time-off-filters">
            <FilterPanelSelect
              id="time-off-filter-kind"
              label={t("calendar.timeOff.filterKind")}
              anyLabel={t("calendar.timeOff.anyKind")}
              value={filters.kind}
              options={TIME_OFF_FILTER_KINDS.map((kind) => ({ value: kind, label: kindLabel(kind), meta: count({ kind }) }))}
              onChange={(kind) => onFiltersChange({ ...filters, kind: kind as TimeOffKindFilter | null })}
            />
            {barberIds.length > 1 && (
              <FilterPanelSelect
                id="time-off-filter-barber"
                label={t("calendar.timeOff.filterBarber")}
                anyLabel={t("calendar.timeOff.anyBarber")}
                value={filters.barberId}
                options={barberIds.map((barberId) => ({ value: barberId, label: barberName(ctx, rows, barberId), meta: count({ barberId }) }))}
                onChange={(barberId) => onFiltersChange({ ...filters, barberId })}
              />
            )}
            <FilterPanelSelect
              id="time-off-filter-when"
              label={t("calendar.timeOff.filterWhen")}
              anyLabel={t("calendar.timeOff.anyWhen")}
              value={filters.when}
              options={keysOf(WHEN_LABEL).map((when) => ({ value: when, label: t(WHEN_LABEL[when]), meta: count({ when }) }))}
              onChange={(when) => onFiltersChange({ ...filters, when: when as TimeOffWhen | null })}
            />
            <FilterPanelSelect
              id="time-off-filter-booked"
              label={t("calendar.timeOff.filterBooked")}
              anyLabel={t("calendar.timeOff.anyBooked")}
              value={filters.booked}
              options={keysOf(BOOKED_LABEL).map((booked) => ({ value: booked, label: t(BOOKED_LABEL[booked]), meta: count({ booked }) }))}
              onChange={(booked) => onFiltersChange({ ...filters, booked: booked as TimeOffBooked | null })}
            />
          </FilterPanel>
        }
      >
        {shown.length === 0 ? (
          active > 0 ? (
            <EmptyState
              icon="calendar"
              title={t("calendar.timeOff.emptyFiltered")}
              action={
                <Button variant="outline" size="sm" onClick={clear}>
                  {t("calendar.timeOff.clearFilters")}
                </Button>
              }
            />
          ) : (
            <EmptyState icon="calendar" title={t(status === "pending" ? "calendar.timeOff.emptyPending" : "calendar.timeOff.empty")} description={t("calendar.timeOff.emptyHint")} />
          )
        ) : status === "all" ? (
          (["pending", "approved"] as const).map((group) => {
            const items = shown.filter((row) => row.status === group);
            return items.length > 0 ? (
              <div key={group} className="flex flex-col gap-2">
                <Text variant="eyebrow">{`${t(STATUS_LABEL[group])} · ${items.length}`}</Text>
                {list(items)}
              </div>
            ) : null;
          })
        ) : (
          list(shown)
        )}
      </PanelQuestion>
    </div>
  );
}

function barberName(ctx: ModelContext, rows: readonly TimeOffRow[], barberId: string): string {
  const absent = rows.find((row) => row.type === "absence" && row.barberId === barberId);
  return findBarber(ctx.catalog, barberId)?.name ?? (absent?.type === "absence" ? absent.absence.memberName : "");
}

function Row({ row, today, ctx, onOpen }: { row: TimeOffRow; today: string; ctx: ModelContext; onOpen: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const days = daysOf(row.startDate, row.endDate);
  const day = (date: Date) => format(date, "EEE d MMM", { locale: dateLocale });
  const range = days.length === 1 ? day(days[0]) : `${day(days[0])} – ${day(days[days.length - 1])} · ${t("calendar.timeOff.daysCount", { count: days.length })}`;
  const barber = findBarber(ctx.catalog, row.barberId);
  if (row.type === "block") {
    // Un almuerzo de todo el año, ya en marcha, se reconoce por su repetición y no por sus fechas.
    const { repeat } = row.block;
    const when = repeat === "none" || repeat === "custom" || row.startDate > today ? range : t(BLOCK_REPEAT_KEYS[repeat]);
    return (
      <ListItem
        size="sm"
        onClick={onOpen}
        leading={<IconTile size="sm" shape="circle" tone="neutral" icon={<CalendarX2 />} />}
        title={`${barber?.name ?? ""} · ${t(BLOCK_CATEGORY_KEYS[row.block.category])}`}
        description={<span className="block first-letter:uppercase">{`${when} · ${row.block.startTime}–${row.block.endTime}`}</span>}
        data-testid="time-off-block-row"
      />
    );
  }
  const booked = row.absence.affected.length;
  return (
    <ListItem
      size="sm"
      onClick={onOpen}
      leading={<PersonAvatar name={row.absence.memberName} avatarUrl={barber?.avatarUrl} />}
      title={`${row.absence.memberName} · ${t(ABSENCE_KIND_KEYS[row.absence.kind])}`}
      description={<span className="block first-letter:uppercase">{range}</span>}
      badge={<Badge variant={booked > 0 ? "warning" : "neutral"}>{booked > 0 ? t("calendar.timeOff.dayBooked", { count: booked }) : t("calendar.timeOff.noBooked")}</Badge>}
      data-testid="time-off-row"
    />
  );
}
