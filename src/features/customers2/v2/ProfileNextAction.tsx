import type * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Ban, BellRing, Cake, CalendarCheck, CalendarPlus, CircleCheck, HeartHandshake, Hourglass, PhoneCall, Repeat, Sparkles } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useNextVisit } from "@/features/customers/rhythm";
import { InfoCard } from "@/features/team/teamShared";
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
 * «Lo que toca ahora» en la ficha nueva, con el mismo lenguaje que «Lo que viene»: la acción destacada en un recuadro con
 * su icono y su tono, y —si no tiene cita— los huecos reales de su barbero como tarjetas que se tocan para agendarlo. La
 * acción la decide una regla (`nextAction.ts`), no la IA.
 */
export function ProfileNextAction({ barbers, ...props }: BookClientBriefProps & { barbers: readonly BookBarber[] }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { next, actionTitle, hint } = useClientBrief(props);
  const { item } = props.detail;
  const style = ACTION_STYLE[next.id];
  const cta =
    next.cta === "followUp" && next.followUp ? (
      <Button size="sm" variant="outline" onClick={() => navigate(`/clientes/seguimiento?motivo=${next.followUp}`)} data-testid="book-next-cta">
        {t("book.next.goFollowUp")} <ArrowRight />
      </Button>
    ) : next.cta === "book" ? (
      <Button size="sm" variant="outline" onClick={() => navigate(`/calendario?cliente=${item.id}`)} data-testid="book-next-cta">
        <CalendarPlus /> {t("book.next.book")}
      </Button>
    ) : null;

  return (
    <InfoCard title={t("book.next.title")} description={t("book.next.description")} actions={cta}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4 rounded-xl bg-surface-subtle p-4" data-testid="book-next" data-action={next.id}>
          <span aria-hidden className={cn("flex size-14 shrink-0 items-center justify-center rounded-xl border [&>svg]:size-6", TONE_CLASS[style.tone])}>
            {style.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-text-muted">{t("book.v2.next.label")}</p>
            <p className="text-base font-semibold text-text-primary">{actionTitle}</p>
            <p className="text-sm text-text-secondary">{hint}</p>
          </div>
        </div>
        {!item.state.nextAppointment && <SlotTiles customerId={item.id} from={item.state.condition?.expectedAt.slice(0, 10)} barbers={barbers} />}
      </div>
    </InfoCard>
  );
}

/** Los huecos reales con su barbero, a su hora de siempre, como tarjetas: día, hora grande y con quién. */
function SlotTiles({ customerId, from, barbers }: { customerId: string; from?: string; barbers: readonly BookBarber[] }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const query = useNextVisit(customerId, from);
  if (query.isPending) return <Skeleton className="h-24 w-full rounded-lg" />;
  const options = query.data?.suggestion?.options ?? [];
  if (options.length === 0) return null;
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  return (
    <section aria-labelledby="next-slots" data-testid="customer-next-visit">
      <h4 id="next-slots" className="mb-2 text-xs font-medium text-text-muted">
        {t("book.v2.next.slots")}
      </h4>
      <ul className="grid gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const start = new Date(option.start);
          return (
            <li key={option.start}>
              <Button
                variant="outline"
                className="flex h-auto w-full flex-col items-start gap-1 whitespace-normal rounded-lg p-3 text-left"
                onClick={() => navigate(`/calendario?cliente=${customerId}&fecha=${option.start.slice(0, 10)}`)}
                aria-label={t("customers.rhythm.book", { when: `${formatDate(start, DAY)} ${formatDate(start, TIME)}`, barber: option.barberName })}
              >
                <span className="text-xs font-medium text-text-muted first-letter:uppercase">{formatDate(start, DAY)}</span>
                <span className="text-lg font-semibold tabular-nums text-text-primary">{formatDate(start, TIME)}</span>
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-text-secondary">
                  <CustomerAvatar name={option.barberName} avatarUrl={avatarOf(option.barberId)} size="sm" />
                  <span className="truncate">{option.barberName}</span>
                </span>
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-text-muted">{t("customers.rhythm.slotsHint")}</p>
    </section>
  );
}
