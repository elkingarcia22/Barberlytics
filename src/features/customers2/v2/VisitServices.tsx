import * as React from "react";
import { ListFilter, Search } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { InfoCard, Stat } from "@/features/team/teamShared";
import type { BookBarber } from "../types";
import type { ServiceStats } from "../visitStats";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

interface VisitServicesProps {
  services: readonly ServiceStats[];
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  /** Filtra toda la pestaña por ese servicio. */
  onOnly: (service: string) => void;
}

/**
 * «Lo que pide»: sus servicios del periodo, con buscador; cada uno con su parte en una barra fina y, al tocarlo, su
 * detalle desplegado ahí mismo —cuántas veces, cuánto dejó, el ticket, la última vez y con qué barberos—.
 */
export function VisitServices({ services, barbers, nameOf, showMoney, formatMoney, onOnly }: VisitServicesProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [query, setQuery] = React.useState("");
  const visible = services.filter((item) => normalize(item.service).includes(normalize(query.trim())));
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;

  return (
    <InfoCard title={t("book.v2.visits.services")} description={t("book.v2.visits.servicesHint")}>
      <div className="flex flex-col gap-3" data-testid="visit-services">
        {services.length > 4 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("book.v2.visits.searchService")} aria-label={t("book.v2.visits.searchService")} className="pl-9" />
          </div>
        )}
        {visible.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-secondary">{services.length === 0 ? t("book.v2.visits.none") : t("book.v2.visits.noService")}</p>
        ) : (
          <Accordion type="single" collapsible className="gap-2">
            {visible.map((item) => (
              <AccordionItem key={item.service} value={item.service} className="rounded-xl border border-border/60 bg-surface px-4 transition-colors not-last:border-b hover:border-border data-open:border-primary/40 data-open:bg-surface-subtle/40">
                <AccordionTrigger className="items-center gap-3 py-3 font-body hover:no-underline">
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="truncate text-sm font-medium text-text-primary">{item.service}</span>
                    <span role="img" aria-label={t("book.v2.explorer.share", { share: formatNumber(Math.round(item.share * 100)) })} className="block h-1 w-full overflow-hidden rounded-full bg-muted">
                      <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${item.share})` }} />
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-xs font-normal">
                    <span className="text-sm font-semibold tabular-nums text-text-primary">{formatNumber(item.count)}</span>
                    {showMoney && <span className="tabular-nums text-text-muted">{formatMoney(item.total)}</span>}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="flex flex-col gap-4 border-t border-border/60 pt-4" data-testid="visit-service-detail">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <Stat label={t("book.v2.visits.share")}>{`${formatNumber(Math.round(item.share * 100))} %`}</Stat>
                      <Stat label={t("book.v2.visits.last")}>{formatDate(new Date(item.lastAt), SHORT)}</Stat>
                      {showMoney && <Stat label={t("book.v2.visits.spent")}>{formatMoney(item.total)}</Stat>}
                      {showMoney && <Stat label={t("customers.overview.avgTicket")}>{formatMoney(item.avgTicket)}</Stat>}
                    </div>
                    {item.barbers.length > 0 && (
                      <section aria-label={t("book.v2.visits.whoDoes")}>
                        <h5 className="mb-2 font-body text-xs font-medium text-text-muted">{t("book.v2.visits.whoDoes")}</h5>
                        <ul className="flex flex-wrap gap-2">
                          {item.barbers.map((barber) => {
                            const name = nameOf(barber.barberId) ?? barber.barberId;
                            return (
                              <li key={barber.barberId} className="flex items-center gap-2 rounded-full border border-border/60 py-1 pl-1 pr-3 text-xs">
                                <CustomerAvatar name={name} avatarUrl={avatarOf(barber.barberId)} size="sm" />
                                <span className="text-text-primary">{name}</span>
                                <span className="tabular-nums text-text-muted">{formatNumber(barber.count)}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    )}
                    <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onOnly(item.service)}>
                      <ListFilter /> {t("book.v2.visits.onlyThis")}
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </InfoCard>
  );
}
