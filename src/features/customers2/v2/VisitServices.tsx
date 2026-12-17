import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { Search } from "@/icons/glyphs/Search";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { Stat } from "@/features/team/teamShared";
import { HistoryPane } from "./HistoryPane";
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
  /** Sin tarjeta propia: va como sub-pestaña de «Su historial». */
  bare?: boolean;
  /** Búsqueda que pone la barra de «Su historial»; con ella, el panel no trae la suya. */
  query?: string;
}

/**
 * «Lo que pide»: sus servicios del periodo, con buscador; cada uno con su parte en una barra fina y, al tocarlo, su
 * detalle en un cajón —qué parte, la última vez, cuánto dejó, el ticket y con qué barberos— con el filtro de la pestaña.
 */
export function VisitServices({ services, barbers, nameOf, showMoney, formatMoney, onOnly, bare = false, query: outerQuery }: VisitServicesProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [ownQuery, setQuery] = React.useState("");
  const query = outerQuery ?? ownQuery;
  const visible = services.filter((item) => normalize(item.service).includes(normalize(query.trim())));
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const [openService, setOpenService] = React.useState<string | null>(null);
  const open = services.find((item) => item.service === openService) ?? null;

  return (
    <HistoryPane bare={bare} title={t("book.v2.visits.services")} description={t("book.v2.visits.servicesHint")}>
      <div className="flex flex-col gap-3" data-testid="visit-services">
        {outerQuery === undefined && services.length > 4 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("book.v2.visits.searchService")} aria-label={t("book.v2.visits.searchService")} className="pl-9" />
          </div>
        )}
        {visible.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-secondary">{services.length === 0 ? t("book.v2.visits.none") : t("book.v2.visits.noService")}</p>
        ) : (
          <ListItemGroup>
            {visible.map((item) => (
              <ListItem
                key={item.service}
                data-testid={`visit-service-${item.service}`}
                selected={openService === item.service}
                onClick={() => setOpenService(item.service)}
                title={item.service}
                description={<ShareBar share={item.share} label={t("book.v2.explorer.share", { share: formatNumber(Math.round(item.share * 100)) })} />}
                meta={
                  <span className="flex items-center gap-3">
                    <span className="flex flex-col items-end">
                      <span className="text-sm font-semibold text-text-primary">{formatNumber(item.count)}</span>
                      {showMoney && <span>{formatMoney(item.total)}</span>}
                    </span>
                    <ChevronRight className="size-4" aria-hidden />
                  </span>
                }
              />
            ))}
          </ListItemGroup>
        )}
      </div>
      <DrawerShell
        open={open !== null}
        onOpenChange={(next) => !next && setOpenService(null)}
        title={open?.service ?? ""}
        description={open ? t("book.v2.visits.serviceDrawerHint", { count: open.count }) : undefined}
        actions={
          open && (
            <Button
              type="button"
              onClick={() => {
                setOpenService(null);
                onOnly(open.service);
              }}
            >
              <ListFilter /> {t("book.v2.visits.onlyThis")}
            </Button>
          )
        }
      >
        {open && (
          <div className="flex flex-col gap-4" data-testid="visit-service-detail">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t("book.v2.visits.share")}>{`${formatNumber(Math.round(open.share * 100))} %`}</Stat>
              <Stat label={t("book.v2.visits.last")}>{formatDate(new Date(open.lastAt), SHORT)}</Stat>
              {showMoney && <Stat label={t("book.v2.visits.spent")}>{formatMoney(open.total)}</Stat>}
              {showMoney && <Stat label={t("customers.overview.avgTicket")}>{formatMoney(open.avgTicket)}</Stat>}
            </div>
            {open.barbers.length > 0 && (
              <section aria-label={t("book.v2.visits.whoDoes")}>
                <h5 className="mb-2 font-body text-xs font-medium text-text-muted">{t("book.v2.visits.whoDoes")}</h5>
                <ListItemGroup>
                  {open.barbers.map((barber) => {
                    const name = nameOf(barber.barberId) ?? barber.barberId;
                    return <ListItem key={barber.barberId} size="sm" leading={<CustomerAvatar name={name} avatarUrl={avatarOf(barber.barberId)} size="sm" />} title={name} meta={t("book.v2.explorer.visitsCount", { count: barber.count })} />;
                  })}
                </ListItemGroup>
              </section>
            )}
          </div>
        )}
      </DrawerShell>
    </HistoryPane>
  );
}

/** La parte de sus visitas, como barra fina bajo el nombre. */
function ShareBar({ share, label }: { share: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-border-strong">
      <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${share})` }} />
    </span>
  );
}
