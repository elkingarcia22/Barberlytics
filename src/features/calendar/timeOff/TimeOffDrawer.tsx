import * as React from "react";
import { format, parseISO } from "date-fns";
import { ThemaIcon } from "@/icons";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { DateRangePicker } from "@/components/date";
import { AgendaWindow } from "../compact/AgendaWindow";
import { SegmentedControl } from "@/components/selection";
import { useCompactViewport } from "@/components/action-rail";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ABSENCE_KIND_KEYS, useAbsences, useRequestAbsence, type AbsenceKind } from "@/features/team/workforce";
import type { ModelContext } from "../calendarModel";
import { PanelQuestion, PanelSubpage } from "../appointmentPanel/bookingStyle";
import { useBlocksQuery } from "../queries";
import type { BlockOccurrence, CalendarDay, TimeBlock } from "../types";
import { daysOf, type TimeOffPreview } from "./timeOffModel";
import { usePlacedPreview } from "./usePlacedPreview";
import { BarberField } from "./BarberField";
import { BlockForm } from "./BlockForm";
import { TimeOffList } from "./TimeOffList";
import { NO_FILTERS, timeOffRows, type TimeOffFilters, type TimeOffStatusTab } from "./timeOffFilters";
import { AbsenceReview, BlockReview } from "./TimeOffReview";
import { PanelFooter } from "@/components/overlays";
import { toastError } from "@/lib/query";

/**
 * Las ausencias y los bloqueos del equipo en un panel junto a la agenda. Se abre
 * en la lista —por aprobar, aprobadas o todas, con sus filtros— y al pie «Agregar»
 * (vacaciones, incapacidad, permiso o bloqueo). Agregar y revisar son páginas del
 * mismo panel, con «Atrás» a la lista. Lo que se arma se marca en la agenda.
 */

type AddKind = AbsenceKind | "block";

/** Abrir «Agregar» ya puesto: el tipo, de quién, o el bloqueo que se edita (desde la columna del barbero o la agenda). */
export interface TimeOffAdd {
  type: "add";
  kind?: AddKind;
  barberId?: string | null;
  block?: TimeBlock;
  /** De una serie, a qué días va el cambio. */
  occurrence?: BlockOccurrence;
  /** El hueco que se tocó: ahí empieza el bloqueo nuevo. */
  start?: Date;
}

/** Con qué se abre el panel: la revisión de una ausencia o un bloqueo, o la página «Agregar». */
export type TimeOffFocus = { type: "absence" | "block"; id: string } | TimeOffAdd | null;
type ReviewFocus = { type: "absence" | "block"; id: string } | null;

export interface TimeOffDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Salir sin guardar. Sin esto, cierra. */
  onBack?: () => void;
  ctx: ModelContext;
  branchId: string;
  /** Abrir directamente la revisión de una (desde la agenda). */
  focus?: TimeOffFocus;
  /** Ir a una cita afectada (a moverla). */
  onOpenAppointment: (date: Date, id: string) => void;
  /** Ponerla sola en la rejilla, en su primer día («Ver en el calendario»). */
  onShowInCalendar?: (focus: { type: "absence" | "block"; id: string }, on: Date) => void;
  /** Al aprobar o rechazar: la agenda deja de mostrar solo esa y vuelve a la normalidad. */
  onDecided?: () => void;
  /** El día que se mira en la agenda y su agenda: de ahí salen la fecha de un bloqueo nuevo y sus choques. */
  date: Date;
  day?: CalendarDay;
  /** Si quien mira puede crear bloqueos (el barbero de comisión, no). */
  canBlock?: boolean;
  /** Lo que se está agregando, para marcarlo en la agenda e ir a su día. */
  onPreview?: (preview: TimeOffPreview | null) => void;
}

export function TimeOffDrawer({ open, onOpenChange, onBack, ctx, branchId, focus = null, onOpenAppointment, onShowInCalendar, onDecided, date, day, canBlock = true, onPreview }: TimeOffDrawerProps) {
  const compact = useCompactViewport();
  const t = useAppT();
  const absencesQuery = useAbsences(branchId);
  const blocksQuery = useBlocksQuery(branchId, open);
  // Viven aquí para que sigan puestos al volver de una revisión.
  const [filters, setFilters] = React.useState<TimeOffFilters>(NO_FILTERS);
  const [status, setStatus] = React.useState<TimeOffStatusTab>("pending");
  const reviewOf = (value: TimeOffFocus): ReviewFocus => (value && value.type !== "add" ? value : null);
  const [selected, setSelected] = React.useState<ReviewFocus>(reviewOf(focus));
  // «Agregar» es una página del panel: la lista y sus filtros se quedan atrás, con «Atrás».
  const [adding, setAdding] = React.useState<TimeOffAdd | null>(focus?.type === "add" ? focus : null);
  const canDecide = ctx.access?.canDecideTimeOff ?? true;
  // Abierta ya en «Agregar» (bloquear un rato): en pantalla chica es solo el formulario, y al terminar vuelve a la agenda.
  const formOnly = compact && adding !== null && adding === focus;
  const { preview, changed, markChanged, reset } = usePlacedPreview(onPreview);
  const finishAdding = () => (formOnly ? onOpenChange(false) : setAdding(null));
  // Lo que pidieron desde la agenda manda al abrir.
  const [lastFocus, setLastFocus] = React.useState(focus);
  if (focus !== lastFocus) {
    setLastFocus(focus);
    reset();
    setSelected(reviewOf(focus));
    setAdding(focus?.type === "add" ? focus : null);
  }

  const today = format(ctx.now ?? new Date(), "yyyy-MM-dd");
  const rows = timeOffRows(absencesQuery.data?.items ?? [], blocksQuery.data?.items ?? [], today);

  // Mientras llegan ausencias y bloqueos, el panel no dice «no hay pendientes»: muestra su silueta.
  const listLoading = absencesQuery.isLoading || blocksQuery.isLoading;

  const addLabel = t(canBlock ? "calendar.timeOff.addAny" : "calendar.timeOff.addAbsence");
  const addTitle = adding?.block ? t("calendar.block.editTitle") : addLabel;

  const body = () => {
    if (adding) {
      const form = <AddTimeOff key={adding.block?.id ?? `${adding.kind ?? ""}-${adding.barberId ?? ""}`} preset={adding} ctx={ctx} branchId={branchId} date={date} day={day} canBlock={canBlock} onDone={finishAdding} onPreview={preview} />;
      return formOnly ? form : <PanelSubpage title={addTitle} onBack={() => setAdding(null)}>{form}</PanelSubpage>;
    }
    if (selected?.type === "absence") {
      const absence = (absencesQuery.data?.items ?? []).find((item) => item.id === selected.id);
      if (absence)
        return (
          <PanelSubpage title={t("calendar.timeOff.review")} onBack={() => setSelected(null)}>
            <AbsenceReview absence={absence} absences={absencesQuery.data?.items ?? []} ctx={ctx} canDecide={canDecide} onOpenAppointment={onOpenAppointment} onShowInCalendar={onShowInCalendar && ((on) => onShowInCalendar({ type: "absence", id: absence.id }, on))} onDone={() => { setSelected(null); onDecided?.(); }} />
          </PanelSubpage>
        );
    }
    if (selected?.type === "block") {
      const block = (blocksQuery.data?.items ?? []).find((item) => item.id === selected.id);
      if (block)
        return (
          <PanelSubpage title={t("calendar.timeOff.review")} onBack={() => setSelected(null)}>
            <BlockReview block={block} ctx={ctx} canDecide={canDecide} onShowInCalendar={onShowInCalendar && (() => onShowInCalendar({ type: "block", id: block.id }, parseISO(block.startDate)))} onDone={() => { setSelected(null); onDecided?.(); }} />
          </PanelSubpage>
        );
    }
    return (
      <>
        <TimeOffList rows={rows} today={today} ctx={ctx} status={status} onStatusChange={setStatus} filters={filters} onFiltersChange={setFilters} onOpen={({ type, id }) => setSelected({ type, id })} />
        <PanelFooter>
          <Button size="lg" className="w-full" onClick={() => setAdding({ type: "add" })} data-testid="time-off-add">
            <ThemaIcon name="plus" />
            {addLabel}
          </Button>
        </PanelFooter>
      </>
    );
  };

  return (
    <AgendaWindow pageInBar as={formOnly ? "form" : "page"} confirmDiscard={formOnly && changed} open={open} onOpenChange={(next) => (!next && onBack ? onBack() : onOpenChange(next))} size="lg" title={formOnly ? addTitle : t("calendar.timeOff.title")} loading={listLoading && !adding}>
      <div className="flex flex-col gap-5" onInput={markChanged}>
        {body()}
      </div>
    </AgendaWindow>
  );
}

/**
 * La página «Agregar»: qué es (vacaciones, incapacidad, permiso o bloqueo) y
 * su formulario. Lo que se arma se marca en la agenda (`onPreview`).
 */
function AddTimeOff({ preset, ctx, branchId, date, day, canBlock, onDone, onPreview }: { preset: TimeOffAdd; ctx: ModelContext; branchId: string; date: Date; day?: CalendarDay; canBlock: boolean; onDone: () => void; onPreview?: (preview: TimeOffPreview | null) => void }) {
  const t = useAppT();
  const [kind, setKind] = React.useState<AddKind>(preset.block ? "block" : (preset.kind ?? "vacation"));
  const kinds: AddKind[] = ["vacation", "sick", "personal", ...(canBlock ? (["block"] as const) : [])];
  const ownId = ctx.access?.ownBarberId ?? null;
  const barberId = ownId ?? preset.barberId ?? null;
  return (
    <div className="flex flex-col gap-5" data-testid="time-off-add-page">
      {/* Editando un bloqueo ya no se cambia de tipo. */}
      {!preset.block && <SegmentedControl fullWidth size="sm" value={kind} onChange={(value) => setKind(value as AddKind)} options={kinds.map((item) => ({ value: item, label: item === "block" ? t("calendar.timeOff.kindBlock") : t(ABSENCE_KIND_KEYS[item]) }))} ariaLabel={t("calendar.timeOff.what")} />}
      {kind === "block" ? (
        <BlockForm barbers={ctx.catalog.barbers} initialBarberId={barberId} date={date} day={day} ownOnly={Boolean(ownId)} block={preset.block ?? null} occurrence={preset.occurrence} start={preset.start} onDone={onDone} onPreview={onPreview} />
      ) : (
        <AbsenceForm ctx={ctx} branchId={branchId} kind={kind} initialMemberId={barberId} date={date} onDone={onDone} onPreview={onPreview} />
      )}
    </div>
  );
}

/** Vacaciones, una incapacidad o un permiso: de quién (quien gestiona elige), desde y hasta, y una nota. */
function AbsenceForm({ ctx, branchId, kind, initialMemberId, date, onDone, onPreview }: { ctx: ModelContext; branchId: string; kind: AbsenceKind; initialMemberId: string | null; date: Date; onDone: () => void; onPreview?: (preview: TimeOffPreview | null) => void }) {
  const t = useAppT();
  const request = useRequestAbsence();
  const manages = ctx.access?.canManageTimeOff ?? true;
  const ownId = ctx.access?.ownBarberId ?? null;
  const [memberId, setMemberId] = React.useState(ownId ?? initialMemberId ?? ctx.catalog.barbers[0]?.id ?? "");
  const [range, setRange] = React.useState<{ from?: Date; to?: Date } | undefined>(() => ({ from: date, to: date }));
  const [note, setNote] = React.useState("");
  const ready = Boolean(range?.from) && Boolean(memberId);
  const startKey = range?.from ? format(range.from, "yyyy-MM-dd") : "";
  const endKey = range?.from ? format(range.to ?? range.from, "yyyy-MM-dd") : "";
  const label = t(ABSENCE_KIND_KEYS[kind]);

  // Mientras se arma, la agenda la marca en su sitio y se va a su primer día.
  React.useEffect(() => {
    if (!onPreview) return;
    onPreview(memberId && startKey ? { barberId: memberId, label, startDate: startKey, endDate: endKey } : null);
  }, [onPreview, memberId, label, startKey, endKey]);
  React.useEffect(() => () => onPreview?.(null), [onPreview]);

  const submit = () => {
    if (!startKey) return;
    request.mutate(
      { branchId, kind, startDate: startKey, endDate: endKey, note: note.trim(), ...(manages ? { memberId } : {}) },
      {
        onSuccess: () => {
          toast.success(t(manages ? "calendar.timeOff.addedApproved" : "calendar.timeOff.addedPending"));
          onDone();
        },
        onError: toastError,
      }
    );
  };
  const days = startKey ? daysOf(startKey, endKey).length : 0;
  return (
    <div className="flex flex-col gap-5" data-testid="time-off-absence-form">
      <BarberField barbers={ctx.catalog.barbers} value={memberId} onChange={setMemberId} locked={!manages || Boolean(ownId)} lockedHint={t("calendar.timeOff.ownOnly")} testId="time-off-who" />
      <PanelQuestion title={t("calendar.timeOff.when")} aside={days > 0 ? <Text size="ui" tone="muted" tabular>{t("calendar.timeOff.daysCount", { count: days })}</Text> : undefined}>
        <DateRangePicker value={range ?? null} onChange={setRange} placeholder={t("calendar.timeOff.whenPlaceholder")} />
      </PanelQuestion>
      <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("calendar.timeOff.note")} aria-label={t("calendar.timeOff.note")} />
      <Text size="ui" tone="muted">
        {t(manages ? "calendar.timeOff.addHintManager" : "calendar.timeOff.addHint")}
      </Text>
      <PanelFooter>
        <Button size="lg" className="w-full" disabled={!ready || request.isPending} onClick={submit} data-testid="time-off-save">
          {t("calendar.timeOff.saveKind", { kind: label.toLowerCase() })}
        </Button>
      </PanelFooter>
    </div>
  );
}
