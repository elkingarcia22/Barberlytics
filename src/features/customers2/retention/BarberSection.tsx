import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { DataListBlock } from "@/components/blocks";
import { SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { RetentionReport } from "../retentionTypes";
import { barberRowsOf, nextBarberSort, shopKeepRateOf, sortBarbers, type BarberRow, type BarberSort, type BarberSortKey } from "./retentionModel";
import { usePercent } from "./retentionFormat";

/**
 * «Por barbero»: la cartera de cada uno —los clientes que se ganó, qué parte sigue viniendo, cuántos se le están
 * alejando y lo que dejaban— y cómo le va con los nuevos que atiende frente a la barbería. Todas las columnas ordenan;
 * el nombre abre su cartera. Es de lectura reservada: lo ve quien gestiona, no el barbero.
 */
export function BarberSection({ report, onBarber }: { report: RetentionReport; onBarber: (id: string) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const [sort, setSort] = React.useState<BarberSort | null>({ key: "earned", dir: "desc" });
  const shopKeep = shopKeepRateOf(report);
  const rows = React.useMemo(() => sortBarbers(barberRowsOf(report), sort), [report, sort]);
  const sortProps = (key: BarberSortKey, align?: "right") => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => setSort((current) => nextBarberSort(current, key)), labelStyle: "inherit" as const, align });
  const head = (key: BarberSortKey, label: string, align?: "right") => <SortOnlyHeader label={label} {...sortProps(key, align)} />;
  const number = "text-right tabular-nums";

  const columns: TableColumnSpec[] = [
    { id: "barber", label: t("book.ret.barbers.barber") },
    { id: "earned", label: t("book.ret.barbers.earned") },
    { id: "active", label: t("book.ret.barbers.active") },
    { id: "atRisk", label: t("book.ret.barbers.atRisk") },
    { id: "firstTimers", label: t("book.ret.barbers.firstTimers") },
    { id: "keepRate", label: t("book.ret.barbers.kept") },
    { id: "shopServed", label: t("book.ret.barbers.shopServed"), hiddenByDefault: true },
  ];
  const cells: TableColumnCells<BarberRow> = {
    barber: {
      head: head("barber", t("book.ret.barbers.barber")),
      cell: (row) => (
        <button type="button" onClick={() => onBarber(row.id)} className="flex items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={t("book.ret.barbers.open", { name: row.name })}>
          <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} size="sm" />
          <span className="font-medium text-text-primary hover:underline">{row.name}</span>
        </button>
      ),
    },
    earned: { head: head("earned", t("book.ret.barbers.earned"), "right"), cell: (row) => formatNumber(row.earned.length), cellClassName: number },
    active: { head: head("active", t("book.ret.barbers.active"), "right"), cell: (row) => percent(row.activeShare), cellClassName: number },
    atRisk: {
      head: head("atRisk", t("book.ret.barbers.atRisk"), "right"),
      cell: (row) => (row.atRisk.length === 0 ? "—" : <span>{formatNumber(row.atRisk.length)} <span className="text-text-muted">· {formatMoney(row.atRiskValue)}</span></span>),
      cellClassName: number,
    },
    firstTimers: { head: head("firstTimers", t("book.ret.barbers.firstTimers"), "right"), cell: (row) => formatNumber(row.firstTimers), cellClassName: number },
    keepRate: {
      head: head("keepRate", t("book.ret.barbers.kept"), "right"),
      cell: (row) => <KeepRate value={row.keepRate} shop={shopKeep} label={percent(row.keepRate)} />,
      cellClassName: number,
    },
    shopServed: { head: head("shopServed", t("book.ret.barbers.shopServed"), "right"), cell: (row) => formatNumber(row.shopServed), cellClassName: number },
  };

  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="retention-barbers">
      <DataListBlock
        tableId="clientes-retencion-barberos"
        title={t("book.ret.barbers.title")}
        noun={t("book.ret.barbers.barber").toLowerCase()}
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => row.name}
        searchPlaceholder={t("book.ret.barbers.search")}
        pageSize={20}
      />
      <p className="text-xs text-text-muted">{t("book.ret.barbers.description", { shop: percent(shopKeep) })}</p>
    </div>
  );
}

/** Qué parte de sus nuevos volvió con él, con una barrita y la marca de la barbería para comparar de un vistazo. */
function KeepRate({ value, shop, label }: { value: number | null; shop: number | null; label: string }) {
  if (value === null) return <span className="text-text-muted">—</span>;
  const below = shop !== null && value < shop;
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span aria-hidden className="relative hidden h-1.5 w-16 overflow-hidden rounded-full bg-border-strong/50 sm:block">
        <span className={cn("absolute inset-y-0 left-0 rounded-full", below ? "bg-status-warning" : "bg-primary")} style={{ width: `${value}%` }} />
        {shop !== null && <span className="absolute inset-y-[-2px] w-px bg-text-primary/70" style={{ left: `${shop}%` }} />}
      </span>
      <span className={cn(below && "text-status-warning")}>{label}</span>
    </span>
  );
}
