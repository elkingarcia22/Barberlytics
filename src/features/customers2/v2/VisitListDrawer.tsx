import * as React from "react";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Search } from "@/icons/glyphs/Search";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { matchesSearchText } from "@/lib/search/personSearch";
import type { BookBarber, BookVisit } from "../types";
import { METHOD_KEYS, SOURCE_KEYS } from "../visitKeys";
import { STATUS_STYLE } from "./journeyEventStyle";
import { useProfileActions } from "./profileActionsModel";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const ANY = "__any";
const STATUSES: readonly BookVisit["status"][] = ["completed", "booked", "cancelled", "noShow"];

/** Lo que se abre al tocar una gráfica de Métricas: qué visitas son y qué se ve de cada una. */
export interface VisitList {
  title: string;
  description?: string;
  visits: readonly BookVisit[];
  /** Un dato por visita, a la derecha: «28 días después», «14 días antes», el total. */
  metaOf?: (visit: BookVisit) => string | null;
}

/**
 * El detalle de una gráfica de Métricas: las visitas que hay detrás (las que vino, las de un mes, las de una franja, las
 * que pagó con tarjeta…), con buscador y filtros por estado y barbero. Tocar una abre su detalle encima, sin salir; al pie,
 * «Ver en Visitas» lleva a todo su historial con el mismo estado.
 */
export function VisitListDrawer({ list, barbers, nameOf, showMoney, formatMoney, onClose, onOpenVisit }: { list: VisitList | null; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; onClose: () => void; /** Abrir una visita sin salir de la pestaña; sin él, se abre en Visitas. */ onOpenVisit?: (visit: BookVisit) => void }) {
  return (
    <DrawerShell open={list !== null} onOpenChange={(open) => !open && onClose()} size="lg" title={list?.title} description={list?.description}>
      {/* Cada lista empieza sin filtros: se vuelve a montar con cada una. */}
      {list && <VisitListBody key={list.title} list={list} barbers={barbers} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onClose={onClose} onOpenVisit={onOpenVisit} />}
    </DrawerShell>
  );
}

function VisitListBody({ list, barbers, nameOf, showMoney, formatMoney, onClose, onOpenVisit }: { list: VisitList; barbers: readonly BookBarber[]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; onClose: () => void; onOpenVisit?: (visit: BookVisit) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const act = useProfileActions();
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<BookVisit["status"] | null>(null);
  const [barberId, setBarberId] = React.useState<string>(ANY);
  const avatarOf = (id: string | null) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;

  const sorted = React.useMemo(() => [...list.visits].sort((a, b) => b.start.localeCompare(a.start)), [list.visits]);
  const statuses = STATUSES.filter((id) => sorted.some((visit) => visit.status === id));
  const barberIds = [...new Set(sorted.map((visit) => visit.barberId).filter((id): id is string => Boolean(id)))].sort((a, b) => (nameOf(a) ?? a).localeCompare(nameOf(b) ?? b, "es"));
  const rows = sorted.filter(
    (visit) =>
      (status === null || visit.status === status) &&
      (barberId === ANY || visit.barberId === barberId) &&
      (query.trim() === "" || matchesSearchText([visit.service, nameOf(visit.barberId) ?? "", t(SOURCE_KEYS[visit.source]), visit.method ? t(METHOD_KEYS[visit.method]) : ""].join(" "), query))
  );
  const filtered = query.trim() !== "" || status !== null || barberId !== ANY;
  const clear = () => {
    setQuery("");
    setStatus(null);
    setBarberId(ANY);
  };
  const go = (run: () => void) => {
    onClose();
    run();
  };

  return (
    <div className="flex flex-col gap-stack" data-testid="metrics-visit-list">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <span className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("book.v2.explorer.searchShort")} aria-label={t("book.v2.explorer.searchShort")} className="h-8 pl-8" />
        </span>
        {barberIds.length > 1 && (
          <Select value={barberId} onValueChange={setBarberId}>
            <SelectTrigger className="h-8 w-full sm:w-48" aria-label={t("book.v2.explorer.barber")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t("book.act.anyBarber")}</SelectItem>
              {barberIds.map((id) => (
                <SelectItem key={id} value={id}>
                  {nameOf(id) ?? id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {statuses.length > 1 && (
        <div role="group" aria-label={t("book.v2.explorer.statusLabel")} className="flex flex-wrap gap-1.5">
          <Button size="xs" variant={status === null ? "default" : "outline"} aria-pressed={status === null} onClick={() => setStatus(null)}>
            {t("book.stage.all")} <span className="tabular-nums opacity-70">{formatNumber(sorted.length)}</span>
          </Button>
          {statuses.map((id) => (
            <Button key={id} size="xs" variant={status === id ? "default" : "outline"} aria-pressed={status === id} onClick={() => setStatus(status === id ? null : id)}>
              {t(STATUS_STYLE[id].key)} <span className="tabular-nums opacity-70">{formatNumber(sorted.filter((visit) => visit.status === id).length)}</span>
            </Button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <Text size="sm" tone="secondary">
          {t("book.act.listCount", { shown: formatNumber(rows.length), total: formatNumber(sorted.length) })}
        </Text>
        {filtered && (
          <Button size="xs" variant="ghost" onClick={clear}>
            <X /> {t("book.clearFilters")}
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.emptyFiltered")}
        </Text>
      ) : (
        <ListItemGroup data-testid="metrics-visit-rows">
          {rows.map((visit) => {
            const barber = nameOf(visit.barberId);
            const date = new Date(visit.start);
            const meta = list.metaOf?.(visit) ?? (showMoney && visit.status === "completed" ? formatMoney(visit.total) : null);
            return (
              <ListItem
                key={visit.id}
                leading={<CustomerAvatar name={barber ?? "?"} avatarUrl={avatarOf(visit.barberId)} size="sm" />}
                title={`${formatDate(date, WHEN)} · ${formatDate(date, TIME)}`}
                description={[visit.service, barber, t(SOURCE_KEYS[visit.source])].filter(Boolean).join(" · ")}
                meta={meta ?? undefined}
                actions={<Badge variant={STATUS_STYLE[visit.status].variant}>{t(STATUS_STYLE[visit.status].key)}</Badge>}
                onClick={() => (onOpenVisit ? onOpenVisit(visit) : go(() => act.openVisits({ openId: visit.id })))}
              />
            );
          })}
        </ListItemGroup>
      )}

      {/* Más allá de esta lista: todo su historial en Visitas, con el mismo estado. */}
      <div className="flex justify-end border-t border-border/60 pt-stack">
        <Button variant="outline" onClick={() => go(() => act.openVisits({ subTab: "citas", statuses: status ? [status] : undefined }))} data-testid="metrics-visit-list-more">
          {t("book.act.seeInVisits")} <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
