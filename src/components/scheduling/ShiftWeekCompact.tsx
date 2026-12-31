import { format, isSameDay, type Locale } from "date-fns";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { ShiftDay, ShiftRow } from "./scheduleTypes";
import { initialsOf } from "./scheduleUtils";

export interface ShiftWeekCompactProps {
  days: readonly Date[];
  rows: readonly ShiftRow[];
  today?: Date;
  /** Lo que dice el cuadro: las horas del turno («8»), o `null` si no trabaja. */
  cellValue: (day: ShiftDay) => string | null;
  /** Cómo se anuncia el cuadro: persona, día y horas. */
  cellLabel: (row: ShiftRow, day: ShiftDay) => string;
  /** Abre el turno de ese día. */
  onSelect: (row: ShiftRow, day: ShiftDay) => void;
  /** Las filas que no se pueden tocar. */
  isDisabled?: (row: ShiftRow) => boolean;
  /** Los días marcados —un cierre, un festivo— con su nombre. */
  dayNote?: (date: Date) => { name?: string; closed?: boolean } | undefined;
  locale?: Locale;
  testId?: string;
  cellTestId?: (row: ShiftRow, day: ShiftDay) => string;
}

const COLUMNS = "grid grid-cols-[minmax(0,6rem)_repeat(7,minmax(0,1fr))] items-center gap-1 px-2";

/**
 * La semana del equipo en lo angosto de un cajón: una fila por persona y un cuadro por día con sus
 * horas; tocar un cuadro abre ese turno. A pantalla completa, con la hora de entrada y salida, está
 * `ShiftWeekGrid`.
 */
export function ShiftWeekCompact({ days, rows, today = new Date(), cellValue, cellLabel, onSelect, isDisabled, dayNote, locale, testId, cellTestId }: ShiftWeekCompactProps) {
  const { locale: activeLocale } = useLocale();
  const dateLocale = locale ?? calendarLocale(activeLocale);
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface" data-testid={testId}>
      <div className={cn(COLUMNS, "border-b border-border py-2")}>
        <span />
        {days.map((date) => {
          const note = dayNote?.(date);
          return (
            <span key={date.toISOString()} className={cn("flex flex-col items-center text-xs leading-tight", isSameDay(date, today) ? "font-semibold text-primary" : "text-text-muted", note?.closed && "text-warning")} title={note?.name}>
              <span className="uppercase">{format(date, "EEEEE", { locale: dateLocale })}</span>
              <span className="tabular-nums">{format(date, "d")}</span>
            </span>
          );
        })}
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {rows.map((row) => (
          <li key={row.id} className={cn(COLUMNS, "py-1.5")}>
            <span className="flex min-w-0 items-center gap-1.5">
              <Avatar size="sm">
                {row.avatarUrl && <AvatarImage src={row.avatarUrl} alt="" />}
                <AvatarFallback>{initialsOf(row.name)}</AvatarFallback>
              </Avatar>
              <span className="truncate text-xs font-medium text-text-primary">{row.name.split(" ")[0]}</span>
            </span>
            {days.map((date) => {
              const day = row.days.find((item) => isSameDay(item.date, date)) ?? { date, range: null };
              const value = cellValue(day);
              const label = cellLabel(row, day);
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  disabled={isDisabled?.(row)}
                  onClick={() => onSelect(row, day)}
                  aria-label={label}
                  title={label}
                  className={cn(
                    "relative flex h-8 items-center justify-center rounded-md pointer-coarse:h-11 text-xs font-semibold tabular-nums transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-default",
                    value ? "bg-primary/15 text-text-primary enabled:hover:bg-primary/25" : "bg-surface-subtle text-text-muted enabled:hover:bg-muted"
                  )}
                  data-testid={cellTestId?.(row, day)}
                >
                  {value ?? "—"}
                  {day.overridden && <span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-primary" aria-hidden />}
                </button>
              );
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}
