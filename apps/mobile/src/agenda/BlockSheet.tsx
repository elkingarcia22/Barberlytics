import * as React from "react";
import { View } from "react-native";

import { blockClashes, findBarber, workingHoursOn } from "@/features/calendar/calendarModel";
import { minutesToTime } from "@/components/date/timeUtils";
import { parseClock } from "@/components/scheduling/scheduleUtils";
import { blockAppliesOn } from "@/features/calendar/timeOff/timeOffModel";
import { BLOCK_CATEGORY_KEYS, BLOCK_REPEAT_KEYS, blockCategorySchema, blockRepeatSchema, type BlockCategory, type BlockRepeat, type TimeBlock } from "@/features/calendar/types";
import { addDays, addYears, min, parseISO } from "date-fns";
import { describeError } from "@/lib/api/errors";
import { useCalendarBlocks, useCalendarRange } from "~/data/agendaViews";
import { dayKey, useCreateBlock, useUpdateBlock } from "~/data/calendar";
import { t } from "~/i18n";
import { DatePicker, TimePicker } from "~/vaho/date";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Select } from "~/vaho/selection";

import { agendaNotice } from "./agendaNotice";
import { useAgendaDay } from "./useAgendaDay";

const STEP_MINUTES = 15;
const LAST_MINUTE = 24 * 60 - 1;
/** La primera hora de fin que vale: un paso después del inicio, sin salirse del día. */
const firstEnd = (from: string) => minutesToTime(Math.min(parseClock(from) + STEP_MINUTES, LAST_MINUTE));
const CATEGORIES = blockCategorySchema.options.map((value) => ({ value, label: t(BLOCK_CATEGORY_KEYS[value]) }));

const REPEATS = blockRepeatSchema.options.map((value) => ({ value, label: t(BLOCK_REPEAT_KEYS[value]) }));
/** Hasta dónde se buscan citas debajo: un almuerzo de todo el año no pide el año entero. */
const CLASH_DAYS = 30;

interface BlockSheetProps {
  date: string;
  barberId?: string;
  /** El bloqueo que se cambia; sin él, se crea. */
  block?: TimeBlock;
}

/** Un rato en el que el barbero no atiende: un almuerzo de cada día, una reunión, tres días de feria. */
export function BlockSheet({ date: initialDate, barberId: initialBarber, block }: BlockSheetProps) {
  const create = useCreateBlock();
  const update = useUpdateBlock();
  const offline = useOfflineBlock(block ? "Cambiar un bloqueo" : "Bloquear un rato");
  const [date, setDate] = React.useState(block?.startDate ?? initialDate);
  const [endDate, setEndDate] = React.useState(block?.endDate ?? initialDate);
  const [repeat, setRepeat] = React.useState<BlockRepeat>(block?.repeat ?? "none");
  const { ctx, day, can, error, refetch } = useAgendaDay(date);
  // Las citas de los días que abarca, para decir cuáles quedan debajo.
  const range = useCalendarRange(date, dayKey(min([parseISO(endDate), addDays(parseISO(date), CLASH_DAYS)])));
  const [picked, setPicked] = React.useState(block?.barberId ?? initialBarber ?? "");
  const barberId = can.ownBarberId ?? picked;
  const [category, setCategory] = React.useState<BlockCategory>(block?.category ?? "lunch");
  const [from, setFrom] = React.useState<string | null>(block?.startTime ?? null);
  const [to, setTo] = React.useState<string | null>(block?.endTime ?? null);
  const [description, setDescription] = React.useState(block?.description ?? "");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const barbers = ctx?.catalog.barbers ?? [];
  const barber = ctx ? findBarber(ctx.catalog, barberId) : undefined;
  const isBackwards = Boolean(from && to) && parseClock(to!) <= parseClock(from!);
  const covered = (range.data ?? []).filter((item) => blockAppliesOn({ startDate: date, endDate, repeat }, parseISO(item.start.slice(0, 10))));
  const clashes = barberId && from && to && !isBackwards ? blockClashes(covered, barberId, parseClock(from), parseClock(to)) : 0;
  // De un solo día, las citas se mueven antes. En uno que se repite o que ya existe solo se avisa: siguen en la agenda.
  const isSingle = !block && repeat === "none" && endDate === date;
  const hours = barber ? workingHoursOn(barber, parseISO(date)) : [];
  const shift = hours.length ? { start: hours[0].start, end: hours[hours.length - 1].end } : null;
  const note = description.trim() || null;
  const isDirty = block
    ? barberId !== block.barberId || category !== block.category || repeat !== block.repeat || date !== block.startDate || endDate !== block.endDate || from !== block.startTime || to !== block.endTime || note !== (block.description || null)
    : Boolean(from || to || description);

  const pickStart = (next: string) => {
    setDate(next);
    // Uno de un día sigue siendo de un día; en los demás, el final nunca queda antes.
    if (endDate === date || endDate < next) setEndDate(next);
  };
  const pickRepeat = (next: BlockRepeat) => {
    setRepeat(next);
    // Repetir algo que acaba el mismo día no repite nada: se propone un año y se puede cambiar.
    if (next === "none") setEndDate(date);
    else if (endDate === date) setEndDate(dayKey(addYears(parseISO(date), 1)));
  };

  const save = async () => {
    if (!from || !to) return;
    try {
      const input = { barberId, category, repeat, startDate: date, endDate, startTime: from, endTime: to, description: note };
      const saved = block ? await update.mutateAsync({ id: block.id, input }) : await create.mutateAsync(input);
      agendaNotice(t(block ? "calendar.block.saved" : "calendar.block.created"), { description: saved.status === "pending" ? "Falta que la barbería lo apruebe." : barber?.name });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t(block ? "calendar.block.editTitle" : "calendar.block.title")}
      submitLabel={block ? "Guardar cambios" : t("calendar.block.title")}
      onSubmit={save}
      dirty={!isSaved && isDirty}
      pending={(create.isPending || update.isPending) && !isSaved}
      disabled={!barberId || !from || !to || !day || isBackwards || (isSingle && (clashes > 0 || !range.data)) || Boolean(offline) || (Boolean(block) && !isDirty)}
    >
      <PickerField
        field={{ eyebrow: t("calendar.block.barber"), value: barber?.name ?? "", placeholder: t("calendar.create.pickBarber"), imageUrl: barber?.avatarUrl, round: true, icon: barber ? undefined : "users", locked: Boolean(can.ownBarberId), lockedHint: "Bloqueas en tu columna" }}
        list={{ title: t("calendar.block.barber"), inSheet: true, options: barbers.map(({ id, name }) => ({ value: id, label: name })), value: barberId || null, onValueChange: (value) => setPicked(String(value)) }}
      />
      <Field label={t("calendar.block.category")}>
        <Select options={CATEGORIES.filter(({ value }) => !can.ownBarberId || value !== "business")} value={category} onValueChange={(value) => setCategory(value as BlockCategory)} />
      </Field>
      <Field label={t("calendar.block.repeat")}>
        <Select options={REPEATS} value={repeat} onValueChange={(value) => pickRepeat(value as BlockRepeat)} />
      </Field>
      <DatePicker label={t("calendar.block.startDate")} value={parseISO(date)} onValueChange={(next) => next && pickStart(dayKey(next))} />
      <DatePicker label={t("calendar.block.endDate")} value={parseISO(endDate)} onValueChange={(next) => next && setEndDate(dayKey(next))} minDate={parseISO(date)} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <TimePicker label={t("calendar.block.startTime")} value={from} onValueChange={setFrom} step={STEP_MINUTES} required />
        </View>
        <View className="flex-1">
          <TimePicker label="Hora de fin" value={to} onValueChange={setTo} step={STEP_MINUTES} min={from ? firstEnd(from) : undefined} error={isBackwards ? "Tiene que ser después de la hora de inicio." : undefined} required />
        </View>
      </View>
      {shift ? (
        <Button
          variant="outline"
          onPress={() => {
            setFrom(shift.start);
            setTo(shift.end);
          }}
        >
          {t("calendar.block.fullDay", { range: `${shift.start}–${shift.end}` })}
        </Button>
      ) : null}
      {/* Sin las citas de ese día no se sabe si el bloqueo cae encima de una. */}
      {error || range.error ? (
        <Alert
          tone="negative"
          title={describeError(error ?? range.error).title}
          action={
            <Button size="sm" variant="outline" onPress={() => void Promise.all([refetch(), range.refetch()])}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : null}
      {clashes > 0 ? <Alert tone="warning" title={isSingle ? t("calendar.block.clashes", { count: clashes }) : clashes === 1 ? "Hay 1 cita debajo. Sigue en la agenda: muévela si hace falta." : `Hay ${clashes} citas debajo. Siguen en la agenda: muévelas si hace falta.`} /> : null}
      <Field label={`${t("calendar.block.description")} (opcional)`}>
        <Input value={description} onChangeText={setDescription} testID="bloqueo-descripcion" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}

/** Cambiar un bloqueo que ya existe. */
export function EditBlockSheet({ id }: { id: string }) {
  const { data, error, refetch } = useCalendarBlocks();
  const block = data?.find((item) => item.id === id);
  if (block) return <BlockSheet date={block.startDate} block={block} />;
  if (!data && !error) return <InfoCardSkeleton rows={4} />;
  const missing = data ? { title: "No encontramos este bloqueo", description: "Puede que alguien lo haya quitado." } : describeError(error);
  return (
    <EmptyState
      icon="warning"
      title={missing.title}
      description={missing.description}
      action={
        <Button variant="outline" onPress={() => void refetch()}>
          Intentar de nuevo
        </Button>
      }
    />
  );
}
