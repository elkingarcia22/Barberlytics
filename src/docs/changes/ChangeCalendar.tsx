import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { changeWeeks, type CalendarCell, type ChangeItem } from "./changeItems";

/** Los días con cambios, en semanas. Cuanto más se movió, más fuerte el color; el punto avisa de lo que rompe. */

const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const LEVELS = [
  { from: 8, className: "bg-primary" },
  { from: 4, className: "bg-primary/70" },
  { from: 2, className: "bg-primary/45" },
  { from: 1, className: "bg-primary/25" },
] as const;

const levelOf = (count: number): string => LEVELS.find((level) => count >= level.from)?.className ?? "bg-muted";
const dayName = (iso: string) => format(parseISO(iso), "d 'de' MMMM", { locale: es });

/** El mes se escribe sobre la primera semana que lo empieza. */
function monthLabel(week: readonly CalendarCell[], previous: readonly CalendarCell[] | undefined): string {
  const month = week[week.length - 1].iso.slice(0, 7);
  const isNew = !previous || previous[previous.length - 1].iso.slice(0, 7) !== month;
  return isNew ? format(parseISO(`${month}-01`), "MMM", { locale: es }) : "";
}

interface ChangeCalendarProps {
  /** Todos los cambios: fijan qué semanas se ven. */
  all: readonly ChangeItem[];
  /** Los que pasan el filtro: son los que se pintan. */
  shown: readonly ChangeItem[];
  selectedDay: string | undefined;
  onDay: (iso: string) => void;
}

export function ChangeCalendar({ all, shown, selectedDay, onDay }: ChangeCalendarProps) {
  const weeks = changeWeeks(all);
  const visible = (iso: string) => shown.filter((item) => item.iso === iso);
  return (
    <div className="rounded-[2rem] border border-border/60 bg-surface p-5 sm:p-7">
      <div role="group" aria-label="Días con cambios" className="flex gap-1 sm:gap-1.5">
        <div aria-hidden className="grid shrink-0 grid-rows-[1.25rem_repeat(7,1fr)] gap-1 pr-1 text-[11px] text-text-muted sm:gap-1.5">
          <span />
          {WEEKDAYS.map((day) => (
            <span key={day} className="flex items-center">
              {day}
            </span>
          ))}
        </div>
        {weeks.map((week, index) => (
          <div key={week[0].iso} className="grid min-w-0 flex-1 grid-rows-[1.25rem_repeat(7,1fr)] gap-1 sm:gap-1.5">
            <span aria-hidden className="whitespace-nowrap text-[11px] text-text-muted">
              {monthLabel(week, weeks[index - 1])}
            </span>
            {week.map((cell) => (
              <DayCell key={cell.iso} cell={cell} items={visible(cell.iso)} isSelected={cell.iso === selectedDay} onDay={onDay} />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          Menos
          {[0, ...LEVELS.map((level) => level.from).reverse()].map((from) => (
            <span key={from} aria-hidden className={cn("size-3 rounded", levelOf(from))} />
          ))}
          Más
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-destructive" /> Obliga a tocar código
        </span>
      </div>
    </div>
  );
}

interface DayCellProps {
  cell: CalendarCell;
  items: readonly ChangeItem[];
  isSelected: boolean;
  onDay: (iso: string) => void;
}

function DayCell({ cell, items, isSelected, onDay }: DayCellProps) {
  if (items.length === 0) return <span aria-hidden className={cn("aspect-square w-full rounded-md sm:rounded-lg", cell.isOutside ? "bg-transparent" : "bg-muted")} />;
  const hasBreaking = items.some((item) => item.kind === "breaking");
  const count = items.length === 1 ? "1 cambio" : `${items.length} cambios`;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${dayName(cell.iso)}: ${count}${hasBreaking ? ", obliga a tocar código" : ""}`}
      title={`${dayName(cell.iso)} · ${count}`}
      onClick={() => onDay(cell.iso)}
      className={cn(
        "relative aspect-square w-full rounded-md transition-transform duration-fast hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:rounded-lg motion-reduce:transition-none motion-reduce:hover:scale-100",
        levelOf(items.length),
        isSelected && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
      )}
    >
      {hasBreaking && <span aria-hidden className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-destructive ring-2 ring-surface sm:size-2.5" />}
    </button>
  );
}
