import * as React from "react";
import { format } from "date-fns";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { calendarLocale } from "@/components/date/calendarLocale";
import { DatePicker, TimePicker } from "@/components/date";
import { Field } from "@/components/forms";
import { formatClock } from "@/components/scheduling";
import { Text } from "@/components/typography";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/overlays";
import { FormDrawer, PageActions } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { DividedRowsSkeleton } from "../teamShared";
import { useOpenKey } from "@/features/calendar/calendarFormat";
import { useClosureImpact, useClosuresQuery, useRemoveClosure, useSaveClosure, useSetHoliday } from "../queries";
import type { ClosureInput, OwnClosure } from "../types";
import { FIRST_SHIFT_HOUR, STEP_MINUTES, minutesOf } from "./shiftEditing";
import { InfoCard } from "@/components/layout";
import { useCompactViewport } from "@/lib/viewport";

/**
 * La pestaña «Festivos y cierres» (docs/WORK_HOURS_RESEARCH.md, P1): los festivos del país de la sede
 * con un interruptor «Cerramos» (por defecto se trabaja) y los cierres propios —el día entero o con
 * horario reducido—, con las citas que quedarían fuera antes de guardar. Un cierre recorta el turno
 * de todo el equipo de la sede y le avisa a cada uno.
 */

export interface ClosuresViewProps {
  branchId: string;
  /** Dueño o administrador: los demás lo ven. */
  manages: boolean;
  today: Date;
}


export function ClosuresView({ branchId, manages, today }: ClosuresViewProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const { locale, current } = useLocale();
  const dateLocale = calendarLocale(locale);
  const [year, setYear] = React.useState(today.getFullYear());
  const closures = useClosuresQuery(branchId, year);
  const setHoliday = useSetHoliday();
  const removeClosure = useRemoveClosure();
  /** El cierre que se va a quitar: se confirma antes. */
  const [removing, setRemoving] = React.useState<{ id: string; date: string } | null>(null);
  /** El formulario: vacío para agregar o con el cierre que se edita (se conserva mientras la hoja se despide). */
  const [form, setForm] = React.useState<{ open: boolean; closure: OwnClosure | null }>({ open: false, closure: null });
  const formKey = useOpenKey(form.open);
  const adding = form.open && form.closure === null;
  const openForm = (closure: OwnClosure | null) => setForm({ open: true, closure });
  const closeForm = () => setForm((current) => ({ ...current, open: false }));
  const todayKey = format(today, "yyyy-MM-dd");
  const longDate = (date: string) => format(new Date(`${date}T00:00:00`), "EEE d 'de' MMM", { locale: dateLocale });
  const clock = (value: string) => formatClock(new Date(2000, 0, 1, Math.floor(minutesOf(value) / 60), minutesOf(value) % 60), current.intl);
  const fail = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });
  const data = closures.data;

  const yearPicker = (
    <Select value={String(year)} onValueChange={(value) => setYear(Number(value))}>
      <SelectTrigger size="sm" className="w-auto" aria-label={t("hours.closures.year")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[today.getFullYear(), today.getFullYear() + 1].map((option) => (
          <SelectItem key={option} value={String(option)}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="flex flex-col gap-section" data-testid="schedule-closures">
      <InfoCard title={data ? t("hours.closures.holidays", { country: data.country }) : t("hours.tab.closures")} description={t("hours.closures.holidaysHint")} actions={yearPicker}>
        {closures.isLoading || !data ? (
          <DividedRowsSkeleton rows={6} trailing="switch" />
        ) : data.holidays.length === 0 ? (
          <Text size="sm" tone="muted">
            {t("hours.closures.noCountry", { country: data.country })}
          </Text>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {data.holidays.map((holiday) => (
              <li key={holiday.date} className={cn("flex items-center justify-between gap-3 py-2.5", holiday.date < todayKey && "opacity-60")}>
                <span className="flex min-w-0 flex-col">
                  <Text as="span" size="sm" weight="medium">
                    {holiday.name}
                  </Text>
                  <Text as="span" size="ui" tone="muted" className="first-letter:uppercase">
                    {longDate(holiday.date)}
                  </Text>
                </span>
                <label className="flex shrink-0 items-center gap-2">
                  <Text as="span" size="ui" tone="secondary">
                    {t("hours.closures.closes")}
                  </Text>
                  <Switch
                    checked={holiday.closed}
                    disabled={!manages || setHoliday.isPending}
                    aria-label={`${t("hours.closures.closes")}: ${holiday.name}`}
                    onCheckedChange={(closed) =>
                      setHoliday.mutate(
                        { branchId, date: holiday.date, closed },
                        { onSuccess: () => toast.success(t(closed ? "hours.closures.closedDone" : "hours.closures.openDone", { name: holiday.name })), onError: fail }
                      )
                    }
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
      </InfoCard>

      <InfoCard
        title={t("hours.closures.own")}
        description={t("hours.closures.ownHint")}
        actions={
          manages &&
          (compact ? (
            <PageActions isBlocked={form.open || removing !== null} actions={[{ id: "add-closure", label: t("hours.closures.add"), icon: <Plus />, primary: true, onSelect: () => openForm(null) }]} />
          ) : !form.open && (
            <Button size="sm" variant="outline" onClick={() => openForm(null)} data-testid="closure-add">
              <Plus /> {t("hours.closures.add")}
            </Button>
          ))
        }
      >
        <div className="flex flex-col gap-4">
          {adding && !compact && <ClosureForm branchId={branchId} today={today} clock={clock} onDone={closeForm} />}
          {closures.isPending ? (
            <DividedRowsSkeleton rows={2} trailing={manages ? "button" : "none"} />
          ) : (data?.closures ?? []).length === 0 ? (
            (compact || !adding) && (
              <Text size="sm" tone="muted">
                {t("hours.closures.emptyOwn")}
              </Text>
            )
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {(data?.closures ?? []).map((closure) => !compact && form.open && form.closure?.id === closure.id ? (
                <li key={closure.id} className="py-2.5">
                  <ClosureForm closure={closure} branchId={branchId} today={today} clock={clock} onDone={closeForm} />
                </li>
              ) : (
                <li key={closure.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex min-w-0 flex-col">
                    <Text as="span" size="sm" weight="medium">
                      {closure.name}
                    </Text>
                    <Text as="span" size="ui" tone="muted" className="first-letter:uppercase">
                      {`${longDate(closure.date)} · ${closure.open ? t("hours.closures.reducedLabel", { from: clock(closure.open.start), to: clock(closure.open.end) }) : t("hours.closures.fullLabel")}`}
                    </Text>
                  </span>
                  {manages && (
                    <span className="flex shrink-0 items-center gap-2">
                      <Button variant="outline" size="icon-sm" aria-label={t("hours.closures.edit", { date: longDate(closure.date) })} onClick={() => openForm(closure)} data-testid={`closure-edit-${closure.id}`}>
                        <Pencil />
                      </Button>
                      <Button variant="destructive" size="icon-sm" aria-label={t("hours.closures.remove", { date: longDate(closure.date) })} onClick={() => setRemoving({ id: closure.id, date: closure.date })}>
                        <Trash2 />
                      </Button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </InfoCard>
      {/* En el teléfono lo que se llena es una hoja: en medio de la lista, el teclado la taparía. */}
      {compact && <ClosureForm key={formKey} sheetOpen={form.open} closure={form.closure} branchId={branchId} today={today} clock={clock} onDone={closeForm} />}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="destructive"
        title={t("hours.closures.removeTitle", { date: removing ? longDate(removing.date) : "" })}
        description={t("hours.closures.removeHint")}
        confirmLabel={t("action.delete")}
        cancelLabel={t("common.cancel")}
        loading={removeClosure.isPending}
        onConfirm={() => removing && removeClosure.mutate(removing.id, { onSuccess: () => toast.success(t("hours.closures.removed")), onError: fail, onSettled: () => setRemoving(null) })}
      />
    </div>
  );
}

/** Agregar o cambiar un cierre: el día, el motivo y si cierra todo el día o abre menos horas; antes de guardar, las citas que quedarían fuera. */
function ClosureForm({ sheetOpen, closure = null, branchId, today, clock, onDone }: { /** En el teléfono es una hoja completa: dice si está abierta. */ sheetOpen?: boolean; /** El que se edita; sin él, se agrega uno. */ closure?: OwnClosure | null; branchId: string; today: Date; clock: (value: string) => string; onDone: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const saveClosure = useSaveClosure();
  const [date, setDate] = React.useState<Date | null>(closure ? new Date(`${closure.date}T00:00:00`) : null);
  const [name, setName] = React.useState(closure?.name ?? "");
  const [fullDay, setFullDay] = React.useState(closure ? closure.open === null : true);
  const [open, setOpen] = React.useState(closure?.open ?? { start: "09:00", end: "13:00" });
  const reducedInvalid = !fullDay && minutesOf(open.end) <= minutesOf(open.start);
  const input: ClosureInput | null = date && !reducedInvalid ? { branchId, date: format(date, "yyyy-MM-dd"), name: name.trim() || t("hours.closures.own"), open: fullDay ? null : open } : null;
  const deferred = React.useDeferredValue(input);
  const impact = useClosureImpact(deferred);
  const affected = impact.data?.items ?? [];

  const saveLabel = affected.length > 0 ? t("hours.editor.saveAnyway") : t("hours.closures.save");
  const save = () => {
    if (!input) return;
    saveClosure.mutate({ id: closure?.id, input }, {
      onSuccess: () => {
        toast.success(t("hours.closures.saved"));
        onDone();
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });
  };

  const fields = (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker label={t("hours.closures.date")} value={date} onChange={(next) => setDate(next ?? null)} minDate={today} locale={locale} />
        <Field label={t("hours.closures.name")}>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("hours.closures.namePlaceholder")} data-testid="closure-name" />
        </Field>
      </div>
      <label className="flex items-center justify-between gap-3">
        <Text as="span" size="sm">
          {t("hours.closures.fullDay")}
        </Text>
        <Switch checked={fullDay} onCheckedChange={setFullDay} data-testid="closure-full-day" />
      </label>
      {!fullDay && (
        <div className="grid grid-cols-2 gap-3">
          {(["start", "end"] as const).map((edge) => (
            <Field key={edge} label={t(edge === "start" ? "hours.closures.opens" : "hours.closures.closesAt")} error={edge === "end" && reducedInvalid ? t("hours.editor.problem.endBeforeStart") : undefined}>
              <TimePicker min={FIRST_SHIFT_HOUR} step={STEP_MINUTES} value={open[edge]} onChange={(value) => setOpen((current) => ({ ...current, [edge]: value }))} />
            </Field>
          ))}
        </div>
      )}
      {affected.length > 0 && (
        <Alert variant="warning" data-testid="closure-impact">
          <TriangleAlert />
          <AlertTitle>{t("hours.closures.impactTitle", { count: affected.length })}</AlertTitle>
          <AlertDescription>
            <span className="block">{t("hours.editor.impactHint")}</span>
            <ul className="mt-2 flex flex-col gap-1">
              {affected.slice(0, 8).map((item) => (
                <li key={item.id} className="text-text-primary">
                  {`${clock(item.start.slice(11, 16))} · ${item.clientName} · ${item.barberName ?? ""}`}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </>
  );

  if (sheetOpen !== undefined)
    return (
      <FormDrawer open={sheetOpen} onClose={onDone} title={t(closure ? "hours.closures.editTitle" : "hours.closures.add")} submitLabel={saveLabel} disabled={!input} pending={saveClosure.isPending} onSubmit={save} testId="closure-form" submitTestId="closure-save">
        {fields}
      </FormDrawer>
    );
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-subtle p-4" data-testid="closure-form">
      {fields}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button disabled={!input || saveClosure.isPending} onClick={save} data-testid="closure-save">
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
