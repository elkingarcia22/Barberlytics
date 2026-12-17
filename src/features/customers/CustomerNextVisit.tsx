import { useNavigate } from "react-router";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Button } from "@/components/ui/button";
import { LoadingRegion } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import { InfoCard } from "@/features/team/teamShared";
import { useNextVisit } from "./rhythm";

const DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "short" };
/** Los huecos que suele traer, como botones a lo ancho. */
const SLOT_PLACEHOLDERS = ["w-full", "w-11/12", "w-4/5"] as const;
const SLOT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

/**
 * Cuándo le toca volver según su frecuencia, y los huecos reales con su barbero (a su hora de
 * siempre) para agendarle en un toque cuando llama o pasa por la caja.
 */
export function CustomerNextVisit({ customerId, slotsOnly = false, from }: { customerId: string; /** Solo los huecos: la fecha que le toca la dice otra tarjeta (la de Clientes 2 sale del motor). */ slotsOnly?: boolean; /** Desde cuándo buscar huecos (AAAA-MM-DD). */ from?: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const query = useNextVisit(customerId, from);
  if (query.isPending)
    return (
      <InfoCard title={slotsOnly ? t("customers.rhythm.slotsTitle") : t("customers.rhythm.title")}>
        <LoadingRegion className="flex flex-col gap-2">
          {!slotsOnly && <Skeleton className="mb-1 h-5 w-1/2" />}
          {SLOT_PLACEHOLDERS.map((width) => (
            <Skeleton key={width} className={cn("h-9 rounded-lg", width)} />
          ))}
        </LoadingRegion>
      </InfoCard>
    );
  const suggestion = query.data?.suggestion;
  if (!suggestion) return null;
  const due = formatDate(new Date(`${suggestion.dueDate}T12:00:00`), DAY);
  const slots = (
    <div className="flex flex-col gap-2">
      {suggestion.options.map((option) => (
        <Button key={option.start} variant="outline" size="sm" className="justify-start" onClick={() => navigate(`/calendario?cliente=${customerId}&fecha=${option.start.slice(0, 10)}`)}>
          <CalendarClock /> {t("customers.rhythm.book", { when: formatDate(new Date(option.start), SLOT), barber: option.barberName })}
        </Button>
      ))}
    </div>
  );

  return (
    <InfoCard title={slotsOnly ? t("customers.rhythm.slotsTitle") : t("customers.rhythm.title")} description={slotsOnly ? t("customers.rhythm.slotsHint") : t("customers.rhythm.hint", { days: suggestion.everyDays })}>
      <div className="space-y-3" data-testid="customer-next-visit">
        {!slotsOnly && (
          <Text weight="semibold" className={suggestion.isOverdue ? "text-status-warning" : undefined}>
            {t(suggestion.isOverdue ? "customers.rhythm.overdue" : "customers.rhythm.due", { date: due })}
          </Text>
        )}
        {slots}
      </div>
    </InfoCard>
  );
}
