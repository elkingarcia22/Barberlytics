import * as React from "react";
import { addDays, format, isSameDay } from "date-fns";
import { HandCoins } from "@/icons/glyphs/HandCoins";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { useRootFontScale } from "@/hooks/useRootFontScale";
import { AgendaWindow } from "./compact/AgendaWindow";
import { ThemaTabs } from "@/components/navigation";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { TaskCard } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { QueryBoundary } from "@/lib/query";
import { AppointmentStatusBadge, ClientAvatar } from "./calendarShared";
import { useOpenKey } from "./calendarFormat";
import { formatClock } from "@/components/scheduling";
import { useCompactViewport } from "@/components/action-rail";
import { appointmentRange, appointmentStart, findBarber, findClient, isUnpaid, servicesOf, servicesPrice, type ModelContext } from "./calendarModel";
import { useDayQuery } from "./queries";
import { FULL_CALENDAR_ACCESS, scopeDay } from "./calendarAccess";
import { PanelQuestion } from "./appointmentPanel/bookingStyle";
import type { Appointment } from "./types";
import { PeriodStepper } from "@/components/date";
import { PanelBox } from "@/components/panel";
import { capitalize } from "@/lib/utils";

/**
 * La lista de cobros, con la cara de «Crear cita»: la tarjeta teñida con lo que falta por cobrar del
 * día (y lo ya cobrado), el día que se cambia con flechas, las citas por cobrar o cobradas en
 * pestañas —cada una abre su cita— y un solo botón abajo: cobrar la primera que espera.
 */

export interface CollectionsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: string;
  ctx: ModelContext;
  initialDate: Date;
  onOpenAppointment: (appointment: Appointment, date: Date) => void;
  /** Cobrar sin pasar por el detalle. */
  onPay?: (appointment: Appointment) => void;
}

/** Desde aquí la letra se considera grande. */
const LARGE_TEXT = 1.15;

type Tab = "toCollect" | "paid";

export function CollectionsDrawer(props: CollectionsDrawerProps) {
  return <CollectionsPanel key={useOpenKey(props.open)} {...props} />;
}

function CollectionsPanel({ open, onOpenChange, branchId, ctx, initialDate, onOpenAppointment, onPay }: CollectionsDrawerProps) {
  const compact = useCompactViewport();
  const t = useAppT();
  const { locale } = useLocale();
  const [date, setDate] = React.useState(initialDate);
  const [tab, setTab] = React.useState<Tab>("toCollect");
  // Con la letra grande no caben el nombre y el botón: se cobra desde la cita, o de una en una con el botón de abajo.
  const largeText = useRootFontScale() >= LARGE_TEXT && compact;
  const query = useDayQuery(branchId, format(date, "yyyy-MM-dd"));
  const access = ctx.access ?? FULL_CALENDAR_ACCESS;
  // Quien vino sin ficha sale como «Cliente de paso», no con el nombre de relleno del catálogo.
  const nameOf = (item: Appointment) => {
    const client = findClient(ctx.catalog, item.clientId);
    if (item.guestName) return item.guestName;
    return client && client.type !== "walkin" ? client.name : t("calendar.walkInSale.walkInClient");
  };
  const amountOf = (item: Appointment) => item.payment?.total ?? servicesPrice(servicesOf(ctx.catalog, item));
  const dayLabel = isSameDay(date, ctx.now ?? new Date()) ? t("schedule.today") : capitalize(format(date, "EEEE d 'de' MMMM", { locale: calendarLocale(locale) }));

  return (
    <AgendaWindow as="page" open={open} onOpenChange={onOpenChange} size="lg" title={t("calendar.action.collections")}>
      <div data-testid="collections-drawer">
        <QueryBoundary query={query} skeleton="panel">
          {(fetched) => {
            // Un barbero cobra y repasa lo suyo; la lista de la sucursal es de quien opera el día.
            const day = scopeDay(fetched, access.ownBarberId);
            const unpaid = day.appointments.filter(isUnpaid);
            const paid = day.appointments.filter((item) => item.status === "paid");
            const items = tab === "toCollect" ? unpaid : paid;
            const toCollect = unpaid.reduce((sum, item) => sum + amountOf(item), 0);
            const collected = paid.reduce((sum, item) => sum + amountOf(item), 0);
            const total = tab === "toCollect" ? toCollect : collected;
            const [first] = unpaid;
            const firstName = first ? (findClient(ctx.catalog, first.clientId)?.type === "walkin" ? nameOf(first) : nameOf(first).split(" ")[0]) : "";
            return (
              <TaskCard
                testId="collections-cards"
                head={{
                  eyebrow: t("calendar.action.collections"),
                  title: unpaid.length === 0 ? t("calendar.collections.allPaid") : access.showTotals ? t("calendar.collections.headAmount", { amount: ctx.formatMoney(toCollect) }) : t("calendar.collections.headCount", { count: unpaid.length }),
                  lead: access.showTotals ? t("calendar.collections.leadTotals", { count: unpaid.length, paid: paid.length, amount: ctx.formatMoney(collected) }) : t("calendar.collections.leadCount", { count: unpaid.length, paid: paid.length }),
                }}
                summary={access.showTotals && items.length > 0 ? { label: t(tab === "toCollect" ? "calendar.collections.totalToCollect" : "calendar.collections.totalPaid"), value: ctx.formatMoney(total), testId: "collections-total" } : null}
                action={onPay && first ? { label: t("calendar.collections.payNext", { name: firstName, amount: ctx.formatMoney(amountOf(first)) }), icon: <HandCoins aria-hidden />, onClick: () => onPay(first), testId: "collections-pay-next" } : null}
              >
                <PanelQuestion title={t("calendar.collections.which")}>
                  <PanelBox className="min-h-16 justify-center">
                    <PeriodStepper variant="spread" className="w-full" caption={t("calendar.walkInSale.date")} label={dayLabel} onStep={(direction) => setDate((current) => addDays(current, direction))} previousLabel={t("calendar.prevDay")} nextLabel={t("calendar.nextDay")} />
                  </PanelBox>
                </PanelQuestion>

                <div className="flex flex-col gap-3">
                  <ThemaTabs
                    className="mb-0"
                    tabs={[
                      { id: "toCollect", label: t("calendar.collections.toCollect"), badge: unpaid.length, badgeTone: "warning" },
                      { id: "paid", label: t("calendar.collections.paid"), badge: paid.length, badgeTone: "positive" },
                    ]}
                    activeTabId={tab}
                    onTabChange={(id) => setTab(id as Tab)}
                  />
                  {items.length === 0 ? (
                    <EmptyState icon="task" title={t(tab === "toCollect" ? "calendar.collections.emptyToCollect" : "calendar.collections.emptyPaid")} />
                  ) : (
                    <ListItemGroup records>
                      {items.map((appointment) => {
                        const client = findClient(ctx.catalog, appointment.clientId);
                        const barber = findBarber(ctx.catalog, appointment.barberId);
                        const services = servicesOf(ctx.catalog, appointment);
                        const name = nameOf(appointment);
                        return (
                          <ListItem
                            key={appointment.id}
                            leading={<ClientAvatar client={client?.type === "walkin" || appointment.guestName ? undefined : client} name={name} />}
                            title={name}
                            description={`${compact ? `${ctx.formatMoney(amountOf(appointment))} · ${formatClock(appointmentStart(appointment), ctx.intl)}` : appointmentRange(appointment, ctx.intl)} · ${services.map((service) => service.name).join(" + ")}${barber ? ` · ${barber.name}` : ""}${appointment.guestName ? ` · ${t("calendar.guest.of", { name: client?.name ?? "" })}` : ""}`}
                            badge={<AppointmentStatusBadge status={appointment.status} />}
                            meta={compact ? undefined : <span className="font-semibold">{ctx.formatMoney(amountOf(appointment))}</span>}
                            actions={
                              onPay && isUnpaid(appointment) && !largeText ? (
                                <Button size="xs" variant="outline" onClick={() => onPay(appointment)} aria-label={`${t("calendar.step.pay")}: ${name}`} data-testid={`collections-pay-${appointment.id}`}>
                                  {t("calendar.step.pay")}
                                </Button>
                              ) : undefined
                            }
                            onClick={() => onOpenAppointment(appointment, date)}
                          />
                        );
                      })}
                    </ListItemGroup>
                  )}
                </div>

              </TaskCard>
            );
          }}
        </QueryBoundary>
      </div>
    </AgendaWindow>
  );
}
