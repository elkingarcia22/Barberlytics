import * as React from "react";

import { blockClashes, findBarber } from "@/features/calendar/calendarModel";
import { minutesToTime } from "@/components/date/timeUtils";
import { parseClock } from "@/components/scheduling/scheduleUtils";
import { BLOCK_CATEGORY_KEYS, blockCategorySchema, type BlockCategory } from "@/features/calendar/types";
import { parseISO } from "date-fns";
import { describeError } from "@/lib/api/errors";
import { dayKey, useCreateBlock } from "~/data/calendar";
import { t } from "~/i18n";
import { DatePicker, TimePicker } from "~/vaho/date";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input } from "~/vaho/forms";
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

/** Un rato en el que el barbero no atiende: un almuerzo, una reunión. Los que se repiten se crean en la web. */
export function BlockSheet({ date: initialDate, barberId: initialBarber }: { date: string; barberId?: string }) {
  const create = useCreateBlock();
  const offline = useOfflineBlock("Bloquear un rato");
  const [date, setDate] = React.useState(initialDate);
  const { ctx, day, can, error, refetch } = useAgendaDay(date);
  const [picked, setPicked] = React.useState(initialBarber ?? "");
  const barberId = can.ownBarberId ?? picked;
  const [category, setCategory] = React.useState<BlockCategory>("lunch");
  const [from, setFrom] = React.useState<string | null>(null);
  const [to, setTo] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const barbers = ctx?.catalog.barbers ?? [];
  const barber = ctx ? findBarber(ctx.catalog, barberId) : undefined;
  const isBackwards = Boolean(from && to) && parseClock(to!) <= parseClock(from!);
  const clashes = day && barberId && from && to && !isBackwards ? blockClashes(day.appointments, barberId, parseClock(from), parseClock(to)) : 0;

  const save = async () => {
    if (!from || !to) return;
    try {
      const block = await create.mutateAsync({ barberId, category, repeat: "none", startDate: date, endDate: date, startTime: from, endTime: to, description: description.trim() || null });
      agendaNotice(t("calendar.block.created"), { description: block.status === "pending" ? "Falta que la barbería lo apruebe." : barber?.name });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("calendar.block.title")}
      description={t("calendar.block.hint")}
      submitLabel={t("calendar.block.title")}
      onSubmit={save}
      dirty={!isSaved && Boolean(from || to || description)}
      pending={create.isPending && !isSaved}
      disabled={!barberId || !from || !to || !day || isBackwards || clashes > 0 || Boolean(offline)}
    >
      <PickerField
        field={{ eyebrow: t("calendar.block.barber"), value: barber?.name ?? "", placeholder: t("calendar.create.pickBarber"), imageUrl: barber?.avatarUrl, round: true, icon: barber ? undefined : "users", locked: Boolean(can.ownBarberId), lockedHint: "Bloqueas en tu columna" }}
        list={{ title: t("calendar.block.barber"), inSheet: true, options: barbers.map(({ id, name }) => ({ value: id, label: name })), value: barberId || null, onChange: (value) => setPicked(String(value)) }}
      />
      <Field label={t("calendar.block.category")}>
        <Select options={CATEGORIES} value={category} onValueChange={(value) => setCategory(value as BlockCategory)} />
      </Field>
      <DatePicker label={t("calendar.detail.edit.date")} value={parseISO(date)} onChange={(next) => next && setDate(dayKey(next))} />
      <TimePicker label={t("calendar.block.startTime")} value={from} onChange={setFrom} step={STEP_MINUTES} required />
      <TimePicker label="Hora de fin" value={to} onChange={setTo} step={STEP_MINUTES} min={from ? firstEnd(from) : undefined} error={isBackwards ? "Tiene que ser después de la hora de inicio." : undefined} required />
      {/* Sin las citas de ese día no se sabe si el bloqueo cae encima de una. */}
      {error ? (
        <Alert
          tone="negative"
          title={describeError(error).title}
          action={
            <Button size="sm" variant="outline" onPress={() => void refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : null}
      {clashes > 0 ? <Alert tone="warning" title={t("calendar.block.clashes", { count: clashes })} /> : null}
      <Field label={`${t("calendar.block.description")} (opcional)`}>
        <Input value={description} onChangeText={setDescription} testID="bloqueo-descripcion" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
