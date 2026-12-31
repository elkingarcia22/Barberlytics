import { format, parseISO } from "date-fns";
import { useAppT } from "@/app/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { PanelQuestion } from "@/components/panel";
import { Text } from "@/components/typography";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Absence } from "@/features/team/workforce";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { clockLabel } from "../calendarFormat";
import { findClient, servicesOf, type ModelContext } from "../calendarModel";
import { ClientAvatar } from "../calendarShared";
import { dayWeightOf } from "../dayWeight";
import { DayWeightBadge } from "../DayWeightBadge";
import type { DayRhythm } from "../types";
import { isShortHanded, type DayCoverage } from "./timeOffModel";

/**
 * Los días que pide una ausencia, uno por fila: si suele ser pesado, cuántas
 * citas hay que mover y cómo queda el equipo. Las citas salen al tocar el día,
 * de a un día, para decidir sin recorrerlas todas; tocar una la abre para moverla.
 */

export interface TimeOffDaysProps {
  coverage: readonly DayCoverage[];
  affected: Absence["affected"];
  ctx: ModelContext;
  rhythm?: DayRhythm;
  onOpenAppointment: (date: Date, id: string) => void;
}

const ROW = "flex min-w-0 flex-1 items-center gap-3";

export function TimeOffDays({ coverage, affected, ctx, rhythm, onOpenAppointment }: TimeOffDaysProps) {
  const t = useAppT();
  const { locale, current } = useLocale();
  const dateLocale = calendarLocale(locale);
  const days = coverage.map((day) => ({ day, key: format(day.date, "yyyy-MM-dd") })).map((item) => ({ ...item, items: affected.filter((booked) => booked.start.slice(0, 10) === item.key) }));

  const team = (day: DayCoverage) => {
    if (!day.works) return t("calendar.timeOff.notWorking");
    const working = t("calendar.timeOff.available", { count: day.available, total: day.scheduled });
    if (day.alsoOff.length === 0) return working;
    const names = day.alsoOff.map((item) => (item.pending ? `${item.name} (${t("calendar.timeOff.pendingLower")})` : item.name)).join(", ");
    return `${working} · ${t("calendar.timeOff.alsoOff", { names })}`;
  };
  const row = (day: DayCoverage, count: number) => (
    <span className={ROW}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <Text as="span" size="sm" weight="medium" tone={day.works ? undefined : "muted"} className="first-letter:uppercase">
            {format(day.date, "EEEE d", { locale: dateLocale })}
          </Text>
          {day.works && <DayWeightBadge weight={dayWeightOf(rhythm, day.date)} />}
        </span>
        <Text as="span" size="ui" tone={day.works && isShortHanded(day) ? "warning" : "muted"} className="font-normal">
          {team(day)}
        </Text>
      </span>
      {day.works && (
        <Text as="span" size="sm" tone={count > 0 ? undefined : "muted"} tabular className="shrink-0 font-normal">
          {t("calendar.timeOff.dayBooked", { count })}
        </Text>
      )}
    </span>
  );

  return (
    <PanelQuestion
      title={t("calendar.timeOff.dayByDay")}
      aside={
        <Text size="sm" weight="medium" tone={affected.length > 0 ? "warning" : "muted"} tabular data-testid="time-off-to-move">
          {affected.length > 0 ? t("calendar.timeOff.toMove", { count: affected.length }) : t("calendar.timeOff.nothingToMove")}
        </Text>
      }
    >
      <Accordion type="single" collapsible defaultValue={days.length === 1 ? days[0].key : undefined} className="rounded-2xl border border-border" data-testid="time-off-coverage">
        {days.map(({ day, key, items }) =>
          items.length === 0 ? (
            <div key={key} className={cn(ROW, "min-h-14 border-b border-border/60 py-2.5 pl-4 pr-11 last:border-b-0")}>
              {row(day, 0)}
            </div>
          ) : (
            <AccordionItem key={key} value={key}>
              <AccordionTrigger className="min-h-14 items-center gap-3 px-4 font-sans hover:no-underline" data-testid="time-off-day">
                {row(day, items.length)}
              </AccordionTrigger>
              <AccordionContent className="px-1 pb-1">
                <ListItemGroup plain className="gap-0 rounded-none border-0 bg-transparent">
                  {items.map((item) => {
                    const client = item.clientId ? findClient(ctx.catalog, item.clientId) : undefined;
                    const services = servicesOf(ctx.catalog, { serviceIds: item.serviceIds ?? [] }).map((service) => service.name).join(" + ");
                    return (
                      <ListItem
                        key={item.id}
                        size="sm"
                        className="bg-transparent lg:rounded-xl"
                        leading={<ClientAvatar client={client} name={item.client} size="sm" />}
                        title={item.client || t("calendar.clientType.walkin")}
                        description={[clockLabel(format(parseISO(item.start), "HH:mm"), current.intl), services].filter(Boolean).join(" · ")}
                        onClick={() => onOpenAppointment(parseISO(item.start), item.id)}
                        data-testid="time-off-affected"
                      />
                    );
                  })}
                </ListItemGroup>
              </AccordionContent>
            </AccordionItem>
          )
        )}
      </Accordion>
      {affected.length > 0 && (
        <Text size="ui" tone="muted">
          {t("calendar.timeOff.moveHint")}
        </Text>
      )}
    </PanelQuestion>
  );
}
