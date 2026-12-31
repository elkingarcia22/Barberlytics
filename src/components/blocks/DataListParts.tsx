import * as React from "react";
import { useT } from "@/i18n";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TableCell, TableFooter, TableRow } from "@/components/ui/table";
import type { TableColumnCells, TableColumnSpec, TableConfig } from "@/components/data-display/table-config";

/** Las piezas de `DataListBlock` que no necesitan su estado: los totales, el detalle de una fila y el paginador. */

const TOTAL_LABEL = "Total";

/** La fila de totales, alineada con sus columnas. La primera dice «Total» si no tiene el suyo. */
export function DataListTotalsRow<T>({ config, cells, totals, leading, trailing }: { config: TableConfig; cells: TableColumnCells<T>; totals: ReadonlyMap<string, React.ReactNode>; leading: number; trailing: number }) {
  return (
    <TableFooter>
      <TableRow className="hover:bg-transparent">
        {leading > 0 && <TableCell colSpan={leading} />}
        {config.columns.map((column, index) => {
          const left = config.pinnedOffset(column.id);
          return (
            <TableCell
              key={column.id}
              style={left === undefined ? undefined : { left }}
              className={cn(cells[column.id]?.cellClassName, "font-semibold text-text-primary", left !== undefined && "table-pinned-head sticky z-[1]")}
            >
              {totals.get(column.id) ?? (index === 0 ? TOTAL_LABEL : null)}
            </TableCell>
          );
        })}
        {trailing > 0 && <TableCell colSpan={trailing} />}
      </TableRow>
    </TableFooter>
  );
}

/** Los mismos totales en la vista de lista, donde no hay columnas: cada uno con su nombre. */
export function DataListTotalsList({ columns, totals }: { columns: readonly TableColumnSpec[]; totals: ReadonlyMap<string, React.ReactNode> }) {
  return (
    <dl aria-label={TOTAL_LABEL} className="flex flex-wrap gap-x-6 gap-y-2 border-border/60 px-card py-3 text-sm lg:border-t">
      {columns
        .filter(({ id }) => totals.has(id))
        .map(({ id, label }) => (
          <div key={id} className="flex items-baseline gap-2">
            <dt className="text-text-muted">{label}</dt>
            <dd className="font-semibold tabular-nums text-text-primary">{totals.get(id)}</dd>
          </div>
        ))}
    </dl>
  );
}

/** El botón que abre y cierra el detalle de una fila. */
export function DetailToggle({ open, label, controls, onToggle }: { open: boolean; label: string; controls: string; onToggle: () => void }) {
  const t = useT();
  return (
    <Button variant="ghost" size="icon-xs" aria-expanded={open} aria-controls={open ? controls : undefined} aria-label={t("table.detailOf", { name: label })} onClick={onToggle}>
      <ChevronRight className={cn("transition-transform duration-fast motion-reduce:transition-none", open && "rotate-90")} />
    </Button>
  );
}

export function DataListPager({ page, pageCount, total, noun, onPage }: { page: number; pageCount: number; total: number; noun: string; onPage: (page: number) => void }) {
  const t = useT();
  return (
    <>
      <p className="text-ui text-text-muted">
        {t("table.pageOf", { page: page + 1, pages: pageCount, total, noun })}
      </p>
      <div className="ml-auto flex gap-2">
        <Button size="xs" variant="outline" disabled={page === 0} onClick={() => onPage(page - 1)}>
          {t("common.previous")}
        </Button>
        <Button size="xs" variant="outline" disabled={page >= pageCount - 1} onClick={() => onPage(page + 1)}>
          {t("common.next")}
        </Button>
      </div>
    </>
  );
}
