import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Ban, BellRing, Cake, CalendarCheck, CalendarPlus, CircleCheck, HeartHandshake, Hourglass, PhoneCall, Repeat, Sparkles } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { PanelCard, PanelCardHead, PanelQuestion } from "@/components/panel";
import { SelectableRow } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useNextVisit } from "@/features/customers/rhythm";
import { useClientBrief, type BookClientBriefProps } from "../useClientBrief";
import type { NextActionId } from "../nextAction";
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
export function ProfileNextAction({ barbers, ...props }: BookClientBriefProps & { barbers: readonly BookBarber[] }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { next, actionTitle, hint } = useClientBrief(props);
  const { item } = props.detail;
  const style = ACTION_STYLE[next.id];
  // Seguimiento siempre se ve; «Agendar» genérico solo si no hay huecos que elegir (los huecos ya agendan).
  const followUp =
    next.cta === "followUp" && next.followUp ? (
      <Button variant="outline" className="self-start" onClick={() => navigate(`/clientes/seguimiento?motivo=${next.followUp}`)} data-testid="book-next-cta">
        {t("book.next.goFollowUp")} <ArrowRight />
      </Button>
    ) : null;
  const book =
    next.cta === "book" && !item.state.nextAppointment ? (
      <Button variant="outline" className="self-start" onClick={() => navigate(`/calendario?cliente=${item.id}`)} data-testid="book-next-cta">
        <CalendarPlus /> {t("book.next.book")}
      </Button>
    ) : null;

  return (
    <PanelCard testId="book-next-card" className="mx-0 border border-border/60 bg-surface bg-none p-card shadow-card sm:mx-0 sm:p-card">
      <div data-testid="book-next" data-action={next.id}>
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
      {followUp}
      {!item.state.nextAppointment && <SlotPicker customerId={item.id} from={item.state.condition?.expectedAt.slice(0, 10)} barbers={barbers} fallback={book} />}
    </PanelCard>
  );
}

/**
 * Los huecos reales con su barbero, a su hora de siempre, para elegir uno como en Crear cita; el botón de abajo dice
 * qué va a pasar con lo elegido. Sin huecos, queda la acción de siempre (`fallback`).
 */
function SlotPicker({ customerId, from, barbers, fallback }: { customerId: string; from?: string; barbers: readonly BookBarber[]; fallback: React.ReactNode }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const query = useNextVisit(customerId, from);
  const options = query.data?.suggestion?.options ?? [];
  const [picked, setPicked] = React.useState<string | null>(null);
  const chosen = options.find((option) => option.start === picked) ?? options[0] ?? null;
  if (query.isPending) return <Skeleton className="h-40 w-full rounded-xl" />;
  if (options.length === 0) return fallback ? <div className="flex flex-wrap gap-2">{fallback}</div> : null;
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const when = (iso: string) => `${formatDate(new Date(iso), DAY)}, ${formatDate(new Date(iso), TIME)}`;
  return (
    <PanelQuestion title={t("book.v2.next.slotsQuestion")}>
      <div role="radiogroup" aria-label={t("book.v2.next.slots")} className="flex flex-col gap-1 rounded-xl border border-input bg-surface p-1.5" data-testid="customer-next-visit">
        {options.map((option) => (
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
        ))}
      </div>
      <p className="text-xs text-text-muted">{t("customers.rhythm.slotsHint")}</p>
      {chosen && (
        <Button className="w-full" onClick={() => navigate(`/calendario?cliente=${customerId}&fecha=${chosen.start.slice(0, 10)}`)} data-testid="book-next-schedule">
          <CalendarPlus /> {t("book.v2.next.scheduleAt", { when: when(chosen.start), barber: chosen.barberName.split(" ")[0] })}
        </Button>
      )}
    </PanelQuestion>
  );
}
