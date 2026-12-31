import * as React from "react";
import { addMinutes, format, isSameDay, parseISO } from "date-fns";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { isApiError } from "@/lib/api";
import { Field, SettingsSwitch } from "@/components/forms";
import { DatePicker, TimePicker } from "@/components/date";
import { parseClock } from "@/components/scheduling";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ThemaIcon } from "@/icons";
import { clockLabel } from "../calendarFormat";
import { blockClashes, workingHoursOn } from "../calendarModel";
import { useCreateBlock, useUpdateBlock } from "../queries";
import { BLOCK_CATEGORY_KEYS, BLOCK_REPEAT_KEYS, blockCategorySchema, blockInputSchema, blockRepeatSchema, type Barber, type BlockCategory, type BlockDay, type BlockOccurrence, type BlockRepeat, type CalendarDay, type TimeBlock } from "../types";
import { BarberField } from "./BarberField";
import { BlockDaysField } from "./BlockDaysField";
import type { TimeOffPreview } from "./timeOffModel";
import { PanelFooter } from "@/components/overlays";
import { toastError } from "@/lib/query";

/**
 * Crear o editar un bloqueo: una franja del barbero que deja de estar
 * disponible —almuerzo, reunión, capacitación— con su repetición, sus fechas
 * y sus horas. Se usa sola (desde el menú de la columna) y como página de
 * «Agregar» en Ausencias y bloqueos. Mientras se arma, se marca en la agenda
 * (`onPreview`); al final, un solo botón principal.
 */

export interface BlockFormProps {
  barbers: readonly Barber[];
  initialBarberId: string | null;
  /** El día que se mira en la agenda: de él salen la fecha inicial, la jornada y los choques. */
  date: Date;
  day?: CalendarDay;
  /** Un barbero bloquea su propia agenda: el barbero viene fijo y no hay «cierre del negocio». */
  ownOnly?: boolean;
  block?: TimeBlock | null;
  /** De una serie, a qué días va el cambio. Con «solo este» no hay fechas ni repetición que elegir. */
  occurrence?: BlockOccurrence;
  /** El hueco que se tocó en la agenda: ahí empieza. */
  start?: Date;
  onDone: () => void;
  onPreview?: (preview: TimeOffPreview | null) => void;
}

const FIRST_HOUR = "06:00";
const SLOT_MINUTES = 30;
const MAX_DESCRIPTION = 250;

export function BlockForm({ barbers, initialBarberId, date, day, ownOnly = false, block = null, occurrence, start, onDone, onPreview }: BlockFormProps) {
  const t = useAppT();
  const { current, formatDate } = useLocale();
  const create = useCreateBlock();
  const update = useUpdateBlock();
  const saving = create.isPending || update.isPending;
  const [barberId, setBarberId] = React.useState(block?.barberId ?? initialBarberId ?? barbers[0]?.id ?? "");
  const [category, setCategory] = React.useState<BlockCategory>(block?.category ?? "lunch");
  const [repeat, setRepeat] = React.useState<BlockRepeat>(block?.repeat ?? "none");
  const [startDate, setStartDate] = React.useState<Date | null>(block ? parseISO(block.startDate) : (start ?? date));
  const [endDate, setEndDate] = React.useState<Date | null>(block ? parseISO(block.endDate) : (start ?? date));
  const [startTime, setStartTime] = React.useState(block?.startTime ?? (start ? format(start, "HH:mm") : "13:00"));
  const [endTime, setEndTime] = React.useState(block?.endTime ?? (start ? format(addMinutes(start, SLOT_MINUTES), "HH:mm") : "14:00"));
  const [description, setDescription] = React.useState(block?.description ?? "");
  const [days, setDays] = React.useState<BlockDay[]>(block?.days ?? []);
  const [perDay, setPerDay] = React.useState(() => new Set(block?.days?.map((item) => `${item.startTime}-${item.endTime}`)).size > 1);
  const [allowBooking, setAllowBooking] = React.useState(block?.allowBooking ?? false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const onlyThisDay = occurrence?.scope === "one";
  const custom = repeat === "custom";
  // Con un solo horario, todos los días llevan las horas del formulario.
  const customDays = React.useMemo(() => (custom ? days.map((item) => (perDay ? item : { ...item, startTime, endTime })) : undefined), [custom, days, perDay, startTime, endTime]);
  const changeRepeat = (next: BlockRepeat) => {
    setRepeat(next);
    // Nace con el día en que empieza ya marcado.
    if (next === "custom" && days.length === 0) setDays([{ weekday: (startDate ?? date).getDay(), startTime, endTime }]);
  };

  const barber = barbers.find((item) => item.id === barberId);
  const hours = barber ? workingHoursOn(barber, startDate ?? date) : [];
  const fullDay = () => {
    if (hours.length === 0) return;
    setStartTime(hours[0].start);
    setEndTime(hours[hours.length - 1].end);
  };
  const sameDay = startDate !== null && isSameDay(startDate, date);
  const clashes = day && sameDay && !block ? blockClashes(day.appointments, barberId, parseClock(startTime), parseClock(endTime)) : 0;

  // Mientras se arma, la agenda lo marca en su sitio y se va a su primer día.
  const startKey = startDate ? format(startDate, "yyyy-MM-dd") : "";
  const endKey = endDate ? format(endDate, "yyyy-MM-dd") : startKey;
  const label = t(BLOCK_CATEGORY_KEYS[category]);
  React.useEffect(() => {
    if (!onPreview) return;
    onPreview(barberId && startKey ? { barberId, label, startDate: startKey, endDate: endKey < startKey ? startKey : endKey, repeat, days: customDays, startTime, endTime } : null);
  }, [onPreview, barberId, label, startKey, endKey, repeat, customDays, startTime, endTime]);
  React.useEffect(() => () => onPreview?.(null), [onPreview]);

  const submit = () => {
    const parsed = blockInputSchema.safeParse({ barberId, category, repeat, startDate: startKey, endDate: endKey, startTime, endTime, description: description.trim() || null, days: customDays, allowBooking: custom && allowBooking });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    const problems: Record<string, string> = {};
    if (endKey < startKey) problems.endDate = t("calendar.block.error.endDate");
    if (!(custom && perDay) && endTime <= startTime) problems.endTime = t("calendar.block.error.endTime");
    if (customDays?.length === 0) problems.days = t("calendar.block.error.days");
    else if (perDay && customDays?.some((item) => item.endTime <= item.startTime)) problems.days = t("calendar.block.error.dayHours");
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    const handlers = {
      onSuccess: () => {
        toast.success(t(block ? "calendar.block.saved" : "calendar.block.created"));
        onDone();
      },
      onError: (error: unknown) => {
        if (isApiError(error) && error.fieldErrors) setErrors(Object.fromEntries(Object.entries(error.fieldErrors).map(([key, messages]) => [key, messages[0]])));
        toastError(error);
      },
    };
    if (block) update.mutate({ id: block.id, input: parsed.data, occurrence }, handlers);
    else create.mutate(parsed.data, handlers);
  };

  return (
    <div className="flex flex-col gap-5" data-testid="block-drawer">
      <div className="flex flex-col gap-1.5">
        <BarberField barbers={barbers} value={barberId} onChange={setBarberId} locked={ownOnly} lockedHint={t("calendar.createV.ownColumn")} testId="block-barber" />
        {errors.barberId && <Text size="xs" tone="negative">{errors.barberId}</Text>}
      </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("calendar.block.category")} error={errors.category}>
            <Select value={category} onValueChange={(value) => setCategory(value as BlockCategory)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {blockCategorySchema.options.filter((option) => !ownOnly || option !== "business").map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(BLOCK_CATEGORY_KEYS[option])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {!onlyThisDay && (
          <Field label={t("calendar.block.repeat")} error={errors.repeat}>
            <Select value={repeat} onValueChange={(value) => changeRepeat(value as BlockRepeat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {blockRepeatSchema.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(BLOCK_REPEAT_KEYS[option])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {onlyThisDay && startDate && (
            <Text size="sm" tone="secondary" data-testid="block-only-day">
              {t("calendar.block.onlyDay", { day: formatDate(startDate, { weekday: "long", day: "numeric", month: "long" }) })}
            </Text>
          )}
          {!onlyThisDay && (
          <div className="grid grid-cols-2 gap-3">
            <DatePicker label={t("calendar.block.startDate")} value={startDate} onChange={(value) => setStartDate(value ?? null)} locale={current.intl} error={errors.startDate} />
            <DatePicker label={t("calendar.block.endDate")} value={endDate} onChange={(value) => setEndDate(value ?? null)} locale={current.intl} minDate={startDate ?? undefined} error={errors.endDate} />
          </div>
          )}
          {custom && <BlockDaysField days={days} onChange={setDays} hours={{ startTime, endTime }} perDay={perDay} onPerDayChange={setPerDay} minTime={FIRST_HOUR} error={errors.days} />}
          {!(custom && perDay) && (
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("calendar.block.startTime")} error={errors.startTime}>
              <TimePicker min={FIRST_HOUR} value={startTime} onChange={setStartTime} data-testid="block-start" />
            </Field>
            <Field label={t("calendar.block.endTime")} error={errors.endTime}>
              <TimePicker min={FIRST_HOUR} value={endTime} onChange={setEndTime} data-testid="block-end" />
            </Field>
          </div>
          )}
          {hours.length > 0 && !(custom && perDay) && (
            <Button type="button" size="sm" variant="link" onClick={fullDay} className="h-auto min-h-8 self-start whitespace-normal px-0 text-left max-lg:min-h-11" data-testid="block-full-day">
              {t("calendar.block.fullDay", { range: `${clockLabel(hours[0].start, current.intl)} – ${clockLabel(hours[hours.length - 1].end, current.intl)}` })}
            </Button>
          )}
          {clashes > 0 && (
            <Text size="sm" tone="warning" role="alert" data-testid="block-clashes">
              {t("calendar.block.clashes", { count: clashes })}
            </Text>
          )}
          {custom && <SettingsSwitch layout="inline" label={t("calendar.block.allowBooking")} hint={t("calendar.block.allowBookingHint")} checked={allowBooking} onCheckedChange={setAllowBooking} testId="block-allow-booking" />}
        </div>

      <Field label={t("calendar.block.description")}>
        <Textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={MAX_DESCRIPTION} rows={2} className="min-h-20" />
      </Field>

      <PanelFooter>
        <Button size="lg" className="w-full" onClick={submit} disabled={saving} data-testid="block-submit">
          <ThemaIcon name={block ? "check" : "lock"} />
          {t(block ? "calendar.block.save" : "calendar.block.createFull")}
        </Button>
      </PanelFooter>
    </div>
  );
}
