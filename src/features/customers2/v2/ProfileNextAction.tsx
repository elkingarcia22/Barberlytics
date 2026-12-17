import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Ban } from "@/icons/glyphs/Ban";
import { BellRing } from "@/icons/glyphs/BellRing";
import { Cake } from "@/icons/glyphs/Cake";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { CircleCheck } from "@/icons/glyphs/CircleCheck";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { MessageSquareWarning } from "@/icons/glyphs/MessageSquareWarning";
import { PhoneCall } from "@/icons/glyphs/PhoneCall";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { PanelCard, PanelCardHead, PanelQuestion } from "@/components/panel";
import { SelectableRow } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useNextVisit } from "@/features/customers/rhythm";
import { useAccess } from "@/features/access";
import { ComplaintDetails } from "../CaseComplaint";
import { useSatisfactionLine } from "../satisfaction/useSatisfactionLine";
import { useClientBrief, type BookClientBriefProps } from "../useClientBrief";
import { followUpLinkOf, type NextActionId } from "../nextAction";
import type { BookBarber } from "../types";

type Tone = "positive" | "warning" | "negative" | "info" | "brand";

/** Cada acción con su icono y su tono: verde si va bien, ámbar si hay que moverse, rojo si se pierde o no se atiende. */
const ACTION_STYLE: Readonly<Record<NextActionId, { icon: React.ReactNode; tone: Tone }>> = {
  blocked: { icon: <Ban />, tone: "negative" },
  firstVisit: { icon: <Sparkles />, tone: "brand" },
  confirm: { icon: <PhoneCall />, tone: "warning" },
  booked: { icon: <CalendarCheck />, tone: "positive" },
  birthday: { icon: <Cake />, tone: "brand" },
  remind: { icon: <BellRing />, tone: "warning" },
  second: { icon: <Repeat />, tone: "warning" },
  winBack: { icon: <HeartHandshake />, tone: "negative" },
  soon: { icon: <Hourglass />, tone: "info" },
  none: { icon: <CircleCheck />, tone: "positive" },
  wait: { icon: <Hourglass />, tone: "info" },
};

const COMPLAINT_STYLE: { icon: React.ReactNode; tone: Tone } = { icon: <MessageSquareWarning />, tone: "negative" };

const TONE_CLASS: Readonly<Record<Tone, string>> = {
  positive: "border-status-positive/40 bg-status-positive/10 text-status-positive",
  warning: "border-status-warning/40 bg-status-warning/15 text-status-warning",
  negative: "border-status-negative/40 bg-status-negative/10 text-status-negative",
  info: "border-status-info/40 bg-status-info/10 text-status-info",
  brand: "border-primary/40 bg-primary/15 text-primary",
};

const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

/**
 * «Lo que toca ahora» con el lenguaje del panel de la cita, en una tarjeta lisa como las demás del perfil (`PanelCard` sin el tinte) con la acción en grande, su
 * porqué y su icono; debajo, si no tiene cita, los huecos reales de su barbero para elegir uno (como en Crear cita) y
 * un botón que dice qué va a pasar: «Agendar mié 25, 1:00 p. m. con Valeria». La acción la decide una regla
 * (`nextAction.ts`), no la IA.
 */
export function ProfileNextAction({ barbers, compact = false, ...props }: BookClientBriefProps & { barbers: readonly BookBarber[]; /** En una franja: la acción a la izquierda y los huecos en fila a la derecha (arriba del Resumen). */ compact?: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const brief = useClientBrief(props);
  const { next } = brief;
  const { item } = props.detail;
  const access = useAccess();
  const { formatDate, formatNumber } = useLocale();
  // Una queja sin resolver va antes que cualquier otra cosa: se le llama por eso (la misma regla de Seguimiento).
  const { complaint } = useSatisfactionLine(item.id);
  const canOpenComplaint = access.role === "owner" || access.role === "admin";
  const actionTitle = complaint ? t("book.next.complaint") : brief.actionTitle;
  const hint = complaint ? t("book.next.complaintHint", { rating: formatNumber(complaint.rating), date: formatDate(new Date(complaint.answeredAt), DAY), barber: complaint.barberName }) : brief.hint;
  const style = complaint ? COMPLAINT_STYLE : ACTION_STYLE[next.id];
  const actionId = complaint ? "complaint" : next.id;
  // Seguimiento siempre se ve; «Agendar» genérico solo si no hay huecos que elegir (los huecos ya agendan).
  const link = !complaint && next.cta === "followUp" && next.followUp ? followUpLinkOf(next.followUp) : null;
  const followUp = link ? (
    <Button variant="outline" className="self-start" onClick={() => navigate(link.path)} data-testid="book-next-cta">
      {t(link.label)} <ArrowRight />
    </Button>
  ) : null;
  const book =
    (complaint || next.cta === "book") && !item.state.nextAppointment ? (
      <Button variant="outline" className="self-start" onClick={() => navigate(`/calendario?cliente=${item.id}`)} data-testid="book-next-cta">
        <CalendarPlus /> {complaint ? t("book.next.bookAnyway") : t("book.next.book")}
      </Button>
    ) : null;

  if (compact) {
    return (
      <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card" data-testid="book-next-card">
        <div className="flex min-w-0 items-center gap-3" data-testid="book-next" data-action={actionId}>
          <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl border [&>svg]:size-5", TONE_CLASS[style.tone])}>
            {style.icon}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs font-medium text-text-muted">{t("book.next.title")}</span>
            <span className="text-base font-semibold text-text-primary">{actionTitle}</span>
            <span className="text-xs text-text-secondary">{hint}</span>
          </div>
        </div>
        {complaint && <ComplaintDetails complaint={complaint} canOpen={canOpenComplaint} primary testId="book-next-complaint" />}
        {followUp}
        {complaint ? book : !item.state.nextAppointment && <SlotPicker compact customerId={item.id} from={item.state.condition?.expectedAt.slice(0, 10)} barbers={barbers} fallback={book} />}
      </section>
    );
  }

  return (
    <PanelCard testId="book-next-card" className="mx-0 border border-border/60 bg-surface bg-none p-card shadow-card sm:mx-0 sm:p-card">
      <div data-testid="book-next" data-action={actionId}>
        <PanelCardHead
          eyebrow={t("book.next.title")}
          title={actionTitle}
          lead={hint}
          aside={
            <span aria-hidden className={cn("flex size-12 items-center justify-center rounded-xl border [&>svg]:size-6", TONE_CLASS[style.tone])}>
              {style.icon}
            </span>
          }
        />
      </div>
      {complaint && <ComplaintDetails complaint={complaint} canOpen={canOpenComplaint} primary testId="book-next-complaint" />}
      {followUp}
      {/* Con una queja, agendar queda para después de la llamada: un botón secundario, sin huecos que compitan. */}
      {complaint ? book : !item.state.nextAppointment && <SlotPicker customerId={item.id} from={item.state.condition?.expectedAt.slice(0, 10)} barbers={barbers} fallback={book} />}
    </PanelCard>
  );
}

/** Los huecos que suele traer (tres), mientras llegan: el mismo marco del selector, con su pregunta y el botón. */
const SLOT_SKELETONS = 3;

function SlotPickerSkeleton({ compact }: { compact: boolean }) {
  const t = useAppT();
  if (compact)
    return (
      <LoadingRegion className="flex flex-col gap-3">
        <div className="grid min-w-0 grid-cols-1 gap-1 rounded-xl border border-input bg-surface p-1.5 md:grid-cols-3">
          {Array.from({ length: SLOT_SKELETONS }, (_, index) => (
            <Skeleton key={index} className="h-12 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-9 w-48 self-end rounded-lg" />
      </LoadingRegion>
    );
  return (
    <PanelQuestion title={t("book.v2.next.slotsQuestion")}>
      <LoadingRegion className="flex flex-col gap-3">
        <div className="rounded-xl border border-input bg-surface px-3">
          <SkeletonList rows={SLOT_SKELETONS} />
        </div>
        <Skeleton className="h-9 w-full rounded-lg" />
      </LoadingRegion>
    </PanelQuestion>
  );
}

/**
 * Los huecos reales con su barbero, a su hora de siempre, para elegir uno como en Crear cita; el botón de abajo dice
 * qué va a pasar con lo elegido. Sin huecos, queda la acción de siempre (`fallback`).
 */
function SlotPicker({ customerId, from, barbers, fallback, compact = false }: { customerId: string; from?: string; barbers: readonly BookBarber[]; fallback: React.ReactNode; compact?: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const query = useNextVisit(customerId, from);
  const options = query.data?.suggestion?.options ?? [];
  const [picked, setPicked] = React.useState<string | null>(null);
  const chosen = options.find((option) => option.start === picked) ?? options[0] ?? null;
  if (query.isPending) return <SlotPickerSkeleton compact={compact} />;
  if (options.length === 0) return fallback ? <div className="flex flex-wrap gap-2">{fallback}</div> : null;
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const when = (iso: string) => `${formatDate(new Date(iso), DAY)}, ${formatDate(new Date(iso), TIME)}`;
  const schedule = chosen && (
    <Button className={compact ? "shrink-0" : "w-full"} onClick={() => navigate(`/calendario?cliente=${customerId}&fecha=${chosen.start.slice(0, 10)}`)} data-testid="book-next-schedule">
      <CalendarPlus /> {t("book.v2.next.scheduleAt", { when: when(chosen.start), barber: chosen.barberName.split(" ")[0] })}
    </Button>
  );
  const rows = options.map((option) => (
    <SelectableRow
      key={option.start}
      role="radio"
      checked={chosen?.start === option.start}
      label={t("customers.rhythm.book", { when: when(option.start), barber: option.barberName })}
      leading={<CustomerAvatar name={option.barberName} avatarUrl={avatarOf(option.barberId)} />}
      onClick={() => setPicked(option.start)}
    >
      <span className="text-sm font-medium text-text-primary first-letter:uppercase">{when(option.start)}</span>
      <span className="text-xs text-text-muted">{option.barberName}</span>
    </SelectableRow>
  ));
  if (compact) {
    // Los huecos en fila, a lo ancho, y el botón debajo a la derecha: la franja crece poco hacia abajo.
    return (
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={t("book.v2.next.slots")} className="grid min-w-0 grid-cols-1 gap-1 rounded-xl border border-input bg-surface p-1.5 md:grid-cols-3" data-testid="customer-next-visit">
          {rows}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-text-muted">{t("customers.rhythm.slotsHint")}</p>
          {schedule}
        </div>
      </div>
    );
  }
  return (
    <PanelQuestion title={t("book.v2.next.slotsQuestion")}>
      <div role="radiogroup" aria-label={t("book.v2.next.slots")} className="flex flex-col gap-1 rounded-xl border border-input bg-surface p-1.5" data-testid="customer-next-visit">
        {rows}
      </div>
      <p className="text-xs text-text-muted">{t("customers.rhythm.slotsHint")}</p>
      {schedule}
    </PanelQuestion>
  );
}
