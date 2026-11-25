import * as React from "react";
import { CalendarRange, Hand, ListFilter, Scissors, Search, ShieldAlert } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarList } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { InfoCard, Stat } from "@/features/team/teamShared";
import type { BarberStats } from "../historyModel";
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
}

/**
 * «Con quién se corta»: cada barbero que lo atendió (o al que pidió), con su parte de las visitas, cuántas veces lo
 * pidió por nombre y cuándo fue la última. Se busca por nombre y se ordena; tocar uno abre su detalle con ese cliente.
 */
export function JourneyBarbers({ stats, barbers, nameOf, showMoney, formatMoney, activeId, onFilter }: JourneyBarbersProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<Sort>("visits");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const visible = stats.filter((stat) => normalize(nameOf(stat.barberId) ?? "").includes(normalize(query.trim()))).sort(SORTERS[sort]);
  const open = stats.find((stat) => stat.barberId === openId) ?? null;

  return (
    <InfoCard title={t("book.v2.journey.barbers")} description={t("book.v2.explorer.barbersHint")}>
      <div className="flex flex-col gap-3" data-testid="journey-barbers">
        {stats.length > 3 && (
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
                  leading={<CustomerAvatar name={name} avatarUrl={avatarOf(stat.barberId)} />}
                  title={
                    <span className="flex items-center gap-2">
                      <span className="truncate">{name}</span>
                      {stat.isCurrent && <Badge variant="positive">{t("book.v2.explorer.current")}</Badge>}
                    </span>
                  }
                  description={
                    <span className="flex flex-col gap-1.5 pt-0.5">
                      <span>{[t("book.v2.explorer.visitsCount", { count: stat.completed }), stat.requested > 0 ? t("book.v2.explorer.requestedCount", { count: stat.requested }) : null].filter(Boolean).join(" · ")}</span>
                      <span role="img" aria-label={t("book.v2.explorer.share", { share: formatNumber(Math.round(stat.share * 100)) })} className="block h-1 w-full overflow-hidden rounded-full bg-muted">
                        <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${stat.share})` }} />
                      </span>
                    </span>
                  }
                  meta={stat.lastAt ? formatDate(new Date(stat.lastAt), { day: "numeric", month: "short" }) : "—"}
                  selected={activeId === stat.barberId}
                  onClick={() => setOpenId(stat.barberId)}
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

      {open && (
        <DrawerShell
          open
          onOpenChange={(next) => !next && setOpenId(null)}
          size="md"
          title={nameOf(open.barberId) ?? open.barberId}
          description={t("book.v2.explorer.barberDetailHint")}
          actions={
            <Button
              type="button"
              onClick={() => {
                onFilter(open.barberId);
                setOpenId(null);
              }}
              disabled={open.completed + open.cancelled + open.noShow === 0}
              data-testid="journey-barber-filter"
            >
              <ListFilter /> {t("book.v2.explorer.seeVisits")}
            </Button>
          }
        >
          <div className="flex flex-col gap-4" data-testid="journey-barber-detail">
            <DrawerSection icon={CalendarRange} tone="brand" title={t("book.v2.explorer.together")} hint={t("book.v2.explorer.togetherHint")}>
              <div className="grid grid-cols-2 gap-2">
                <Stat label={t("book.v2.explorer.statVisits")}>{`${formatNumber(open.completed)} · ${formatNumber(Math.round(open.share * 100))} %`}</Stat>
                <Stat label={t("book.v2.explorer.statRequested")}>{formatNumber(open.requested)}</Stat>
                <Stat label={t("book.v2.explorer.statFirst")}>{open.firstAt ? formatDate(new Date(open.firstAt), SHORT) : "—"}</Stat>
                <Stat label={t("book.v2.explorer.statLast")}>{open.lastAt ? formatDate(new Date(open.lastAt), SHORT) : "—"}</Stat>
                {showMoney && <Stat label={t("book.v2.explorer.statSpent")}>{formatMoney(open.spent)}</Stat>}
                {showMoney && <Stat label={t("book.v2.explorer.statTicket")}>{open.completed > 0 ? formatMoney(Math.round(open.spent / open.completed)) : "—"}</Stat>}
              </div>
            </DrawerSection>
            <DrawerSection icon={Scissors} tone="neutral" title={t("book.v2.explorer.servicesWith")} hint={t("book.v2.explorer.servicesWithHint")}>
              <BarList items={open.services.map((item) => ({ id: item.service, label: item.service, value: item.count }))} formatValue={formatNumber} emptyLabel={t("book.v2.explorer.noServices")} />
            </DrawerSection>
            {(open.covered > 0 || open.cancelled > 0 || open.noShow > 0) && (
              <DrawerSection icon={ShieldAlert} tone="warning" title={t("book.v2.explorer.misses")} hint={t("book.v2.explorer.missesHint")}>
                <ul className="flex flex-col gap-2 text-sm text-text-secondary">
                  {open.covered > 0 && (
                    <li className="flex items-center gap-2">
                      <Hand className="size-4 text-text-muted" aria-hidden /> {t("book.v2.explorer.coveredCount", { count: open.covered })}
                    </li>
                  )}
                  {open.cancelled > 0 && <li>{t("book.v2.explorer.cancelledCount", { count: open.cancelled })}</li>}
                  {open.noShow > 0 && <li>{t("book.v2.explorer.noShowCount", { count: open.noShow })}</li>}
                </ul>
              </DrawerSection>
            )}
          </div>
        </DrawerShell>
      )}
    </InfoCard>
  );
}
