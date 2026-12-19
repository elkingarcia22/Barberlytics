import * as React from "react";
import { matchesSearchText } from "@/lib/search/personSearch";
import { useElementWidth } from "@/lib/useElementWidth";
import { useT } from "@/i18n";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Search } from "@/icons/glyphs/Search";
import { X } from "@/icons/glyphs/X";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListItemGroup } from "@/components/data-display/ListItem";
import {
  RowActionsMenu,
  type RowAction,
} from "@/components/data-display/RowActionsMenu";
import { RowContextMenu } from "@/components/data-display/RowContextMenu";
import {
  AnimatedActionItem,
  railActionLabel,
    railSelectionTiers,
  useContextChangeKey,
  type RailActionSpec,
} from "@/components/action-rail";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableShell } from "@/components/data-display/TableShell";
import { DataListViews, type DataListView } from "./DataListViews";
import {
  ConfigurableHeaderCells,
  ConfigurableRowCells,
  LazyRowsSentinel,
  LazyRowsSummary,
  TableConfigButton,
  useColumnDrag,
  useLazyRows,
  useTableConfig,
  type TableActionsPlacement,
  type TableColumnCells,
  type TableColumnSpec,
} from "@/components/data-display/table-config";

/** Lo que el bloque le cuenta a quien dibuja una fila de la vista lista. */

/** Con filas marcadas, cuántas acciones caben como icono en la cabecera antes de plegar el resto. */
const HEADER_INLINE_LIMIT = 3;

/** Las acciones declaran su icono a 20 px (el de la barra); en un botón de 32 px se lee a 16. */
const smallIcon = (icon: React.ReactNode): React.ReactNode =>
  React.isValidElement<{ className?: string }>(icon)
    ? React.cloneElement(icon, { className: "size-4" })
    : icon;

export interface DataListNoMatch {
  title: string;
  description?: string;
  /** Quita los filtros. Sin esto no hay botón. */
  onClear?: () => void;
  clearLabel?: string;
  testId?: string;
}

/** Nada pasa los filtros: lo dice y ofrece quitarlos, sin parecerse a una lista que aún no empieza. */
function NoMatch({ title, description, onClear, clearLabel, testId }: DataListNoMatch) {
  const t = useT();
  return (
    <EmptyState
      variant="filtered"
      title={title}
      description={description}
      action={
        onClear ? (
          <Button size="sm" variant="outline" onClick={onClear} data-testid={testId}>
            {clearLabel ?? t("blocks.clearFilters")}
          </Button>
        ) : undefined
      }
    />
  );
}

export interface DataListRowState {
  selected: boolean;
  toggle: () => void;
  /**
   * La casilla de la fila, o `null` si quien mira eligió operarlas por menú.
   * Va en `leading`; no lo construyas tú, para que respete la preferencia.
   */
  checkbox: React.ReactNode;
  /** El menú de acciones de la fila, o `null` si se opera marcando. Va al final. */
  menu: React.ReactNode;
}

export interface DataListBlockProps<T> {
  /**
   * Identidad de la lista. Con ella se recuerdan entre sesiones el orden de las
   * columnas, cuáles están ocultas o fijadas, la vista y el modo de filas, así
   * que tiene que ser estable: si cambia, quien la usaba pierde sus ajustes.
   */
  tableId: string;
  title: React.ReactNode;
  /**
   * Las vistas de la lista («Por hacer» · «Resultados», «Todos» · «Fijos»):
   * van en la cabecera, entre el buscador y los filtros, con la misma altura
   * que los demás controles. Nunca encima de la tabla.
   */
  views?: readonly DataListView[];
  view?: string;
  onViewChange?: (id: string) => void;
  /** Qué eligen las vistas, para lectores de pantalla. */
  viewsLabel?: string;
  /** Cómo se eligen las vistas: pestañas a la vista (por defecto) o un desplegable con la elegida y su cuenta. */
  viewsVariant?: "tabs" | "select";
  /** El total tras filtrar, en una insignia junto al título. */
  showCount?: boolean;
  description?: string;
  /** El sustantivo en plural —«procesos»— para los textos de estado y resumen. */
  noun: string;
  rows: readonly T[];
  columns: readonly TableColumnSpec[];
  cells: TableColumnCells<T>;
  getRowId: (row: T) => string;
  /** Cómo se nombra una fila en la casilla que la selecciona. */
  getRowLabel?: (row: T) => string;
  /** Sobre qué texto busca el buscador. Sin ella no hay buscador. */
  searchBy?: (row: T) => string;
  searchPlaceholder?: string;
  /**
   * El dibujo de una fila en la vista lista. Sin ella el bloque se queda
   * siempre en tabla, aunque haya guardada una preferencia de lista.
   */
  renderListItem?: (row: T, state: DataListRowState) => React.ReactNode;
  selectable?: boolean;
  /** Con `selected` la selección la manda quien llama; sin ella, el bloque. */
  selected?: ReadonlySet<string>;
  onSelectedChange?: (next: ReadonlySet<string>) => void;
  /**
   * Lo que se puede hacer con los registros, con el mismo modelo declarativo
   * que usa la barra flotante: cada acción dice su `scope`, y se pintan las
   * que apliquen a lo que haya marcado —las individuales solo con uno—.
   *
   * Dónde se pintan lo decide quien mira desde el panel: aquí, en la cabecera
   * del marco, o fuera, en la barra. Cuando manda la barra el bloque no pinta
   * ninguna y avisa por `onActionsPlacementChange` para que la pantalla monte
   * allí esta misma lista.
   */
  recordActions?: readonly RailActionSpec[];
  onActionsPlacementChange?: (placement: TableActionsPlacement) => void;
  /** Género de lo que se cuenta: «3 seleccionadas» frente a «3 seleccionados». */
  gender?: "f" | "m";
  pageSize?: number;
  /** Lo que se ve cuando todavía no hay nada: qué es esto y cómo empieza. */
  emptyState?: React.ReactNode;
  /**
   * Hay filas, pero los filtros no dejan ver ninguna: manda sobre `emptyState` y ofrece quitarlos. Pásalo
   * solo cuando haya datos detrás; `onClear` falta cuando lo que no encuentra es el buscador.
   */
  noMatch?: DataListNoMatch;
  /**
   * Mientras llegan las filas: la cabecera (título, buscador, vistas, filtros) se queda en su sitio y el cuerpo
   * muestra filas de skeleton. Pásale `query.isPending` en vez de esconder la lista entera tras un skeleton.
   */
  loading?: boolean;
  /**
   * Acciones propias de la lista (agrupar, exportar, un botón de información): van después de los filtros y
   * antes de «Columnas». Del mismo alto que el resto (`size="sm"`, 32 px).
   */
  actions?: React.ReactNode;
  /**
   * Los filtros de la lista: el panel flotante con su botón y, si hace falta, un filtro a la vista (un rango de
   * fechas, una categoría). Van después del buscador y de las vistas. Del mismo alto que el resto.
   */
  filters?: React.ReactNode;
  /**
   * La tabla cabe en su marco y nunca pide scroll horizontal: las columnas se reparten el ancho (las que declaran
   * un ancho en `headClassName` lo guardan, las demás se quedan con el resto) y el texto que no cabe se corta con
   * elipsis; el `TruncationTooltip` global lo enseña entero al pasar por encima. Si el marco es más angosto que
   * `fitMinWidth` y hay `renderListItem`, se lee como lista.
   */
  fit?: boolean;
  /** Con `fit`: el ancho del marco (en px) por debajo del cual se lee como lista. Por defecto, 720. */
  fitMinWidth?: number;
  className?: string;
}

const DEFAULT_PAGE_SIZE = 10;
/** El ancho de marco por debajo del cual una tabla con `fit` pasa a lista: sus columnas no cabrían legibles. */
const DEFAULT_FIT_MIN_WIDTH = 720;
/** Con `fit`: anchos fijos por columna y cada celda recorta lo que le sobra en vez de ensanchar la tabla. */
const FIT_TABLE =
  "table-fixed [&_td]:overflow-hidden [&_td]:text-ellipsis [&_th]:overflow-hidden";

/** «1 seleccionado» / «3 seleccionadas»: concuerda en número y en género. */
function selectionWord(count: number, gender: "f" | "m"): string {
  const base = gender === "f" ? "seleccionada" : "seleccionado";
  return count === 1 ? base : `${base}s`;
}

/**
 * DataListBlock
 *
 * Una lista de datos con todo lo que se le pide a una: buscador, configuración
 * de columnas —orden, visibilidad, fijado—, vista de tabla o de lista, filas
 * por página o carga al bajar, selección múltiple y estado vacío.
 *
 * Es un bloque, no un componente suelto: toma las piezas del sistema y las
 * cablea entre sí, que es la parte que cada pantalla repetía. Quien lo usa
 * declara **qué** se lista —filas, columnas y celdas— y no **cómo** se opera.
 *
 * En la vista de lista cada fila es una tarjeta de ancho completo y el marco se
 * descarga —sin fondo ni borde bajo la cabecera—: las filas ya traen su propio
 * borde, y encerrarlas otra vez sería una caja dentro de otra.
 *
 * @example
 * <DataListBlock
 *   tableId="procesos"
 *   title="Lista de procesos"
 *   noun="procesos"
 *   rows={procesos}
 *   columns={PROCESS_COLUMNS}
 *   cells={PROCESS_CELLS}
 *   getRowId={(row) => row.id}
 *   searchBy={(row) => row.name}
 *   selectable
 * />
 */
export function DataListBlock<T>({
  tableId,
  title,
  views,
  view,
  onViewChange,
  viewsLabel = "Vista",
  viewsVariant = "tabs",
  showCount = true,
  description,
  noun,
  rows,
  columns,
  cells,
  getRowId,
  getRowLabel,
  searchBy,
  searchPlaceholder = "Buscar por nombre",
  renderListItem,
  selectable = false,
  selected: selectedProp,
  onSelectedChange,
  recordActions,
  onActionsPlacementChange,
  gender = "m",
  pageSize = DEFAULT_PAGE_SIZE,
  emptyState,
  noMatch,
  loading = false,
  actions,
  filters,
  fit = false,
  fitMinWidth = DEFAULT_FIT_MIN_WIDTH,
  className,
}: DataListBlockProps<T>) {
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(0);
  const [ownSelected, setOwnSelected] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  /** «Ver seleccionados»: la lista se queda solo con lo marcado, como un filtro más. */
  const [onlySelectedWanted, setOnlySelected] = React.useState(false);

  const config = useTableConfig(tableId, columns);
  const drag = useColumnDrag({ axis: "x", onReorder: config.moveColumn });

  const isControlled = selectedProp !== undefined;
  const selected = isControlled ? selectedProp : ownSelected;
  const commitSelected = (next: ReadonlySet<string>) => {
    if (!isControlled) setOwnSelected(next);
    onSelectedChange?.(next);
  };

  // Sin nada marcado el filtro se apaga solo: no hay qué ver.
  const onlySelected = onlySelectedWanted && selected.size > 0;
  // La regla de todos los buscadores: todas las palabras, sin tildes, y un celular escrito como sea.
  const filtered = React.useMemo(() => {
    const pool = onlySelected
      ? rows.filter((row) => selected.has(getRowId(row)))
      : rows;
    if (!query.trim() || !searchBy) return pool;
    return pool.filter((row) => matchesSearchText(searchBy(row), query));
  }, [rows, query, searchBy, onlySelected, selected, getRowId]);

  const lazy = useLazyRows({
    total: filtered.length,
    enabled: config.isLazy,
    step: pageSize,
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = config.isLazy
    ? filtered.slice(0, lazy.count)
    : filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  // Sin `renderListItem` no hay nada que dibujar en modo lista, así que la
  // preferencia guardada se ignora en vez de dejar el cuerpo en blanco.
  // Con `fit`, si el marco no deja sitio para leer las columnas (teléfono, tableta, menú abierto), se lee como lista.
  const frameRef = React.useRef<HTMLDivElement>(null);
  const frameWidth = useElementWidth(frameRef);
  const isNarrow = fit && frameWidth > 0 && frameWidth < fitMinWidth;
  const asList =
    (config.view === "list" || isNarrow) && Boolean(renderListItem);
  // Exactamente las columnas que se pintan: las de `config.columns` más la de
  // la casilla. Las fijas ya están dentro de `columns`, así que sumarlas aparte
  // creaba una columna fantasma que desalineaba la última con la cabecera.
  // Con el menú por fila no hay selección: se actúa sobre una, ahí mismo.
  const usesCheckbox = selectable && config.rowControl === "checkbox";

  const toggleRow = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    commitSelected(next);
  };

  const allOnPageSelected =
    visible.length > 0 && visible.every((row) => selected.has(getRowId(row)));

  const togglePage = () => {
    const next = new Set(selected);
    for (const row of visible) {
      if (allOnPageSelected) next.delete(getRowId(row));
      else next.add(getRowId(row));
    }
    commitSelected(next);
  };

  // La pantalla necesita saberlo para no duplicar las acciones en el rail
  // cuando quien mira ha pedido tenerlas aquí.
  React.useEffect(() => {
    onActionsPlacementChange?.(config.actions);
  }, [config.actions, onActionsPlacementChange]);

  // Con filas marcadas la cabecera no se sustituye: conserva título y
  // descripción, suma el recuento con su «soltar», las acciones de lo marcado
  // (si van en el marco) y «Ver seleccionados». Se apartan las vistas y las
  // acciones propias de la lista, que no hablan de lo marcado.
  const selecting = usesCheckbox && selected.size > 0;
  const showsRecordActions = selecting && config.actions === "inline";
  // El mismo reparto que hace la barra: con un registro entran también las
  // individuales; con varios se caen y el recuento pasa a la etiqueta.
  const singleActions = (recordActions ?? []).filter((action) =>
    action.scope.includes("single"),
  );
  const rowActions: RowAction[] = singleActions.map((action) => ({
    id: action.id,
    label: action.label,
    icon: action.icon,
    tone: action.tone,
    blockedReason: action.blockedReason,
    onSelect: action.onSelect,
  }));
  const hasRowActions = selectable && rowActions.length > 0;
  const colSpan =
    config.columns.length + (usesCheckbox ? 1 : 0) + (hasRowActions ? 1 : 0);
  /* Las acciones de un registro operan sobre lo marcado. Abrir el menú de una
     fila —el «⋮» o el clic derecho— la deja como la única marcada, igual que
     en un explorador de archivos: así la acción cae sobre esa fila. */
  const focusRow = (id: string) => (open: boolean) => {
    if (open && !(selected.size === 1 && selected.has(id)))
      commitSelected(new Set([id]));
  };
  // Toda tabla con acciones de registro tiene su columna «Acciones»: el «⋮» si hay varias, la acción si es una.
  const rowMenuFor = (row: T) =>
    hasRowActions ? (
      <RowActionsMenu
        rowLabel={getRowLabel?.(row)}
        actions={rowActions}
        onOpenChange={focusRow(getRowId(row))}
      />
    ) : null;
  /** El clic derecho de una fila: las mismas acciones individuales, en cualquier modo de fila. */
  const withContextMenu = (row: T, element: React.ReactElement) =>
    selectable && rowActions.length > 0 ? (
      <RowContextMenu
        key={getRowId(row)}
        rowLabel={getRowLabel?.(row)}
        actions={rowActions}
        onOpenChange={focusRow(getRowId(row))}
      >
        {element}
      </RowContextMenu>
    ) : (
      element
    );

  /* Picar en la fila la marca: la casilla sigue siendo el control accesible,
     esto es el atajo de ratón. Un clic que nace en un control de la fila —un
     botón, un enlace, el propio menú— es suyo y no toca la selección. */
  const rowClickProps = (id: string) =>
    usesCheckbox
      ? {
          onClick: (event: React.MouseEvent) => {
            if (
              (event.target as HTMLElement).closest(
                "button,a,input,label,[role=checkbox],[role=menu]",
              )
            )
              return;
            toggleRow(id);
          },
          className: "cursor-pointer",
        }
      : {};

  // El mismo reparto que la barra: lo de a diario a la vista y lo plegado tras el «⋮».
  const headerTiers = railSelectionTiers(
    recordActions ?? [],
    selected.size,
    HEADER_INLINE_LIMIT,
  );
  // Como en la barra: al cambiar de contexto (nada, uno, varios) las acciones vuelven a entrar escalonadas.
  const animKey = useContextChangeKey(
    selected.size === 0 ? "none" : selected.size === 1 ? "single" : "bulk",
  );
  /** El radio del destello de entrada: el de los botones de la cabecera. */
  const flashRadius = "rounded-[min(var(--radius-md),12px)]";
  const toggleOnlySelected = () => {
    setOnlySelected(!onlySelected);
    setPage(0);
  };

  const shell = (
    <TableShell
      className={className}
      title={
        <>
          <span className="min-w-0 truncate">{title}</span>
          {showCount && (
            <Badge variant="neutral" className="shrink-0">
              {filtered.length.toLocaleString("es-CO")}
            </Badge>
          )}
        </>
      }
      description={description}
      surface={asList ? "header" : "card"}
      loading={loading}
      empty={visible.length === 0}
      emptyState={
        noMatch ? <NoMatch {...noMatch} /> : emptyState ?? (
          <p className="py-6 text-center text-sm text-text-muted">
            {query
              ? "Nada que coincida con esta búsqueda."
              : `Todavía no hay ${noun}.`}
          </p>
        )
      }
      actions={
        <>
          {/* Con algo marcado: sus acciones en iconos (el nombre, al pasar por encima) y lo plegado tras el «⋮».
              Solo salen las que comparten todos los marcados. */}
          {showsRecordActions && (
            <TooltipProvider>
              <span
                className="flex items-center gap-1"
                role="group"
                aria-label="Acciones de lo marcado"
              >
                {headerTiers.inline.length === 0 &&
                  headerTiers.folded.length === 0 && (
                    <AnimatedActionItem
                      animKey={animKey}
                      staggerIndex={1}
                      skipColorFlash
                    >
                      <span className="px-1 text-xs text-text-muted">
                        Sin acciones en común
                      </span>
                    </AnimatedActionItem>
                  )}
                {headerTiers.inline.map((action, index) => (
                  <AnimatedActionItem
                    key={action.id}
                    animKey={animKey}
                    staggerIndex={1 + index}
                    className={flashRadius}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="icon-sm"
                          variant={
                            action.tone === "danger" ? "destructive" : "outline"
                          }
                          aria-label={railActionLabel(action, selected.size)}
                          disabled={Boolean(action.blockedReason)}
                          onClick={() => action.onSelect?.()}
                        >
                          {smallIcon(action.icon)}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {action.blockedReason ??
                          railActionLabel(action, selected.size)}
                      </TooltipContent>
                    </Tooltip>
                  </AnimatedActionItem>
                ))}
                {headerTiers.folded.length > 0 && (
                  <AnimatedActionItem
                    animKey={animKey}
                    staggerIndex={1 + headerTiers.inline.length}
                    className={flashRadius}
                  >
                    <DropdownMenu>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon-sm"
                              variant="outline"
                              aria-label="Más acciones"
                            >
                              <EllipsisVertical />
                            </Button>
                          </DropdownMenuTrigger>
                        </TooltipTrigger>
                        <TooltipContent>Más acciones</TooltipContent>
                      </Tooltip>
                      <DropdownMenuContent align="end" className="min-w-[19rem]">
                        {headerTiers.folded.map((action) => (
                          <DropdownMenuItem
                            key={action.id}
                            disabled={Boolean(action.blockedReason)}
                            title={action.blockedReason ?? undefined}
                            variant={
                              action.tone === "danger"
                                ? "destructive"
                                : undefined
                            }
                            onSelect={() => action.onSelect?.()}
                          >
                            {smallIcon(action.icon)}
                            <span className="leading-tight">
                              {railActionLabel(action, selected.size)}
                            </span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </AnimatedActionItem>
                )}
              </span>
            </TooltipProvider>
          )}
          {/* «Ver seleccionados» filtra la lista a lo marcado; puesto, se lee «Ver todos» para volver. */}
          {selecting && (
            <AnimatedActionItem
              animKey={animKey}
              staggerIndex={
                1 +
                (showsRecordActions
                  ? headerTiers.inline.length +
                    (headerTiers.folded.length > 0 ? 1 : 0)
                  : 0)
              }
              skipColorFlash
            >
              <Button
                size="sm"
                variant={onlySelected ? "secondary" : "outline"}
                aria-pressed={onlySelected}
                title={`${selected.size} ${selectionWord(selected.size, gender)}`}
                onClick={toggleOnlySelected}
              >
                <ListChecks />
                {onlySelected
                  ? "Ver todos"
                  : `Ver seleccionados (${selected.size})`}
              </Button>
            </AnimatedActionItem>
          )}
          {/* El orden de la cabecera es el mismo en todas las listas: buscador, vistas, filtros, acciones y columnas. */}
          {searchBy && (
            <span className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
              <Input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(0);
                }}
                placeholder={searchPlaceholder ?? `Buscar en ${noun}`}
                aria-label={searchPlaceholder ?? `Buscar en ${noun}`}
                className="h-8 w-full pl-8 pr-8 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Borrar la búsqueda"
                  onClick={() => {
                    setQuery("");
                    setPage(0);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </span>
          )}
          {!selecting &&
            views &&
            views.length > 1 &&
            view !== undefined &&
            onViewChange && (
              <DataListViews
                views={views}
                value={view}
                onChange={(id) => {
                  setPage(0);
                  onViewChange(id);
                }}
                label={viewsLabel}
                variant={viewsVariant}
              />
            )}
          {filters}
          {!selecting && actions}
          <TableConfigButton config={config} noun={noun} />
        </>
      }
      footer={
        config.isLazy ? (
          <LazyRowsSummary lazy={lazy} total={filtered.length} noun={noun} />
        ) : (
          <>
            <p className="text-xs text-text-muted">
              Página {currentPage + 1} de {pageCount} · {filtered.length} {noun}
            </p>
            <div className="ml-auto flex gap-2">
              <Button
                size="xs"
                variant="outline"
                disabled={currentPage === 0}
                onClick={() => setPage(currentPage - 1)}
              >
                Anterior
              </Button>
              <Button
                size="xs"
                variant="outline"
                disabled={currentPage >= pageCount - 1}
                onClick={() => setPage(currentPage + 1)}
              >
                Siguiente
              </Button>
            </div>
          </>
        )
      }
    >
      {asList ? (
        <ListItemGroup className="py-2">
          {visible.map((row) => {
            const id = getRowId(row);
            return (
              <React.Fragment key={id}>
                {withContextMenu(
                  row,
                  <div className="contents">
                    {renderListItem?.(row, {
                      selected: selected.has(id),
                      toggle: () => toggleRow(id),
                      checkbox: usesCheckbox ? (
                        <Checkbox
                          checked={selected.has(id)}
                          onCheckedChange={() => toggleRow(id)}
                          aria-label={`Seleccionar ${getRowLabel?.(row) ?? id}`}
                        />
                      ) : null,
                      menu: rowMenuFor(row),
                    })}
                  </div>,
                )}
              </React.Fragment>
            );
          })}
        </ListItemGroup>
      ) : (
        <Table className={fit ? FIT_TABLE : undefined}>
          <TableHeader>
            <TableRow>
              {usesCheckbox && (
                <TableHead className="w-10 text-center">
                  <Checkbox
                    checked={allOnPageSelected}
                    onCheckedChange={togglePage}
                    aria-label="Seleccionar la página"
                  />
                </TableHead>
              )}
              <ConfigurableHeaderCells
                config={config}
                drag={drag}
                cells={cells}
              />
              {/* Con `fit` la tabla es `table-fixed` y un `w-px` dejaría el título en «Acc»: se le da lo que pide. */}
              {hasRowActions && (
                <TableHead className={`table-pinned-head sticky right-0 z-[1] whitespace-nowrap text-right ${fit ? "w-24" : "w-px"}`}>
                  Acciones
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => {
              const id = getRowId(row);
              return withContextMenu(
                row,
                <TableRow
                  key={id}
                  data-state={selected.has(id) ? "selected" : undefined}
                  {...rowClickProps(id)}
                >
                  {usesCheckbox && (
                    <TableCell className="text-center">
                      <Checkbox
                        checked={selected.has(id)}
                        onCheckedChange={() => toggleRow(id)}
                        aria-label={`Seleccionar ${getRowLabel?.(row) ?? id}`}
                      />
                    </TableCell>
                  )}
                  <ConfigurableRowCells
                    config={config}
                    cells={cells}
                    row={row}
                  />
                  {hasRowActions && (
                    <TableCell className="table-pinned-cell sticky right-0 z-[1] w-px whitespace-nowrap text-right">
                      {rowMenuFor(row)}
                    </TableCell>
                  )}
                </TableRow>,
              );
            })}
            {config.isLazy && (
              <LazyRowsSentinel lazy={lazy} colSpan={colSpan} noun={noun} />
            )}
          </TableBody>
        </Table>
      )}
    </TableShell>
  );
  // Solo con `fit` se mide el marco: el resto de listas no cambia de forma.
  return fit ? (
    <div ref={frameRef} className="min-w-0">
      {shell}
    </div>
  ) : (
    shell
  );
}
