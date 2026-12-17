import * as React from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeftRight, ArrowRight, EllipsisVertical, Eye, List, Star } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { formatAgo } from "@/features/customers/customersUtils";
import { ConditionBadge } from "../bookShared";
import type { RetentionReport } from "../retentionTypes";
import { barberRowsOf, shopKeepRateOf, valueOf, type BarberRow } from "./retentionModel";
import { CONDITION_COLOR, usePercent, type Drill } from "./retentionFormat";
import { BarberLoyalty } from "./RetentionBarberLoyalty";
import { useSatisfactionQuery } from "../satisfaction/satisfactionQueries";

/** Lo que muestra el drawer: las personas de una cifra o la cartera de un barbero. Uno a la vez. */
export type RetentionPanel = { kind: "people"; drill: Drill } | { kind: "barber"; id: string } | null;

/**
 * El detalle de Retención en un drawer encima de la pantalla, como en la ficha del cliente (las listas de Métricas):
 * uno para toda la pantalla, que cambia de contenido en vez de apilar otro encima.
 */
export function RetentionPanels({ panel, report, onClose, onOpen }: { panel: RetentionPanel; report: RetentionReport; onClose: () => void; onOpen: (panel: RetentionPanel) => void }) {
  const t = useAppT();
  const barber = panel?.kind === "barber" ? report.barbers.find((item) => item.id === panel.id) : undefined;
  const title = panel?.kind === "people" ? panel.drill.title : barber ? t("book.ret.barberPanel.title", { name: barber.name }) : "";
  const description = panel?.kind === "people" ? panel.drill.description : barber ? t("book.ret.barberPanel.description") : undefined;
  return (
    <DrawerShell
      open={panel !== null}
      size="lg"
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      leading={barber ? <CustomerAvatar name={barber.name} avatarUrl={barber.avatarUrl} size="sm" /> : undefined}
      footer={panel?.kind === "people" ? <PeopleFooter drill={panel.drill} /> : undefined}
      actions={barber ? <BarberFooter id={barber.id} /> : undefined}
    >
      {panel?.kind === "people" && <PeopleList drill={panel.drill} report={report} />}
      {barber && <BarberPortfolio id={barber.id} report={report} onOpen={(drill) => onOpen({ kind: "people", drill })} />}
    </DrawerShell>
  );
}

const RATING: Intl.NumberFormatOptions = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

/** El promedio de estrellas de cada cliente en sus encuestas (los últimos 180 días de Satisfacción). */
function useClientRatings(): ReadonlyMap<string, number> {
  const satisfaction = useSatisfactionQuery();
  return React.useMemo(() => {
    const sums = new Map<string, { total: number; count: number }>();
    for (const item of satisfaction.data?.items ?? []) {
      const current = sums.get(item.clientId) ?? { total: 0, count: 0 };
      sums.set(item.clientId, { total: current.total + item.rating, count: current.count + 1 });
    }
    return new Map([...sums].map(([id, { total, count }]) => [id, total / count]));
  }, [satisfaction.data]);
}

/** Las listas de una cifra, cada una con su encabezado y su gente, de quien más dejaba a quien menos. */
function PeopleList({ drill, report }: { drill: Drill; report: RetentionReport }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber, formatRelativeTime } = useLocale();
  const ratings = useClientRatings();
  const groups = drill.groups.filter((group) => group.ids.length > 0 || drill.groups.length === 1);
  return (
    <div className="flex flex-col gap-section" data-testid="retention-people">
      {groups.map((group) => {
        const ids = [...group.ids].filter((id) => report.people[id]).sort((a, b) => report.people[b].yearValue - report.people[a].yearValue);
        return (
          <section key={group.label} className="flex flex-col gap-2" aria-label={group.label}>
            {drill.groups.length > 1 && (
              <Text as="h4" variant="label">
                {group.label} · {formatNumber(ids.length)}
              </Text>
            )}
            {ids.length === 0 ? (
              <p className="text-sm text-text-muted">{t("book.ret.people.none")}</p>
            ) : (
              <ListItemGroup>
                {ids.map((id) => {
                  const person = report.people[id];
                  const last = person.lastVisitAt ? t("book.ret.people.lastVisit", { ago: formatAgo(person.lastVisitAt, formatRelativeTime) }) : t("book.ret.people.noVisits");
                  return (
                    <ListItem
                      key={id}
                      size="sm"
                      leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} size="sm" />}
                      title={
                        <Link to={`/clientes/${id}`} className="font-semibold hover:underline">
                          {person.name}
                        </Link>
                      }
                      description={`${last} · ${t("book.ret.pulse.perYear", { money: formatMoney(person.yearValue) })}${person.nextAt ? ` · ${t("book.ret.people.booked")}` : ""}`}
                      meta={
                        ratings.has(id) || person.condition ? (
                          <span className="flex items-center gap-2">
                            {ratings.has(id) && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-text-secondary" aria-label={t("book.ret.people.rating", { value: formatNumber(ratings.get(id)!, RATING) })}>
                                <Star aria-hidden className="size-3.5 fill-status-caution text-status-caution" />
                                {formatNumber(ratings.get(id)!, RATING)}
                              </span>
                            )}
                            {person.condition && <ConditionBadge kind={person.condition} />}
                          </span>
                        ) : undefined
                      }
                    />
                  );
                })}
              </ListItemGroup>
            )}
          </section>
        );
      })}
    </div>
  );
}

function PeopleFooter({ drill }: { drill: Drill }) {
  const t = useAppT();
  const navigate = useNavigate();
  if (!drill.followUp && !drill.listQuery) return null;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {drill.listQuery && (
        <Button variant="outline" onClick={() => navigate(`/clientes?${drill.listQuery}`)}>
          <List /> {t("book.ret.people.seeList")}
        </Button>
      )}
      {drill.followUp && (
        <Button onClick={() => navigate(`/clientes/seguimiento?motivo=${drill.followUp}`)} data-testid="retention-people-follow-up">
          {t("book.ret.advice.goFollowUp")} <ArrowRight />
        </Button>
      )}
    </div>
  );
}

/**
 * La cartera de un barbero: sus cifras frente a la barbería, sus clientes por condición y, abajo, quiénes se le están
 * alejando y a quiénes perdió, cada grupo con su lista.
 */
function BarberPortfolio({ id, report, onOpen }: { id: string; report: RetentionReport; onOpen: (drill: Drill) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const row = React.useMemo(() => barberRowsOf(report).find((item) => item.id === id), [report, id]);
  if (!row) return null;
  const shopKeep = shopKeepRateOf(report);
  const active = row.earned.filter((client) => !row.atRisk.includes(client) && !row.lost.includes(client));
  const parts = [
    { id: "atRisk", label: t("book.ret.pulse.atRisk"), ids: row.atRisk, color: CONDITION_COLOR.late },
    { id: "lost", label: t("book.ret.pulse.lost"), ids: row.lost, color: CONDITION_COLOR.lost },
    { id: "active", label: t("book.ret.pulse.active"), ids: active, color: CONDITION_COLOR.onRhythm },
  ];
  const stats = [
    { label: t("book.ret.barbers.earned"), value: formatNumber(row.earned.length) },
    { label: t("book.ret.barbers.active"), value: percent(row.activeShare) },
    { label: t("book.ret.barbers.kept"), value: percent(row.keepRate), hint: t("book.ret.barberPanel.shop", { value: percent(shopKeep) }) },
  ];
  const empty = row.earned.length === 0;
  const lead = empty
    ? undefined
    : row.atRisk.length > 0
      ? t("book.ret.barberPanel.leadRisk", { count: row.atRisk.length, money: formatMoney(row.atRiskValue) })
      : t("book.ret.barberPanel.leadCalm");
  return (
    <div className="flex flex-col gap-section" data-testid="retention-barber-panel">
      <PanelCard testId="retention-barber-now">
        <PanelCardHead eyebrow={t("book.case.now")} title={empty ? t("book.ret.barberPanel.headEmpty") : t("book.ret.barberPanel.head", { share: percent(row.activeShare) })} lead={lead} />
        <dl className="grid grid-cols-3 gap-x-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col">
              <Text as="dt" size="xs" tone="muted" className="truncate">
                {stat.label}
              </Text>
              <Text as="dd" weight="semibold" className="tabular-nums">
                {stat.value}
              </Text>
              {stat.hint && (
                <Text as="dd" size="xs" tone="muted">
                  {stat.hint}
                </Text>
              )}
            </div>
          ))}
        </dl>
        {!empty && (
          <div className="flex flex-col gap-2">
            <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-subtle" role="img" aria-label={t("book.ret.barberPanel.split")}>
              {parts.map((part) => (part.ids.length === 0 ? null : <span key={part.id} className="h-full" style={{ width: `${(part.ids.length / row.earned.length) * 100}%`, backgroundColor: part.color }} />))}
            </div>
            <ul className="-mx-2 flex flex-col">
              {parts.map((part) => (
                <li key={part.id}>
                  <button
                    type="button"
                    disabled={part.ids.length === 0}
                    onClick={() => onOpen({ title: `${part.label} · ${row.name}`, groups: [{ label: part.label, ids: part.ids }], followUp: part.id === "atRisk" ? "slipping" : part.id === "lost" ? "lost" : null })}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:hover:bg-transparent"
                  >
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
                    <span className="min-w-0 flex-1 truncate text-text-secondary">{part.label}</span>
                    <span className="font-semibold tabular-nums text-text-primary">{formatNumber(part.ids.length)}</span>
                    <span className="w-24 text-right text-xs tabular-nums text-text-muted">{formatMoney(valueOf(part.ids, report.people))}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PanelCard>
      {!empty && <BarberLoyalty row={row} onOpen={onOpen} />}
      <BarberSwitches row={row} report={report} onOpen={onOpen} />
      {/* Cada cliente ya es una tarjeta: la lista va suelta, con su grupo encima, no dentro de otra tarjeta. */}
      {!empty && <PeopleList report={report} drill={{ title: "", groups: parts.map((part) => ({ label: part.label, ids: part.ids })) }} />}
    </div>
  );
}

/**
 * Los cambios de barbero de los últimos 90 días (reunión con Gilbert): con quién se fueron sus clientes y de quién
 * le llegaron. Un poco es sano; si se le va más de lo normal, se dice.
 */
function BarberSwitches({ row, report, onOpen }: { row: BarberRow; report: RetentionReport; onOpen: (drill: Drill) => void }) {
  const t = useAppT();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  if (row.left + row.came === 0) return null;
  const nameOf = (id: string) => report.barbers.find((barber) => barber.id === id)?.name ?? t("book.ret.cohorts.formerBarber");
  const lines = [
    ...Object.entries(row.leftTo).map(([id, ids]) => ({ key: `left-${id}`, label: t("book.ret.barberPanel.leftTo", { name: nameOf(id) }), ids, warn: row.switchWarn })),
    ...Object.entries(row.cameFrom).map(([id, ids]) => ({ key: `came-${id}`, label: t("book.ret.barberPanel.cameFrom", { name: nameOf(id) }), ids, warn: false })),
  ];
  return (
    <DrawerSection
      icon={ArrowLeftRight}
      tone={row.switchWarn ? "warning" : "neutral"}
      title={t("book.ret.barberPanel.switches")}
      hint={row.switchWarn ? t("book.ret.barberPanel.switchesWarn", { share: percent(row.leftShare), limit: percent(row.switchLimit) }) : t("book.ret.barberPanel.switchesHint")}
    >
      <ul className="-mx-2 flex flex-col" data-testid="retention-barber-switches">
        {lines.map((line) => (
          <li key={line.key}>
            <button
              type="button"
              onClick={() => onOpen({ title: `${line.label} · ${row.name}`, groups: [{ label: line.label, ids: line.ids }] })}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className={cn("min-w-0 flex-1 truncate", line.warn ? "text-status-warning" : "text-text-secondary")}>{line.label}</span>
              <span className="font-semibold tabular-nums text-text-primary">{formatNumber(line.ids.length)}</span>
            </button>
          </li>
        ))}
      </ul>
    </DrawerSection>
  );
}

/**
 * El pie de la cartera, como el del seguimiento: a la derecha la principal (su tanda en Seguimiento) y en «⋮» sus
 * clientes en la lista y su «Mi cartera» («Ver como lo ve él», para hablar con él sobre las mismas cifras;
 * docs/BARBERO_VISTA.md).
 */
function BarberFooter({ id }: { id: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label={t("action.more")} data-testid="retention-barber-more">
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => navigate(`/clientes?relacion=barbero&barbero=${id}`)}>
            <List /> {t("book.ret.barberPanel.seeClients")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => navigate(`/mi-cartera?barbero=${encodeURIComponent(id)}`)} data-testid="retention-barber-portfolio">
            <Eye /> {t("book.ret.barberPanel.seePortfolio")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button onClick={() => navigate(`/clientes/seguimiento?responsable=${id}`)}>
        {t("book.ret.barberPanel.followUp")} <ArrowRight />
      </Button>
    </>
  );
}
