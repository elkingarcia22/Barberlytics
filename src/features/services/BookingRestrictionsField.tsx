import * as React from "react";
import { Plus } from "@/icons/glyphs/Plus";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { TimePicker } from "@/components/date";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WEEK_ORDER } from "@/features/branches/branchHours";
import { weekdayLabel } from "@/features/team/teamUtils";
import { nextRestriction, type BookingRestriction } from "./bookingRestrictions";

/** El servidor guarda horas en punto. */
const HOUR_STEP = 60;
const SHORT_DAY = 3;
const notOnTheHour = (time: string): boolean => !time.endsWith(":00");

export interface BookingRestrictionsFieldProps {
  value: readonly BookingRestriction[];
  onChange: (value: BookingRestriction[]) => void;
  error?: string;
}

/**
 * Cuándo no se puede reservar en línea este servicio en la sucursal: una fila por franja, con su día y sus horas en
 * punto. Al equipo no le cierra nada: desde el Calendario se agenda igual.
 */
export function BookingRestrictionsField({ value, onChange, error }: BookingRestrictionsFieldProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const id = React.useId();
  const patch = (index: number, change: Partial<BookingRestriction>) => onChange(value.map((item, position) => (position === index ? { ...item, ...change } : item)));

  return (
    <section className="space-y-3 rounded-lg bg-surface-subtle p-3" aria-labelledby={id} data-testid="service-restrictions">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <Text id={id} variant="label">
            {t("services.form.restrictions")}
          </Text>
          <Text variant="muted" className="text-xs">
            {t("services.form.restrictionsHint")}
          </Text>
        </div>
        <Button type="button" size="xs" variant="outline" onClick={() => onChange([...value, nextRestriction(value)])} data-testid="service-restrictions-add">
          <Plus /> {t("services.form.restrictionAdd")}
        </Button>
      </div>
      {value.length > 0 && (
        <ul className="space-y-3">
          {value.map((item, index) => {
            const day = weekdayLabel(String(item.day), dateLocale);
            return (
              // Las filas no tienen id propio: su sitio en la lista las identifica.
              <li key={index} className="flex flex-wrap items-center gap-2" data-testid="service-restriction">
                <Select value={String(item.day)} onValueChange={(next) => patch(index, { day: Number(next) })}>
                  {/* Las dos horas se leen enteras: en ancho el día va corto; en el teléfono ellas bajan a su propia línea. */}
                  <SelectTrigger className="h-8 min-w-0 flex-1 sm:w-20 sm:flex-none" aria-label={`${t("services.form.restrictionDay")}: ${day}`}>
                    <SelectValue>
                      <span className="sm:hidden">{day}</span>
                      <span className="hidden sm:inline">{day.slice(0, SHORT_DAY)}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {WEEK_ORDER.map((key) => (
                      <SelectItem key={key} value={key}>
                        {weekdayLabel(key, dateLocale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="order-last flex min-w-0 basis-full items-center gap-2 sm:order-none sm:flex-1 sm:basis-0">
                  <TimePicker size="sm" step={HOUR_STEP} isTimeDisabled={notOnTheHour} value={item.start} onChange={(start) => patch(index, { start })} className="min-w-0 flex-1" aria-label={t("services.form.restrictionStart", { day })} />
                  <span aria-hidden className="text-text-muted">
                    –
                  </span>
                  <TimePicker size="sm" step={HOUR_STEP} isTimeDisabled={notOnTheHour} value={item.end} onChange={(end) => patch(index, { end })} className="min-w-0 flex-1" aria-label={t("services.form.restrictionEnd", { day })} aria-invalid={item.end <= item.start} />
                </span>
                <Button type="button" size="icon-sm" variant="ghost" aria-label={t("services.form.restrictionRemove", { day })} onClick={() => onChange(value.filter((_, position) => position !== index))}>
                  <X />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      )}
    </section>
  );
}
