import * as React from "react";
import { format, parseISO } from "date-fns";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { CalendarX2 } from "@/icons/glyphs/CalendarX2";
import { Palmtree } from "@/icons/glyphs/Palmtree";
import { Stethoscope } from "@/icons/glyphs/Stethoscope";
import { UserRound } from "@/icons/glyphs/UserRound";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { DateRangePicker } from "@/components/date";
import { AgendaWindow } from "../compact/AgendaWindow";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { Chip } from "@/components/ai-interaction";
import { SegmentedControl } from "@/components/selection";
import { useCompactViewport } from "@/components/action-rail";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { IconTile } from "@/components/utility/IconTile";
import { ABSENCE_KIND_KEYS, useAbsences, useRequestAbsence, type Absence, type AbsenceKind } from "@/features/team/workforce";
import { PersonAvatar } from "../calendarShared";
import { findBarber, type ModelContext } from "../calendarModel";
import { PanelQuestion, PanelSubpage } from "../appointmentPanel/bookingStyle";
import { useBlocksQuery } from "../queries";
import { BLOCK_CATEGORY_KEYS, type BlockOccurrence, type CalendarDay, type TimeBlock } from "../types";
import { daysOf, type TimeOffPreview } from "./timeOffModel";
import { usePlacedPreview } from "./usePlacedPreview";
import { BarberField } from "./BarberField";
import { BlockForm } from "./BlockForm";
import { AbsenceReview, BlockReview } from "./TimeOffReview";
import { PanelFooter } from "@/components/overlays";
import { TimeOffStatusBadge } from "./TimeOffStatusBadge";
import { toastError } from "@/lib/query";

/**
 * Las ausencias y los bloqueos del equipo en un panel junto a la agenda, con
 * un solo título y dos pestañas que no se van: «Lista» (lo pedido, con sus
 * filtros, y la revisión de cada una) y «Agregar» (vacaciones, incapacidad,
 * permiso o bloqueo). Lo elegido se abre debajo de las pestañas; no hay páginas
 * dentro de páginas. Lo que se arma se marca en la agenda.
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

type Kind = "all" | AbsenceKind | "block";
type Status = "pending" | "approved" | "all";
const KIND_ICON = { vacation: Palmtree, sick: Stethoscope, personal: UserRound } as const;
const KINDS: readonly Kind[] = ["all", "vacation", "sick", "personal", "block"];

export function TimeOffDrawer({ open, onOpenChange, onBack, ctx, branchId, focus = null, onOpenAppointment, onShowInCalendar, onDecided, date, day, canBlock = true, onPreview }: TimeOffDrawerProps) {
  const compact = useCompactViewport();
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const absencesQuery = useAbsences(branchId);
  const blocksQuery = useBlocksQuery(branchId, open);
  const [kind, setKind] = React.useState<Kind>("all");
  const [status, setStatus] = React.useState<Status>("pending");
  const reviewOf = (value: TimeOffFocus): ReviewFocus => (value && value.type !== "add" ? value : null);
  const [selected, setSelected] = React.useState<ReviewFocus>(reviewOf(focus));
  // «Agregar» es una página del panel: la lista y sus filtros se quedan atrás, con «Volver».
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
  const absences = (absencesQuery.data?.items ?? []).filter((item) => item.status !== "rejected" && item.endDate >= today);
  const pendingBlocks = (blocksQuery.data?.items ?? []).filter((block) => block.endDate >= today && (status === "all" || (status === "pending") === (block.status === "pending")));
  const shownAbsences = absences.filter((item) => (kind === "all" || kind === item.kind) && (status === "all" || item.status === status));
  const shownBlocks = kind === "all" || kind === "block" ? pendingBlocks.filter((block) => !block.id.startsWith("blk_abs_")) : [];
  const pendingCount = absences.filter((item) => item.status === "pending").length + (blocksQuery.data?.items ?? []).filter((block) => block.status === "pending").length;

  // Mientras llegan ausencias y bloqueos, el panel no dice «no hay pendientes»: muestra su silueta.
  const listLoading = absencesQuery.isLoading || blocksQuery.isLoading;

  const range = (startDate: string, endDate: string) => {
    const days = daysOf(startDate, endDate);
    return days.length === 1 ? format(days[0], "EEE d MMM", { locale: dateLocale }) : `${format(days[0], "EEE d MMM", { locale: dateLocale })} – ${format(days[days.length - 1], "EEE d MMM", { locale: dateLocale })} · ${t("calendar.timeOff.daysCount", { count: days.length })}`;
  };

  const changeTab = (tab: string) => {
    setSelected(null);
    setAdding(tab === "add" ? { type: "add" } : null);
  };

  const body = () => {
    if (adding) return <AddTimeOff key={adding.block?.id ?? `${adding.kind ?? ""}-${adding.barberId ?? ""}`} preset={adding} ctx={ctx} branchId={branchId} date={date} day={day} canBlock={canBlock} onDone={finishAdding} onPreview={preview} />;
    if (selected?.type === "absence") {
      const absence = (absencesQuery.data?.items ?? []).find((item) => item.id === selected.id);
      if (absence)
        return (
          <ReviewPage compact={compact} onBack={() => setSelected(null)}>
            <AbsenceReview absence={absence} absences={absencesQuery.data?.items ?? []} ctx={ctx} canDecide={canDecide} onOpenAppointment={onOpenAppointment} onShowInCalendar={onShowInCalendar && ((on) => onShowInCalendar({ type: "absence", id: absence.id }, on))} onDone={() => { setSelected(null); onDecided?.(); }} />
          </ReviewPage>
        );
    }
    if (selected?.type === "block") {
      const block = (blocksQuery.data?.items ?? []).find((item) => item.id === selected.id);
      if (block)
        return (
          <ReviewPage compact={compact} onBack={() => setSelected(null)}>
            <BlockReview block={block} ctx={ctx} canDecide={canDecide} onShowInCalendar={onShowInCalendar && (() => onShowInCalendar({ type: "block", id: block.id }, parseISO(block.startDate)))} onDone={() => { setSelected(null); onDecided?.(); }} />
          </ReviewPage>
        );
    }
    return (
      <div className="flex flex-col gap-4" data-testid="time-off">
        <div className="flex flex-col gap-3">
          <SegmentedControl
            fullWidth
            size="sm"
            ariaLabel={t("calendar.timeOff.show")}
            value={status}
            onChange={(value) => setStatus(value as Status)}
            options={[
              { value: "pending", label: t("calendar.timeOff.pending") },
              { value: "approved", label: t("calendar.timeOff.approvedShort") },
              { value: "all", label: t("calendar.timeOff.all") },
            ]}
          />
          <div className="flex flex-wrap gap-1.5">
            {KINDS.map((item) => (
              <Chip key={item} size="sm" label={item === "all" ? t("calendar.timeOff.all") : item === "block" ? t("calendar.timeOff.blocks") : t(ABSENCE_KIND_KEYS[item])} selected={kind === item} tone={kind === item ? "primary" : "default"} onClick={() => setKind(item)} />
            ))}
          </div>
        </div>
        {shownAbsences.length === 0 && shownBlocks.length === 0 ? (
          <EmptyState icon="calendar" title={t(status === "pending" ? "calendar.timeOff.emptyPending" : "calendar.timeOff.empty")} description={t("calendar.timeOff.emptyHint")} />
        ) : (
          <ListItemGroup records>
            {shownAbsences.map((item) => (
              <AbsenceRow key={item.id} absence={item} ctx={ctx} range={range(item.startDate, item.endDate)} onOpen={() => setSelected({ type: "absence", id: item.id })} />
            ))}
            {shownBlocks.map((block) => (
              <BlockRow key={block.id} block={block} ctx={ctx} range={range(block.startDate, block.endDate)} onOpen={() => setSelected({ type: "block", id: block.id })} />
            ))}
          </ListItemGroup>
        )}
      </div>
    );
  };

  // Abierta desde la agenda solo para llenar el formulario, en pantalla chica no hay a dónde cambiar.
  const tabs = !formOnly && !(compact && selected) && (
    <Tabs value={adding ? "add" : "list"} onValueChange={changeTab}>
      <TabsList variant="page" className="w-full">
        <TabsTrigger value="list" className="flex-1">{pendingCount > 0 ? t("calendar.timeOff.tabListCount", { count: pendingCount }) : t("calendar.timeOff.tabList")}</TabsTrigger>
        <TabsTrigger value="add" className="flex-1" data-testid="time-off-add">{t(adding?.block ? "calendar.timeOff.tabEdit" : "calendar.timeOff.add")}</TabsTrigger>
      </TabsList>
    </Tabs>
  );
  return (
    <AgendaWindow tabs={tabs || undefined} as={formOnly ? "form" : "page"} confirmDiscard={formOnly && changed} open={open} onOpenChange={(next) => (!next && onBack ? onBack() : onOpenChange(next))} size="lg" title={t(!formOnly ? "calendar.timeOff.title" : adding?.block ? "calendar.block.editTitle" : "calendar.compact.addTimeOff")} loading={listLoading && !adding}>
      <div className="flex flex-col gap-5" onInput={markChanged}>
        {body()}
      </div>
    </AgendaWindow>
  );
}

/** La revisión de una solicitud: en pantalla chica, su propia pantalla; en escritorio, debajo de las pestañas. */
function ReviewPage({ compact, onBack, children }: { compact: boolean; onBack: () => void; children: React.ReactNode }) {
  const t = useAppT();
  if (compact) return <PanelSubpage title={t("calendar.timeOff.review")} onBack={onBack}>{children}</PanelSubpage>;
  return (
    <div className="flex flex-col gap-3">
      <Button type="button" variant="ghost" size="sm" className="-ml-2 self-start" onClick={onBack}>
        <ArrowLeft /> {t("calendar.timeOff.backToList")}
      </Button>
      {children}
    </div>
  );
}

function AbsenceRow({ absence, ctx, range, onOpen }: { absence: Absence; ctx: ModelContext; range: string; onOpen: () => void }) {
  const t = useAppT();
  const Icon = KIND_ICON[absence.kind];
  const barber = findBarber(ctx.catalog, absence.memberId);
  return (
    <ListItem
      size="sm"
      onClick={onOpen}
      leading={<PersonAvatar name={absence.memberName} avatarUrl={barber?.avatarUrl} />}
      title={`${absence.memberName} · ${t(ABSENCE_KIND_KEYS[absence.kind])}`}
      description={
        <span className="flex items-center gap-1.5 max-lg:flex-wrap max-lg:whitespace-normal">
          <Icon className="size-3.5 max-lg:hidden" aria-hidden />
          <span className="first-letter:uppercase">{range}</span>
          {absence.affected.length > 0 && <span className="text-warning">· {t("calendar.timeOff.bookedShort", { count: absence.affected.length })}</span>}
        </span>
      }
      badge={<TimeOffStatusBadge status={absence.status} />}
      data-testid="time-off-row"
    />
  );
}

function BlockRow({ block, ctx, range, onOpen }: { block: TimeBlock; ctx: ModelContext; range: string; onOpen: () => void }) {
  const t = useAppT();
  const barber = findBarber(ctx.catalog, block.barberId);
  return (
    <ListItem
      size="sm"
      onClick={onOpen}
      leading={<IconTile size="sm" shape="circle" tone="neutral" icon={<CalendarX2 />} />}
      title={`${barber?.name ?? ""} · ${t(BLOCK_CATEGORY_KEYS[block.category])}`}
      description={<span className="first-letter:uppercase max-lg:whitespace-normal">{`${range} · ${block.startTime}–${block.endTime}`}</span>}
      badge={<TimeOffStatusBadge status={block.status === "pending" ? "pending" : "approved"} />}
      data-testid="time-off-block-row"
    />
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
