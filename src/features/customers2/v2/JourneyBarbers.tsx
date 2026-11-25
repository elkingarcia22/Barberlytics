import * as React from "react";
import { Hand, ListFilter, Search } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { BarList } from "@/components/charts";
import { SegmentedControl } from "@/components/selection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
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
 * pidió por nombre y cuándo fue la última. Se busca por nombre y se ordena; tocar uno despliega su detalle con ese
 * cliente, ahí mismo.
 */
export function JourneyBarbers({ stats, barbers, nameOf, showMoney, formatMoney, activeId, onFilter }: JourneyBarbersProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<Sort>("visits");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const avatarOf = (id: string) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const visible = stats.filter((stat) => normalize(nameOf(stat.barberId) ?? "").includes(normalize(query.trim()))).sort(SORTERS[sort]);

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
          <Accordion type="single" collapsible value={openId ?? ""} onValueChange={(value) => setOpenId(value || null)} className="gap-2">
            {visible.map((stat) => {
              const name = nameOf(stat.barberId) ?? stat.barberId;
              return (
                <AccordionItem
                  key={stat.barberId}
                  value={stat.barberId}
                  data-testid={`journey-barber-${stat.barberId}`}
                  className={cn("rounded-xl border border-border/60 bg-surface px-4 transition-colors not-last:border-b hover:border-border data-open:bg-surface-subtle/40", activeId === stat.barberId ? "border-primary/60" : "data-open:border-primary/40")}
                >
                  <AccordionTrigger className="items-center gap-3 py-3 font-body hover:no-underline">
                    <CustomerAvatar name={name} avatarUrl={avatarOf(stat.barberId)} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-primary">
                        <span className="truncate">{name}</span>
                        {stat.isCurrent && <Badge variant="positive">{t("book.v2.explorer.current")}</Badge>}
                      </span>
                      <span className="truncate text-xs font-normal text-text-secondary">{[t("book.v2.explorer.visitsCount", { count: stat.completed }), stat.requested > 0 ? t("book.v2.explorer.requestedCount", { count: stat.requested }) : null].filter(Boolean).join(" · ")}</span>
                      <span role="img" aria-label={t("book.v2.explorer.share", { share: formatNumber(Math.round(stat.share * 100)) })} className="block h-1 w-full overflow-hidden rounded-full bg-muted">
                        <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${stat.share})` }} />
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-normal tabular-nums text-text-muted">{stat.lastAt ? formatDate(new Date(stat.lastAt), { day: "numeric", month: "short" }) : "—"}</span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <BarberDetail stat={stat} showMoney={showMoney} formatMoney={formatMoney} onFilter={() => onFilter(stat.barberId)} />
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
        {activeId && (
          <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => onFilter(null)}>
            <ListFilter /> {t("book.v2.explorer.clearBarber")}
          </Button>
        )}
      </div>

    </InfoCard>
  );
}

/** Cómo le va al cliente con un barbero, desplegado bajo su fila: juntos, lo que se hace con él y lo que no salió. */
function BarberDetail({ stat, showMoney, formatMoney, onFilter }: { stat: BarberStats; showMoney: boolean; formatMoney: (value: number) => string; onFilter: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const misses = [
    stat.covered > 0 ? t("book.v2.explorer.coveredCount", { count: stat.covered }) : null,
    stat.cancelled > 0 ? t("book.v2.explorer.cancelledCount", { count: stat.cancelled }) : null,
    stat.noShow > 0 ? t("book.v2.explorer.noShowCount", { count: stat.noShow }) : null,
  ].filter((line): line is string => line !== null);
  return (
    <div className="flex flex-col gap-4 border-t border-border/60 pt-4" data-testid="journey-barber-detail">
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
      {stat.completed + stat.cancelled + stat.noShow > 0 && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={onFilter} data-testid="journey-barber-filter">
          <ListFilter /> {t("book.v2.explorer.seeVisits")}
        </Button>
      )}
    </div>
  );
}
