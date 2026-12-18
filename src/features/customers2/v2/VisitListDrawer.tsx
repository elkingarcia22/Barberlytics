import * as React from "react";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DetailDrawer, DetailTabs, type DetailSubpage } from "@/components/blocks";
import { EmptyState } from "@/components/feedback";
import { SearchField } from "@/components/search";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

interface VisitListDrawerProps {
  list: VisitList | null;
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  onClose: () => void;
  /** Abrir una visita sin salir de la pestaña; sin él, se abre en Visitas. */
  onOpenVisit?: (visit: BookVisit) => void;
  /** La visita abierta desde una fila: una página de este mismo cajón. */
  visitPage?: DetailSubpage | null;
}

type VisitStatus = BookVisit["status"];

/**
 * El detalle de una gráfica de Métricas: las visitas que hay detrás (las que vino, las de un mes, las de una franja, las
 * que pagó con tarjeta…), con buscador, sus estados en pestañas y su barbero. Tocar una la abre en este mismo cajón, con
 * «Volver»; al pie, «Ver en Visitas» lleva a todo su historial con el mismo estado.
 */
export function VisitListDrawer({ list, barbers, nameOf, showMoney, formatMoney, onClose, onOpenVisit, visitPage }: VisitListDrawerProps) {
  const t = useAppT();
  const act = useProfileActions();
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<VisitStatus | null>(null);
  const [barberId, setBarberId] = React.useState<string>(ANY);
  // Cada lista empieza sin filtros.
  const [seen, setSeen] = React.useState(list);
  if (list !== seen) {
    setSeen(list);
    setQuery("");
    setStatus(null);
    setBarberId(ANY);
  }
  const go = (run: () => void) => {
    onClose();
    run();
  };
  const clear = () => {
    setQuery("");
    setBarberId(ANY);
  };

  const sorted = React.useMemo(() => [...(list?.visits ?? [])].sort((a, b) => b.start.localeCompare(a.start)), [list]);
  const statuses = STATUSES.filter((id) => sorted.some((visit) => visit.status === id));
  const barberIds = [...new Set(sorted.map((visit) => visit.barberId).filter((id): id is string => Boolean(id)))].sort((a, b) => (nameOf(a) ?? a).localeCompare(nameOf(b) ?? b, "es"));
  const matches = (visit: BookVisit) =>
    (barberId === ANY || visit.barberId === barberId) &&
    (query.trim() === "" || matchesSearchText([visit.service, nameOf(visit.barberId) ?? "", t(SOURCE_KEYS[visit.source]), visit.method ? t(METHOD_KEYS[visit.method]) : ""].join(" "), query));
  const tabOf = (id: string, label: string, visits: readonly BookVisit[]) => ({
    id,
    label,
    count: visits.length,
    body: (
      <VisitRows
        visits={visits.filter(matches)}
        total={visits.length}
        onClear={query.trim() !== "" || barberId !== ANY ? clear : undefined}
        barbers={barbers}
        nameOf={nameOf}
        metaOf={(visit) => list?.metaOf?.(visit) ?? (showMoney && visit.status === "completed" ? formatMoney(visit.total) : null)}
        onOpen={(visit) => (onOpenVisit ? onOpenVisit(visit) : go(() => act.openVisits({ openId: visit.id })))}
      />
    ),
  });

  return (
    <DetailDrawer
      open={list !== null}
      onClose={onClose}
      title={list?.title}
      description={list?.description}
      subpage={visitPage}
      destination={{ label: t("book.act.seeInVisits"), onSelect: () => go(() => act.openVisits({ subTab: "citas", statuses: status ? [status] : undefined })), testId: "metrics-visit-list-more" }}
      testId="metrics-visit-list"
    >
      {sorted.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchField size="sm" className="min-w-0 flex-1" value={query} onChange={setQuery} placeholder={t("book.v2.explorer.searchShort")} />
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
      )}
      <DetailTabs
        tab={status}
        onTab={(next) => setStatus(STATUSES.find((id) => id === next) ?? null)}
        empty={t("book.emptyFiltered")}
        tabs={[tabOf("all", t("book.stage.all"), sorted), ...(statuses.length > 1 ? statuses.map((id) => tabOf(id, t(STATUS_STYLE[id].key), sorted.filter((visit) => visit.status === id))) : [])]}
      />
    </DetailDrawer>
  );
}

interface VisitRowsProps {
  visits: readonly BookVisit[];
  total: number;
  /** Solo con algo buscado o filtrado. */
  onClear?: () => void;
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  metaOf: (visit: BookVisit) => string | null;
  onOpen: (visit: BookVisit) => void;
}

function VisitRows({ visits, total, onClear, barbers, nameOf, metaOf, onOpen }: VisitRowsProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const avatarOf = (id: string | null) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  return (
    <div className="flex flex-col gap-stack">
      <div className="flex items-center justify-between gap-2">
        <Text size="sm" tone="secondary">
          {t("book.act.listCount", { shown: formatNumber(visits.length), total: formatNumber(total) })}
        </Text>
        {onClear && (
          <Button size="xs" variant="ghost" onClick={onClear}>
            <X /> {t("book.clearFilters")}
          </Button>
        )}
      </div>
      {visits.length === 0 ? (
        <EmptyState variant="filtered" title={t("book.emptyFiltered")} />
      ) : (
        <ListItemGroup data-testid="metrics-visit-rows">
          {visits.map((visit) => {
            const barber = nameOf(visit.barberId);
            const date = new Date(visit.start);
            return (
              <ListItem
                key={visit.id}
                leading={<CustomerAvatar name={barber ?? "?"} avatarUrl={avatarOf(visit.barberId)} size="sm" />}
                title={`${formatDate(date, WHEN)} · ${formatDate(date, TIME)}`}
                description={[visit.service, barber, t(SOURCE_KEYS[visit.source])].filter(Boolean).join(" · ")}
                meta={metaOf(visit) ?? undefined}
                actions={<Badge variant={STATUS_STYLE[visit.status].variant}>{t(STATUS_STYLE[visit.status].key)}</Badge>}
                onClick={() => onOpen(visit)}
              />
            );
          })}
        </ListItemGroup>
      )}
    </div>
  );
}
