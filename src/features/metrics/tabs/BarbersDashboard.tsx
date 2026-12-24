import { BarList, MetricCard, PanelHeading } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableShell } from "@/components/data-display/TableShell";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { useMetricsFormatters } from "../metricsFormat";
import type { MetricsBarbers } from "../types";

/** A partir de aquí la cancelación se pinta en rojo. */
const HIGH_CANCELLATION = 25;

/**
 * Barberos: lo que ganó el equipo y cómo se reparte, con la ocupación, la
 * cancelación y las propinas de cada uno en una tabla. Producción solo tenía
 * el neto por barbero; aquí cada fila cuenta cómo trabaja esa persona.
 *
 * `own`: lo ve un barbero. Solo su fila y sus cifras, sin el neto del equipo
 * ni las barras por barbero (no debe leer cuánto ganan los demás).
 */
export function BarbersDashboard({ data, own = false }: { data: MetricsBarbers; own?: boolean }) {
  const t = useAppT();
  const format = useMetricsFormatters();
  const net = format.delta(data.kpis.totalNet);
  const loyalty = format.delta(data.kpis.loyalty, "pp");
  const occupancy = format.delta(data.kpis.avgOccupancy, "pp");
  const ticket = format.delta(data.kpis.avgTicket);
  const compact = useCompactViewport();
  const tableTitle = t(own ? "metrics.barbers.ownTable" : "metrics.barbers.table");
  const tableHint = t(own ? "metrics.barbers.ownTableHint" : "metrics.barbers.tableHint");
  const active = data.barbers.filter((row) => row.services > 0);

  return (
    <div className="flex flex-col space-y-section">
      <section aria-label={t("metrics.pulseAria")} className="grid grid-cols-2 gap-stack max-lg:gap-3 xl:grid-cols-4">
        <MetricCard
          half
          label={t(own ? "metrics.barbers.ownNet" : "metrics.barbers.totalNet")}
          value={format.moneyRound(data.kpis.totalNet.value)}
          delta={net?.value}
          deltaLabel={net?.label}
          caption={own ? `${format.count(active.reduce((sum, row) => sum + row.services, 0))} ${t("metrics.barbers.services")}` : t("metrics.barbers.totalNetCaption", { count: data.barbers.length })}
          hint={t(own ? "metrics.barbers.ownNetHint" : "metrics.barbers.totalNetHint")}
          tone="brand"
          icon="analytics"
        />
        <MetricCard
          half
          label={t("metrics.barbers.loyalty")}
          value={format.percent(data.kpis.loyalty.value)}
          delta={loyalty?.value}
          deltaLabel={loyalty?.label}
          caption={t("metrics.barbers.loyaltyCaption")}
          hint={t("metrics.barbers.loyaltyHint")}
          tone="brand"
          icon="award"
        />
        <MetricCard
          half
          label={t(own ? "metrics.barbers.ownOccupancy" : "metrics.barbers.occupancy")}
          value={format.percent(data.kpis.avgOccupancy.value)}
          delta={occupancy?.value}
          deltaLabel={occupancy?.label}
          caption={t("metrics.barbers.occupancyCaption")}
          hint={t("metrics.barbers.occupancyHint")}
          tone={data.kpis.avgOccupancy.value < 50 ? "negative" : "brand"}
          icon="calendar"
        />
        <MetricCard
          half
          label={t("metrics.barbers.ticket")}
          value={format.money(data.kpis.avgTicket.value)}
          delta={ticket?.value}
          deltaLabel={ticket?.label}
          caption={t("metrics.barbers.ticketCaption")}
          tone="brand"
          icon="scissors"
        />
      </section>

      {!own && (
        <div className="grid gap-stack lg:grid-cols-2">
          <BarList
            title={t("metrics.barbers.netByBarber")}
            count={format.moneyRound(data.kpis.totalNet.value)}
            items={active.map((row) => ({ id: row.id, label: row.name, value: row.net, meta: `${format.count(row.services)} ${t("metrics.barbers.services")}` }))}
            formatValue={format.money}
            tone="brand"
            emptyLabel={t("metrics.barbers.empty")}
          />
          <BarList
            title={t("metrics.barbers.servicesByBarber")}
            count={format.count(active.reduce((sum, row) => sum + row.services, 0))}
            items={active.map((row) => ({ id: row.id, label: row.name, value: row.services, meta: format.percent(row.occupancy) }))}
            formatValue={format.count}
            tone="brand"
            emptyLabel={t("metrics.barbers.empty")}
          />
        </div>
      )}

      {compact ? (
        <section aria-label={tableTitle} className="flex flex-col gap-3" data-testid="barbers-detail-list">
          <PanelHeading title={tableTitle} description={tableHint} />
          <ListItemGroup>
            {data.barbers.map((row) => (
              <BarberRow key={row.id} row={row} />
            ))}
          </ListItemGroup>
        </section>
      ) : (
        <TableShell title={tableTitle} description={tableHint}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("metrics.barbers.colName")}</TableHead>
                <TableHead className="text-right">{t("metrics.barbers.colNet")}</TableHead>
                <TableHead className="text-right">{t("metrics.barbers.colServices")}</TableHead>
                <TableHead className="text-right">{t("metrics.barbers.colOccupancy")}</TableHead>
                <TableHead className="text-right">{t("metrics.barbers.colCancellation")}</TableHead>
                <TableHead className="text-right">{t("metrics.barbers.colTips")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.barbers.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium text-text-primary">{row.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{format.money(row.net)}</TableCell>
                  <TableCell className="text-right tabular-nums">{format.count(row.services)}</TableCell>
                  <TableCell className="text-right tabular-nums">{format.percent(row.occupancy)}</TableCell>
                  <TableCell className={row.cancellationRate >= HIGH_CANCELLATION ? "text-right tabular-nums text-status-negative" : "text-right tabular-nums"}>
                    {format.percent(row.cancellationRate)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{format.percent(row.tipsRate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableShell>
      )}
    </div>
  );
}

/** Una persona en el teléfono: quién es, lo que ganó y sus otras cuatro cifras en dos parejas que siempre caben. */
function BarberRow({ row }: { row: MetricsBarbers["barbers"][number] }) {
  const t = useAppT();
  const format = useMetricsFormatters();
  const facts = [
    { label: t("metrics.barbers.colServices"), value: format.count(row.services) },
    { label: t("metrics.barbers.colOccupancy"), value: format.percent(row.occupancy) },
    { label: t("metrics.barbers.colCancellation"), value: format.percent(row.cancellationRate), bad: row.cancellationRate >= HIGH_CANCELLATION },
    { label: t("metrics.barbers.colTips"), value: format.percent(row.tipsRate) },
  ];
  return (
    <ListItem
      // El neto va en el renglón del nombre, no en `meta`: así las otras cifras usan el ancho entero y no se parten.
      title={
        <span className="flex items-baseline justify-between gap-3">
          <span className="min-w-0">{row.name}</span>
          <span className="shrink-0 font-semibold tabular-nums">{format.money(row.net)}</span>
        </span>
      }
      description={
        <span className="grid w-screen max-w-full grid-cols-2 gap-x-8 gap-y-1.5 pt-0.5">
          {facts.map((fact) => (
            <span key={fact.label} className="flex min-w-0 justify-between gap-2">
              <span>{fact.label}</span>
              <span className={fact.bad ? "font-semibold tabular-nums text-status-negative" : "font-semibold tabular-nums text-text-primary"}>{fact.value}</span>
            </span>
          ))}
        </span>
      }
    />
  );
}
