import * as React from "react";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { CompactActionsRow, type RailActionSpec } from "@/components/action-rail";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { FilterHostContext, type FilterHost } from "@/components/filters/filterHost";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import type { DataListView } from "./DataListViews";
import { DataListSearch } from "./DataListHeader";

/**
 * La cabecera de una lista en pantalla chica: el buscador, «Filtros» con su cifra, «⋮» y la acción principal, en
 * iconos a la derecha del título (docs/movil/REGLAS.md, regla 4). El campo de buscar sale debajo al tocar su icono. Vistas,
 * filtros, orden, acciones de la lista y «Seleccionar» van dentro de la hoja de «Filtros».
 */

export interface DataListCompactHeaderProps {
  search?: { value: string; label: string; onChange: (text: string) => void };
  views?: { items: readonly DataListView[]; value: string; label: string; onChange: (id: string) => void };
  filters?: React.ReactNode;
  /** Filtros puestos que no salen de un `FilterPanel` ni de un encabezado. */
  filterCount?: number;
  /** Los encabezados que ordenan o filtran: en lista no hay columnas y se quedarían sin sitio. */
  headers: readonly CompactColumnHeader[];
  actions?: React.ReactNode;
  /** El botón de columnas, solo cuando las filas se ven como tabla. */
  config?: React.ReactNode;
  onSelect?: () => void;
  /** Las acciones de la pantalla, cuando esta lista es la que las lleva. */
  screenActions?: readonly RailActionSpec[];
}

const NO_ACTIONS: readonly RailActionSpec[] = [];

export interface CompactColumnHeader {
  id: string;
  label: string;
  head: React.ReactNode;
  /** Cuántos valores tiene filtrados. */
  count: number;
}

/** De las columnas, las que ordenan o filtran desde su encabezado. */
export function compactHeaders<T>(columns: readonly TableColumnSpec[], cells: TableColumnCells<T>): CompactColumnHeader[] {
  return columns.flatMap(({ id, label }) => {
    const head = cells[id]?.head;
    if (!React.isValidElement(head)) return [];
    if (head.type === SortOnlyHeader) return [{ id, label, head, count: 0 }];
    if (head.type !== FilterSortHeader) return [];
    const { selected } = head.props as React.ComponentProps<typeof FilterSortHeader>;
    return [{ id, label, head, count: selected.size > 0 ? 1 : 0 }];
  });
}

function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <Text as="h3" variant="label" className="px-card">
        {title}
      </Text>
      {children}
    </section>
  );
}

/** Suma lo que cuentan los paneles de filtros que la lista tiene dentro. */
function useReportedCount() {
  const [counts, setCounts] = React.useState<Readonly<Record<string, number>>>({});
  const report = React.useCallback((id: string, count: number) => setCounts((current) => (current[id] === count ? current : { ...current, [id]: count })), []);
  return { reported: Object.values(counts).reduce((sum, count) => sum + count, 0), report };
}

export function DataListCompactHeader({ search, views, filters, filterCount = 0, headers, actions, config, onSelect, screenActions = NO_ACTIONS }: DataListCompactHeaderProps) {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const { reported, report } = useReportedCount();
  const countHost = React.useMemo<FilterHost>(() => ({ mode: "count", report }), [report]);
  const inlineHost = React.useMemo<FilterHost>(() => ({ mode: "inline", report }), [report]);

  const isFiltering = Boolean(views || filters || headers.length > 0);
  const hasSheet = isFiltering || Boolean(actions || config || onSelect);
  const viewCount = views && views.value !== views.items[0]?.id ? 1 : 0;
  const count = reported + filterCount + viewCount + headers.reduce((sum, header) => sum + header.count, 0);
  const label = t(isFiltering ? "blocks.filters" : "blocks.options");

  const SheetIcon = isFiltering ? ListFilter : SlidersHorizontal;

  const sheet = hasSheet && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative size-11 [&_svg]:size-5"
              aria-label={count > 0 ? `${label}: ${count}` : label}
              data-testid="data-list-options"
            >
              <SheetIcon />
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-micro font-bold tabular-nums text-primary-foreground">{count}</span>}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85dvh] gap-0 rounded-t-2xl">
            <SheetHeader>
              <SheetTitle>{label}</SheetTitle>
              <SheetDescription className="sr-only">{t("blocks.filtersApplyOnChange")}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-6 overflow-y-auto px-page pb-4">
              {views && (
                <SheetGroup title={views.label}>
                  <ListItemGroup>
                    {views.items.map((view) => (
                      <ListItem key={view.id} leading={view.icon && <span className="text-text-muted [&>svg]:size-4">{view.icon}</span>} title={view.label} meta={view.count} selected={view.id === views.value} onClick={() => views.onChange(view.id)} />
                    ))}
                  </ListItemGroup>
                </SheetGroup>
              )}
              {filters && (
                <FilterHostContext.Provider value={inlineHost}>
                  <div className="flex flex-col gap-4 [&>button]:min-h-11 [&>button]:w-full">{filters}</div>
                </FilterHostContext.Provider>
              )}
              {headers.length > 0 && (
                <SheetGroup title={t("blocks.sortAndFilter")}>
                  <div className="flex flex-col divide-y divide-border/60 rounded-2xl border border-border/60 bg-surface">
                    {headers.map((header) => (
                      <div key={header.id} className="flex min-h-11 items-center px-card text-sm [&>div]:w-full [&>div]:justify-between [&_button]:min-h-11 [&_button]:min-w-11">
                        {header.head}
                      </div>
                    ))}
                  </div>
                </SheetGroup>
              )}
              {(actions || config || onSelect) && (
                <SheetGroup title={t("blocks.listActions")}>
                  <div className="flex flex-col gap-2 [&>button]:min-h-11 [&>button]:w-full">
                    {onSelect && (
                      <SheetClose asChild>
                        <Button variant="outline" onClick={onSelect}>
                          <ListChecks /> {t("blocks.select")}
                        </Button>
                      </SheetClose>
                    )}
                    {actions}
                    {config}
                  </div>
                </SheetGroup>
              )}
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button className="min-h-12 w-full">{t("blocks.done")}</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
  );

  return (
    <div className="contents" data-slot="data-list-compact-header">
      <CompactActionsRow
        className="contents"
        actions={screenActions}
        search={search && { label: search.label, isActive: search.value !== "", onClear: () => search.onChange(""), field: (options) => <DataListSearch {...search} {...options} /> }}
        filters={sheet || undefined}
      />
      {/* Con la hoja cerrada, los filtros siguen montados sin verse: son ellos quienes saben cuántos hay puestos. */}
      {!open && filters && (
        <div hidden>
          <FilterHostContext.Provider value={countHost}>{filters}</FilterHostContext.Provider>
        </div>
      )}
    </div>
  );
}
