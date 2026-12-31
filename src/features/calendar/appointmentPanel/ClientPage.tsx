import * as React from "react";
import { differenceInCalendarDays } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Stepper, ThemaTabs } from "@/components/navigation";
import { AppointmentNotesTab } from "../appointmentTabs/AppointmentNotesTab";
import { JOURNEY, type ModelContext } from "../calendarModel";
import { CLIENT_TYPE_KEYS } from "../types";
import { ActionButton, LoyaltyStrip } from "./PanelParts";
import { ConductSection } from "./ClientConduct";
import { LoyaltyFacts, UpcomingVisits, VisitGaps, VisitList } from "./ClientHistory";
import { lastVisitOf, useClientVisits } from "./clientVisits";
import type { ClientTab } from "./clientHighlightsModel";
import { NavRow } from "./bookingStyle";
import { LOYALTY_EVERY, type AppointmentModel } from "./useAppointmentModel";
import { PanelBox } from "@/components/panel";
import { cn } from "@/lib/utils";
import { Stat } from "@/components/layout";

/**
 * El cliente dentro del panel (la tarjeta de la cita está en `ClientField`):
 * la fila que resume quién es y lleva a su página. La página va en cuatro
 * pestañas, por lo que se pregunta: «Resumen» (membresía, si cumple, su
 * recorrido nuevo → VIP, lo que deja —solo el dueño—, contacto y la ficha completa), «Cuidado» (sus notas
 * por tipo —alergias y medicamentos incluidos— y la actitud reportada), «Visitas» (su ritmo, los
 * días entre visitas, las citas que vienen y todas las visitas) y «Fidelidad» (con qué barbero se
 * queda). Cada punto de «Sobre {nombre}» abre la suya.
 */

const LONG_DATE: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

/** La fila del cliente: tipo, visita de la membresía y ritmo; lleva a su página. */
export function ClientSummaryRow({ model, onOpen }: { model: AppointmentModel; onOpen: () => void }) {
  const t = useAppT();
  const { known } = model;
  if (!known) return null;
  const parts = [t("calendar.panel.client.membershipShort", { count: model.loyaltyProgress, total: LOYALTY_EVERY }), known.visitEveryDays ? t("calendar.client.every", { days: known.visitEveryDays }) : null].filter(Boolean);
  return (
    <NavRow
      leading={
        <ProgressRing size="md" value={model.loyaltyProgress} max={LOYALTY_EVERY} aria-label={t("calendar.panel.loyalty.count", { count: model.loyaltyProgress, total: LOYALTY_EVERY })}>
          <Text as="span" size="xs" weight="semibold" tabular>
            {model.loyaltyProgress}
          </Text>
        </ProgressRing>
      }
      title={t("calendar.panel.client.rowTitle", { type: t(CLIENT_TYPE_KEYS[known.type]) })}
      description={parts.join(" · ")}
      onClick={onOpen}
      testId="panel-client-row"
    />
  );
}

/** Un grupo de la página del cliente: su título y lo suyo en una tarjeta. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <Text size="sm" weight="medium">
        {title}
      </Text>
      {children}
    </section>
  );
}

/** Un dato con su rótulo. `verbatim` lo deja tal cual (una referencia no se pone en mayúscula). */
export function Fact({ label, value, verbatim = false }: { label: string; value: string; verbatim?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <Text size="sm" tone="secondary">
        {label}
      </Text>
      <Text size="sm" weight="medium" tabular className={cn("text-right", !verbatim && "first-letter:uppercase")}>
        {value}
      </Text>
    </div>
  );
}

export interface ClientPageContentProps {
  model: AppointmentModel;
  ctx: ModelContext;
  onOpenClient: (clientId: string) => void;
  /** Reportar su actitud: una página del panel. */
  onReportConduct: () => void;
  /** La pestaña con que abre (la del punto que se tocó en el resumen). */
  initialTab?: ClientTab;
}

const TABS: readonly ClientTab[] = ["summary", "care", "visits", "loyalty"];

export function ClientPageContent({ model, ctx, onOpenClient, onReportConduct, initialTab = "summary" }: ClientPageContentProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const [tab, setTab] = React.useState<ClientTab>(initialTab);
  const { known } = model;
  const visits = useClientVisits(known?.id);
  if (!known) return <Text tone="muted">{t("calendar.notes.walkIn")}</Text>;
  const today = ctx.now ?? new Date();
  const lastVisit = lastVisitOf(visits.appointments, model.lastVisit);
  const daysSince = lastVisit ? differenceInCalendarDays(today, lastVisit) : null;
  const careCount = model.conduct.length + model.critical.length;

  return (
    <div className="flex flex-col gap-5" data-testid="panel-client-page">
      <ThemaTabs
        className="mb-0"
        tabs={TABS.map((id) => ({ id, label: t(`calendar.panel.client.tab.${id}`), ...(id === "care" && careCount > 0 ? { badge: careCount, badgeTone: model.conduct.length > 0 ? ("negative" as const) : ("warning" as const) } : {}) }))}
        activeTabId={tab}
        onTabChange={(id) => setTab(id as ClientTab)}
      />

      {tab === "summary" && (
        <div className="flex flex-col gap-6" data-testid="panel-client-tab-summary">
          {/* La membresía ya trae su rótulo: sin título encima. */}
          <LoyaltyStrip model={model} />
          <Group title={t("calendar.panel.client.reliability")}>
            <div className="grid grid-cols-3 gap-2">
              <Stat label={t("calendar.panel.client.visits")}>{known.visits}</Stat>
              <Stat label={t("calendar.client.noShows")} tone={known.noShows > 0 ? "negative" : undefined}>{known.noShows}</Stat>
              <Stat label={t("calendar.client.cancelled")}>{known.cancellations}</Stat>
            </div>
          </Group>
          {/* Cuánto deja: solo lo ve el dueño. */}
          {(ctx.access?.canSeeClientMoney ?? true) && visits.customer && (
            <Group title={t("calendar.panel.client.moneyTitle")}>
              <div className="grid grid-cols-3 gap-2" data-testid="panel-client-money">
                <Stat label={t("calendar.panel.client.spent")}>{ctx.formatMoney(visits.customer.ltv)}</Stat>
                <Stat label={t("calendar.panel.client.avgTicket")}>{ctx.formatMoney(visits.customer.stats.avgTicket)}</Stat>
                <Stat label={t("calendar.panel.client.avgTip")}>{ctx.formatMoney(visits.customer.stats.avgTip)}</Stat>
              </div>
            </Group>
          )}
          <Group title={t("calendar.panel.client.journey")}>
            <Stepper size="sm" aria-label={t("calendar.panel.client.journey")} current={Math.max(0, JOURNEY.indexOf(known.type))} steps={JOURNEY.map((type) => ({ id: type, label: t(CLIENT_TYPE_KEYS[type]) }))} />
          </Group>
          {model.phone && (
            <Group title={t("calendar.panel.client.contact")}>
              <PanelBox className="gap-0 px-4 py-2">
                <div className="flex items-center justify-between gap-4 py-1.5">
                  <span className="flex min-w-0 flex-col">
                    <Text size="sm" tone="secondary" tabular>
                      {known.phone}
                    </Text>
                    <Text size="ui" tone="muted" truncate>
                      {model.email || t("calendar.panel.write.noEmail")}
                    </Text>
                  </span>
                  <span className="flex shrink-0 gap-1">
                    <ActionButton model={model} action="call" variant="ghost" size="sm" iconOnly />
                    <ActionButton model={model} action="message" variant="ghost" size="sm" iconOnly />
                  </span>
                </div>
              </PanelBox>
            </Group>
          )}
          <Button variant="outline" onClick={() => onOpenClient(known.id)}>
            {t("calendar.client.openProfile")}
          </Button>
        </div>
      )}

      {tab === "care" && (
        <div className="flex flex-col gap-6" data-testid="panel-client-tab-care">
          {/* Sin avisos encima: alergias y medicamentos ya son notas aquí (por tipo) y la actitud va en su sección; repetirlos era leer lo mismo dos veces. */}
          <AppointmentNotesTab client={known} />
          <Group title={t("calendar.conduct.title")}>
            <ConductSection model={model} onReport={onReportConduct} />
          </Group>
        </div>
      )}

      {tab === "visits" && (
        <div className="flex flex-col gap-6" data-testid="panel-client-tab-visits">
          <Group title={t("calendar.panel.client.rhythmTitle")}>
            <PanelBox className="gap-0 px-4 py-2">
              <Fact label={t("calendar.panel.client.comesEvery")} value={known.visitEveryDays ? t("calendar.client.every", { days: known.visitEveryDays }) : t("calendar.client.noRhythm")} />
              <Fact label={t("calendar.client.lastVisit")} value={lastVisit ? `${formatDate(lastVisit, LONG_DATE)}${daysSince !== null ? ` · ${t("calendar.panel.client.lastValue", { days: daysSince })}` : ""}` : "—"} />
              <Fact label={t("calendar.panel.client.nextVisit")} value={model.nextVisit ? formatDate(model.nextVisit, LONG_DATE) : "—"} />
              <div className="pb-2">
                <VisitGaps appointments={visits.appointments} />
              </div>
            </PanelBox>
          </Group>
          <UpcomingVisits appointments={visits.appointments} currentId={model.appointment.id} intl={ctx.intl} />
          <Group title={t("calendar.panel.client.visitsTitle")}>
            <VisitList ctx={ctx} appointments={visits.appointments} isLoading={visits.isLoading} isError={visits.isError} />
          </Group>
        </div>
      )}

      {tab === "loyalty" && (
        <div className="flex flex-col gap-6" data-testid="panel-client-tab-loyalty">
          <Group title={t("calendar.panel.client.loyaltyTitle")}>
            <LoyaltyFacts model={model} ctx={ctx} appointments={visits.appointments} />
          </Group>
        </div>
      )}
    </div>
  );
}
