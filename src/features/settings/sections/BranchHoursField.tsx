import { Copy } from "@/icons/glyphs/Copy";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { TimePicker } from "@/components/date";
import { calendarLocale } from "@/components/date/calendarLocale";
import { parseClock } from "@/components/scheduling";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { WEEK_ORDER, applyToOpenDays, type DayHours, type WeekHours, type WeekdayKey } from "@/features/branches/branchHours";
import { weekdayLabel } from "@/features/team/teamUtils";

/** Antes de esta hora ninguna sede abre: la lista empieza aquí. */
const FIRST_HOUR = "05:00";
const FALLBACK: DayHours = { open: "09:00", close: "19:00" };

export interface BranchHoursFieldProps {
  value: WeekHours;
  onChange: (value: WeekHours) => void;
  error?: string;
}

/**
 * Cuándo abre la sede cada día: una fila por día con su casilla (abre o no) y sus horas. La reserva no ofrece
 * horas fuera de aquí y la ocupación se mide contra esto; el horario de cada barbero va dentro.
 */
export function BranchHoursField({ value, onChange, error }: BranchHoursFieldProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const setDay = (day: WeekdayKey, hours: DayHours | null) => onChange({ ...value, [day]: hours });
  const first = WEEK_ORDER.map((day) => value[day]).find((hours): hours is DayHours => hours !== null);

  const timeSelect = (day: WeekdayKey, hours: DayHours, edge: "open" | "close") => (
    <TimePicker
      size="sm"
      min={FIRST_HOUR}
      value={hours[edge]}
      onChange={(next) => setDay(day, { ...hours, [edge]: next })}
      className="sm:w-32"
      aria-label={`${weekdayLabel(day, dateLocale)} · ${t(edge === "open" ? "cfg.branches.hoursOpen" : "cfg.branches.hoursClose")}`}
      aria-invalid={edge === "close" && parseClock(hours.close) <= parseClock(hours.open)}
    />
  );

  return (
    <section className="space-y-2" aria-labelledby="branch-hours-title" data-testid="branch-hours">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Text id="branch-hours-title" variant="label">
            {t("cfg.branches.hours")}
          </Text>
          <Text variant="muted">{t("cfg.branches.hoursHint")}</Text>
        </div>
        <Button type="button" variant="outline" size="xs" disabled={!first} onClick={() => first && onChange(applyToOpenDays(value, first))}>
          <Copy /> {t("cfg.branches.hoursCopy")}
        </Button>
      </div>
      <ul className="divide-y divide-border/60 rounded-lg border border-border">
        {WEEK_ORDER.map((day) => {
          const hours = value[day];
          return (
            <li key={day} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2" data-testid={`branch-hours-${day}`}>
              <label className="flex min-w-28 flex-1 items-center gap-2.5 text-sm">
                <Checkbox checked={hours !== null} onCheckedChange={(checked) => setDay(day, checked === true ? { ...(first ?? FALLBACK) } : null)} />
                <span className={hours ? "font-medium text-text-primary" : "text-text-muted"}>{weekdayLabel(day, dateLocale)}</span>
              </label>
              {hours ? (
                <span className="flex w-full items-center gap-2 sm:w-auto">
                  {timeSelect(day, hours, "open")}
                  <span aria-hidden className="text-text-muted">
                    –
                  </span>
                  {timeSelect(day, hours, "close")}
                </span>
              ) : (
                <span className="text-sm text-text-muted">{t("cfg.branches.hoursClosed")}</span>
              )}
            </li>
          );
        })}
      </ul>
      {error && (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      )}
    </section>
  );
}
