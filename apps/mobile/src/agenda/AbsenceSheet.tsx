import { parseISO } from "date-fns";
import * as React from "react";

import { findBarber } from "@/features/calendar/calendarModel";
import { daysOf } from "@/features/calendar/timeOff/timeOffModel";
import { absenceKindSchema, type Absence, type AbsenceKind } from "@/features/team/absenceTypes";
import { describeError } from "@/lib/api/errors";
import { useRequestAbsence } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { DateRangePicker } from "~/vaho/date";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { SegmentedControl } from "~/vaho/selection";

import { agendaNotice } from "./agendaNotice";
import { ABSENCE_KIND } from "./timeOffText";
import { useAgendaDay } from "./useAgendaDay";

const KINDS = absenceKindSchema.options.map((value) => ({ value, label: ABSENCE_KIND[value].label }));

const savedText = (status: Absence["status"]) => t(status === "approved" ? "calendar.timeOff.addedApproved" : "calendar.timeOff.addedPending");

/** Pedir vacaciones, una incapacidad o un permiso. Quien gestiona al equipo elige de quién; los demás, lo suyo. */
export function AbsenceSheet({ date }: { date: string }) {
  const request = useRequestAbsence();
  const offline = useOfflineBlock("Pedir una ausencia");
  const { ctx, can, error, refetch } = useAgendaDay(date);
  const [kind, setKind] = React.useState<AbsenceKind>("vacation");
  const [picked, setPicked] = React.useState("");
  const [range, setRange] = React.useState<{ from?: Date; to?: Date } | undefined>(() => ({ from: parseISO(date), to: parseISO(date) }));
  const [note, setNote] = React.useState("");
  const [isTouched, setTouched] = React.useState(false);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const isPicking = can.canManageTimeOff && !can.ownBarberId;
  const memberId = can.ownBarberId ?? picked;
  const barbers = ctx?.catalog.barbers ?? [];
  const barber = ctx ? findBarber(ctx.catalog, memberId) : undefined;
  const start = range?.from ? dayKey(range.from) : "";
  const end = range?.from ? dayKey(range.to ?? range.from) : "";
  const count = start ? daysOf(start, end).length : 0;

  const save = async () => {
    const input = { kind, startDate: start, endDate: end, note: note.trim(), ...(isPicking ? { memberId } : {}) };
    try {
      const absence = await request.mutateAsync(input);
      agendaNotice(savedText(absence.status), { description: absence.memberName });
      setSaved(true);
    } catch (failure) {
      toastError(failure);
      throw failure;
    }
  };

  return (
    <FormSheet
      title="Pedir una ausencia"
      description={t(can.canManageTimeOff ? "calendar.timeOff.addHintManager" : "calendar.timeOff.addHint")}
      submitLabel={t("calendar.timeOff.save")}
      onSubmit={save}
      dirty={!isSaved && (isTouched || Boolean(picked || note))}
      pending={request.isPending && !isSaved}
      disabled={!start || (isPicking && !memberId) || Boolean(offline)}
    >
      <Field label={t("calendar.timeOff.what")}>
        <SegmentedControl
          aria-label={t("calendar.timeOff.what")}
          options={KINDS}
          value={kind}
          onValueChange={(value) => {
            setKind(value as AbsenceKind);
            setTouched(true);
          }}
        />
      </Field>
      {isPicking || barber ? (
        <PickerField
          field={{ eyebrow: t("calendar.timeOff.who"), value: barber?.name ?? "", placeholder: t("calendar.create.pickBarber"), imageUrl: barber?.avatarUrl, round: true, icon: barber ? undefined : "users", locked: !isPicking, lockedHint: t("calendar.timeOff.ownOnly"), testID: "ausencia-barbero" }}
          list={{ title: t("calendar.field.barber"), inSheet: true, options: barbers.map(({ id, name }) => ({ value: id, label: name })), value: memberId || null, onValueChange: (value) => setPicked(String(value)) }}
        />
      ) : null}
      <DateRangePicker
        variant="field"
        label={t("calendar.timeOff.when")}
        description={count ? t("calendar.timeOff.daysCount", { count }) : undefined}
        value={range ?? null}
        onValueChange={(next) => {
          setRange(next ?? undefined);
          setTouched(true);
        }}
      />
      <Field label={t("calendar.timeOff.note")}>
        <Input value={note} onChangeText={setNote} testID="ausencia-nota" />
      </Field>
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
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
