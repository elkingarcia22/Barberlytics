import { isSameDay } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Text } from "@/components/typography";
import { Progress } from "@/components/ui/progress";
import { capitalize, cn } from "@/lib/utils";
import { DayWeightBadge } from "../DayWeightBadge";
import { FULL_LOAD } from "../dayBrief";
import type { DayWeight } from "../dayWeight";

/** Un día de la semana, ya sumado: lo que en escritorio es una columna de la tabla. */
export interface CompactWeekDay {
  date: Date;
  count: number;
  /** Lo que se espera cobrar; sin permiso para verlo, no llega. */
  expected?: string;
  /** Cuánta jornada hay reservada entre quienes trabajan; `null`, nadie trabaja. */
  load: number | null;
  weight: DayWeight | null;
}

/**
 * La semana en el teléfono: un renglón por día en vez de la tabla de barberos por días, que obligaba a deslizar
 * de lado para ver el jueves. Dice cuántas citas hay y cuánto está lleno; tocar el día lo abre.
 */
export function CompactWeek({ days, today, onSelectDay }: { days: readonly CompactWeekDay[]; today?: Date; onSelectDay: (date: Date) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <ListItemGroup aria-label={t("calendar.view.week")} data-testid="calendar-week-days">
      {days.map((day) => {
        const isToday = today ? isSameDay(day.date, today) : false;
        const percent = day.load === null ? null : Math.round(day.load * 100);
        return (
          <ListItem
            key={day.date.toISOString()}
            onClick={() => onSelectDay(day.date)}
            leading={
              <span className={cn("flex size-11 shrink-0 flex-col items-center justify-center rounded-xl", isToday ? "bg-primary text-primary-foreground" : "bg-surface-muted")}>
                <Text as="span" size="xs" className="text-inherit">
                  {formatDate(day.date, { weekday: "short" }).replace(".", "")}
                </Text>
                <Text as="span" weight="semibold" className="tabular-nums leading-tight text-inherit">
                  {day.date.getDate()}
                </Text>
              </span>
            }
            title={<span className="flex items-center gap-1.5 whitespace-nowrap">{percent === null ? t("calendar.compact.closed") : t("calendar.meta.appointments", { count: day.count })}{percent !== null && <DayWeightBadge weight={day.weight} booked={day.count} bare />}<span className="sr-only">{capitalize(formatDate(day.date, { weekday: "long", day: "numeric", month: "long" }))}</span></span>}
            description={
              percent === null ? undefined : (
                <span className="flex flex-col gap-1.5 whitespace-normal">
                  {[t("calendar.compact.full", { percent }), day.expected].filter(Boolean).join(" · ")}
                  <Progress value={percent} color={(day.load ?? 0) >= FULL_LOAD ? "warning" : "primary"} className="h-1.5 w-full" aria-hidden="true" />
                </span>
              )
            }
          />
        );
      })}
    </ListItemGroup>
  );
}
