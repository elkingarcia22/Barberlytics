import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { Hand } from "@/icons/glyphs/Hand";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { Search } from "@/icons/glyphs/Search";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { BarList } from "@/components/charts";
import { SegmentedControl } from "@/components/selection";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { Stat } from "@/features/team/teamShared";
import type { BarberStats } from "../historyModel";
import { HistoryPane } from "./HistoryPane";
import type { BookBarber } from "../types";

type Sort = "visits" | "recent" | "requested";
const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

const SORTERS: Readonly<Record<Sort, (a: BarberStats, b: BarberStats) => number>> = {
  visits: (a, b) => b.completed - a.completed,
  recent: (a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""),
  requested: (a, b) => b.requested - a.requested || b.completed - a.completed,
};

interface JourneyBarbersProps {
  stats: readonly BarberStats[];
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  /** El barbero por el que se filtra el historial, para marcarlo en la lista. */
  activeId: string | null;
  /** Ver en el historial solo sus visitas con ese barbero (o `null` para quitar el filtro). */
  onFilter: (barberId: string | null) => void;
  /** Sin tarjeta propia: va como sub-pestaña de «Su historial». */
  bare?: boolean;
  /** Búsqueda que pone la barra de «Su historial»; con ella, el panel no trae la suya. */
  query?: string;
}

/**
 * «Con quién se corta»: cada barbero que lo atendió (o al que pidió), con su parte de las visitas, cuántas veces lo
 * pidió por nombre y cuándo fue la última. Se busca por nombre y se ordena; tocar uno abre su detalle con ese cliente
 * en un cajón.
 */
export function JourneyBarbers({ stats, barbers, nameOf, showMoney, formatMoney, activeId, onFilter, bare = false, query: outerQuery }: JourneyBarbersProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [ownQuery, setQuery] = React.useState("");
  const query = outerQuery ?? ownQuery;
  const [sort, setSort] = React.useState<Sort>("visits");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const open = stats.find((stat) => stat.barberId === openId) ?? null;
  const visible = stats.filter((stat) => normalize(nameOf(stat.barberId) ?? "").includes(normalize(query.trim()))).sort(SORTERS[sort]);

  return (
    <HistoryPane bare={bare} title={t("book.v2.journey.barbers")} description={t("book.v2.explorer.barbersHint")}>
      <div className="flex flex-col gap-3" data-testid="journey-barbers">
        {outerQuery === undefined && stats.length > 3 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("book.v2.explorer.searchBarber")} aria-label={t("book.v2.explorer.searchBarber")} className="pl-9" />
          </div>
        )}
        <SegmentedControl
          size="sm"
          fullWidth
          ariaLabel={t("book.v2.explorer.sortBy")}
          value={sort}
          onChange={(value) => setSort(value as Sort)}
          options={[
            { value: "visits", label: t("book.v2.explorer.sortVisits") },
            { value: "requested", label: t("book.v2.explorer.sortRequested") },
            { value: "recent", label: t("book.v2.explorer.sortRecent") },
          ]}
        />
        {visible.length === 0 ? (
          <p className="py-4 text-center text-sm text-text-secondary">{stats.length === 0 ? t("book.v2.journey.empty") : t("book.v2.explorer.noBarber")}</p>
        ) : (
          <ListItemGroup>
            {visible.map((stat) => {
              const name = nameOf(stat.barberId) ?? stat.barberId;
              return (
                <ListItem
                  key={stat.barberId}
                  data-testid={`journey-barber-${stat.barberId}`}
                  className={cn(activeId === stat.barberId && "border-primary/60")}
                  selected={openId === stat.barberId}
                  onClick={() => setOpenId(stat.barberId)}
                  leading={<CustomerAvatar name={name} avatarUrl={avatarOf(stat.barberId)} />}
                  title={
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate">{name}</span>
                      {stat.isCurrent && <Badge variant="positive">{t("book.v2.explorer.current")}</Badge>}
                    </span>
                  }
                  description={
                    <span className="flex flex-col gap-1.5">
                      <span className="truncate">{[t("book.v2.explorer.visitsCount", { count: stat.completed }), stat.requested > 0 ? t("book.v2.explorer.requestedCount", { count: stat.requested }) : null].filter(Boolean).join(" · ")}</span>
                      <span role="img" aria-label={t("book.v2.explorer.share", { share: formatNumber(Math.round(stat.share * 100)) })} className="block h-1 w-full overflow-hidden rounded-full bg-border-strong">
                        <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${stat.share})` }} />
                      </span>
                    </span>
                  }
                  meta={
                    <span className="flex items-center gap-3">
                      {stat.lastAt ? formatDate(new Date(stat.lastAt), { day: "numeric", month: "short" }) : "—"}
                      <ChevronRight className="size-4" aria-hidden />
                    </span>
                  }
                />
              );
            })}
          </ListItemGroup>
        )}
        {activeId && (
          <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => onFilter(null)}>
            <ListFilter /> {t("book.v2.explorer.clearBarber")}
          </Button>
        )}
      </div>
      <DrawerShell
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open ? (nameOf(open.barberId) ?? open.barberId) : ""}
        description={open ? t("book.v2.explorer.visitsCount", { count: open.completed }) : undefined}
        leading={open ? <CustomerAvatar name={nameOf(open.barberId) ?? open.barberId} avatarUrl={avatarOf(open.barberId)} /> : undefined}
        actions={
          open && open.completed + open.cancelled + open.noShow > 0 && (
            <Button
              type="button"
              onClick={() => {
                setOpenId(null);
                onFilter(open.barberId);
              }}
              data-testid="journey-barber-filter"
            >
              <ListFilter /> {t("book.v2.explorer.seeVisits")}
            </Button>
          )
        }
      >
        {open && <BarberDetail stat={open} showMoney={showMoney} formatMoney={formatMoney} />}
      </DrawerShell>
    </HistoryPane>
  );
}

/** Cómo le va al cliente con un barbero, en el cajón que abre su fila: juntos, lo que se hace con él y lo que no salió. */
function BarberDetail({ stat, showMoney, formatMoney }: { stat: BarberStats; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const misses = [
    stat.covered > 0 ? t("book.v2.explorer.coveredCount", { count: stat.covered }) : null,
    stat.cancelled > 0 ? t("book.v2.explorer.cancelledCount", { count: stat.cancelled }) : null,
    stat.noShow > 0 ? t("book.v2.explorer.noShowCount", { count: stat.noShow }) : null,
  ].filter((line): line is string => line !== null);
  return (
    <div className="flex flex-col gap-4" data-testid="journey-barber-detail">
      <div className="grid grid-cols-2 gap-2">
        <Stat label={t("book.v2.explorer.statRequested")}>{formatNumber(stat.requested)}</Stat>
        <Stat label={t("book.v2.explorer.statFirst")}>{stat.firstAt ? formatDate(new Date(stat.firstAt), SHORT) : "—"}</Stat>
        {showMoney && <Stat label={t("book.v2.explorer.statSpent")}>{formatMoney(stat.spent)}</Stat>}
        {showMoney && <Stat label={t("book.v2.explorer.statTicket")}>{stat.completed > 0 ? formatMoney(Math.round(stat.spent / stat.completed)) : "—"}</Stat>}
      </div>
      {stat.services.length > 0 && (
        <section aria-label={t("book.v2.explorer.servicesWith")}>
          <h5 className="mb-2 font-body text-xs font-medium text-text-muted">{t("book.v2.explorer.servicesWith")}</h5>
          <BarList items={stat.services.map((item) => ({ id: item.service, label: item.service, value: item.count }))} formatValue={formatNumber} emptyLabel={t("book.v2.explorer.noServices")} />
        </section>
      )}
      {misses.length > 0 && (
        <section aria-label={t("book.v2.explorer.misses")}>
          <h5 className="mb-2 font-body text-xs font-medium text-text-muted">{t("book.v2.explorer.misses")}</h5>
          <ul className="flex flex-col gap-1.5 text-sm text-text-secondary">
            {misses.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <Hand className="size-4 shrink-0 text-status-warning" aria-hidden /> {line}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
