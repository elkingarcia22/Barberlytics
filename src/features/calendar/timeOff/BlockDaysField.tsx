import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { TimePicker } from "@/components/date";
import { calendarLocale } from "@/components/date/calendarLocale";
import { SettingsSwitch } from "@/components/forms";
import { Text } from "@/components/typography";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { WEEK_ORDER } from "@/features/branches/branchHours";
import { weekdayLabel } from "@/features/team/teamUtils";
import type { BlockDay } from "../types";

const SUNDAY_FIRST = ["0", ...WEEK_ORDER.filter((day) => day !== "0")];

/**
 * Los días de un bloqueo personalizado: cuáles de la semana y, si no son
 * iguales, a qué horas cada uno. Con el mismo horario para todos, las horas
 * se eligen una sola vez en el formulario.
 */

export interface BlockDaysFieldProps {
  days: readonly BlockDay[];
  onChange: (days: BlockDay[]) => void;
  /** Las horas del formulario: con ellas nace un día nuevo. */
  hours: { startTime: string; endTime: string };
  perDay: boolean;
  onPerDayChange: (perDay: boolean) => void;
  minTime?: string;
  error?: string;
}

export function BlockDaysField({ days, onChange, hours, perDay, onPerDayChange, minTime, error }: BlockDaysFieldProps) {
  const t = useAppT();
  const { locale, weekStartsOn } = useLocale();
  // Los días en el orden de la semana del negocio.
  const week = weekStartsOn === 0 ? SUNDAY_FIRST : WEEK_ORDER;
  const dateLocale = calendarLocale(locale);
  const byDay = new Map(days.map((item) => [String(item.weekday), item]));
  const pick = (next: readonly string[]) => onChange(WEEK_ORDER.filter((day) => next.includes(day)).map((day) => byDay.get(day) ?? { weekday: Number(day), ...hours }));
  const setHour = (weekday: number, change: Partial<BlockDay>) => onChange(days.map((item) => (item.weekday === weekday ? { ...item, ...change } : item)));

  return (
    <div className="flex flex-col gap-3" data-testid="block-days">
      <ToggleGroup type="multiple" variant="segmented" size="sm" aria-label={t("calendar.block.days")} value={[...byDay.keys()]} onValueChange={pick} className="grid w-full grid-cols-7">
        {week.map((day) => (
          <ToggleGroupItem key={day} value={day} aria-label={weekdayLabel(day, dateLocale)} className="px-0 first-letter:uppercase max-lg:min-h-11" data-testid={`block-day-${day}`}>
            {weekdayLabel(day, dateLocale).slice(0, 2)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error && (
        <Text size="xs" tone="negative" role="alert">
          {error}
        </Text>
      )}
      <SettingsSwitch layout="inline" label={t("calendar.block.perDay")} checked={perDay} onCheckedChange={onPerDayChange} testId="block-per-day" />
      {perDay && days.length > 0 && (
        <ul className="flex flex-col divide-y divide-border/60">
          {week.map((day) => byDay.get(day))
            .filter((item): item is BlockDay => item !== undefined)
            .map((item) => {
              const name = weekdayLabel(String(item.weekday), dateLocale);
              return (
                <li key={item.weekday} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="min-w-24 flex-1 text-sm font-medium text-text-primary">{name}</span>
                  <TimePicker size="sm" className="w-32" min={minTime} value={item.startTime} onChange={(startTime) => setHour(item.weekday, { startTime })} aria-label={`${name} · ${t("calendar.block.startTime")}`} />
                  <span aria-hidden className="text-text-muted">
                    –
                  </span>
                  <TimePicker size="sm" className="w-32" min={minTime} value={item.endTime} onChange={(endTime) => setHour(item.weekday, { endTime })} aria-label={`${name} · ${t("calendar.block.endTime")}`} aria-invalid={item.endTime <= item.startTime} />
                </li>
              );
            })}
        </ul>
      )}
    </div>
  );
}
