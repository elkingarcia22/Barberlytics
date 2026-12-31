import * as React from "react";
import { useCompactViewport } from "@/lib/viewport";
import { matchesSearchText } from "@/lib/search/personSearch";
import { useElementWidth } from "@/lib/useElementWidth";
import { useT } from "@/i18n";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  railSelectionTiers,
  useContextChangeKey,
  type RailActionSpec,
  useScreenActionsPlace,
  useScreenMenu,
} from "@/components/action-rail";
import { TableShell } from "@/components/data-display/TableShell";
import { DataListCompactHeader, compactHeaders } from "./DataListCompactHeader";
import { DataListRecordActions, DataListSearch } from "./DataListHeader";
import { columnTotals } from "./dataListTotals";
import { DataListPager, DataListTotalsList, DataListTotalsRow, DetailToggle } from "./DataListParts";
import { uniqueById, usePickedRows, type DataListServer } from "./dataListServer";
import { DataListViews, type DataListView } from "./DataListViews";
import {
  ConfigurableHeaderCells,
  ConfigurableRowCells,
  LazyListSentinel,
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

/** Con filas marcadas, cuántas acciones caben como icono en la cabecera antes de plegar el resto. */
const HEADER_INLINE_LIMIT = 3;
/** Lo mismo en pantalla chica, donde la fila también lleva «Ver seleccionados» y «Listo». */
const COMPACT_INLINE_LIMIT = 1;

export interface DataListNoMatch {
  title: string;
  description?: string;
  /** Quita los filtros. Sin esto no hay botón. */
  onClear?: () => void;
  clearLabel?: string;
  testId?: string;
  /** Otra salida según lo buscado («Crear cliente» con ese celular). */
  action?: (query: string) => React.ReactNode;
}

/** Nada pasa los filtros: lo dice y ofrece quitarlos, sin parecerse a una lista que aún no empieza. */
function NoMatch({ title, description, onClear, clearLabel, testId, action, query }: DataListNoMatch & { query: string }) {
  const t = useT();
  return (
    <EmptyState
      variant="filtered"
      title={title}
      description={description}
      action={
        onClear || action ? (
          <>
            {onClear && (
              <Button size="sm" variant="outline" onClick={onClear} data-testid={testId}>
                {clearLabel ?? t("blocks.clearFilters")}
              </Button>
            )}
            {action?.(query)}
          </>
        ) : undefined
      }
    />
  );
}

/** Lo que el bloque le cuenta a quien dibuja una fila de la vista lista. */
export interface DataListRowState {
  selected: boolean;
  toggle: () => void;
  /**
   * La casilla de la fila, o `null` si quien mira eligió operarlas por menú.
   * Va en `leading`; no lo construyas tú, para que respete la preferencia.
   */
  checkbox: React.ReactNode;
  /** El botón que despliega el detalle, o `null` si la lista no tiene (`renderDetail`). Va junto a las acciones. */
  detailToggle: React.ReactNode;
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
  /**
   * El detalle de una fila, que se abre debajo de ella: lo que compone una cuenta, las citas de un pago. `null`
   * en las filas que no tienen. Para editar o ver mucho, un cajón.
   */
  renderDetail?: (row: T) => React.ReactNode;
  /**
   * La colección vive en el servidor: buscar, pasar de página y bajar se lo piden a él, y `rows` es lo que ya
   * llegó. Sale de `useServerList` (`@/lib/query`). Con él, `searchBy` no hace falta.
   */
  server?: DataListServer;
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
   * Cuántos filtros hay puestos en `filters` cuando no van en un `FilterPanel` (que se cuenta solo): un rango de
   * fechas, una categoría. En pantalla chica `filters` vive dentro de una hoja y su botón dice esta cifra.
   */
  filterCount?: number;
  /**
   * Es la lista de la pantalla: por debajo de 1024 px lleva sus acciones (`ScreenActions`, `PageActions`) en la
   * cabecera, encima del buscador. Sin ella van arriba, antes del contenido. En una ficha con varias listas, ninguna.
   */
  hostsScreenActions?: boolean;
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
/** Con `fit` y alguna columna ajustada: lo que se le guarda a cada una de las demás. */
const FIT_COLUMN_MIN_PX = 112;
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
 * Por debajo de 1024 px las filas van en tarjetas y la cabecera trae la acción
 * principal, «⋮» y «Filtros» en una fila, con el buscador debajo.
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
  viewsLabel: viewsLabelProp,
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
  searchPlaceholder: searchPlaceholderProp,
  renderListItem,
  renderDetail,
  server,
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
  filterCount,
  hostsScreenActions = false,
  fit = false,
  fitMinWidth = DEFAULT_FIT_MIN_WIDTH,
  className,
}: DataListBlockProps<T>) {
  const [ownQuery, setOwnQuery] = React.useState("");
  const query = server ? server.search : ownQuery;
  const setQuery = server ? server.onSearchChange : setOwnQuery;
  const [page, setPage] = React.useState(0);
  const [ownSelected, setOwnSelected] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [openDetails, setOpenDetails] = React.useState<ReadonlySet<string>>(() => new Set());
  const detailId = React.useId();
  // Otra búsqueda, otro filtro u otro orden en el servidor: la página 4 de la lista anterior ya no es nada.
  const [seenResetKey, setSeenResetKey] = React.useState(server?.resetKey);
  if (seenResetKey !== server?.resetKey) {
    setSeenResetKey(server?.resetKey);
    setPage(0);
  }
  /** «Ver seleccionados»: la lista se queda solo con lo marcado, como un filtro más. */
  const [onlySelectedWanted, setOnlySelected] = React.useState(false);

  const config = useTableConfig(tableId, columns);
  const drag = useColumnDrag({ axis: "x", onReorder: config.moveColumn });

  const isControlled = selectedProp !== undefined;
  const selected = isControlled ? selectedProp : ownSelected;
  const loaded = React.useMemo(() => (server ? uniqueById(rows, getRowId) : rows), [server, rows, getRowId]);
  const { pickedRows, remember } = usePickedRows(loaded, selected, getRowId, Boolean(server));
  const commitSelected = (next: ReadonlySet<string>) => {
    remember(next);
    if (!isControlled) setOwnSelected(next);
    onSelectedChange?.(next);
  };

  // Sin nada marcado el filtro se apaga solo: no hay qué ver.
  const onlySelected = onlySelectedWanted && selected.size > 0;
  // La regla de todos los buscadores: todas las palabras, sin tildes, y un celular escrito como sea.
  const matching = React.useMemo(() => {
    const pool = onlySelected
      ? loaded.filter((row) => selected.has(getRowId(row)))
      : loaded;
    if (server || !query.trim() || !searchBy) return pool;
    return pool.filter((row) => matchesSearchText(searchBy(row), query));
  }, [loaded, server, query, searchBy, onlySelected, selected, getRowId]);
  const filtered = server && onlySelected ? pickedRows : matching;
  // Lo marcado ya está todo aquí; lo demás puede tener filas por llegar.
  const remote = server && !onlySelected ? server : undefined;
  const total = remote ? remote.total : filtered.length;

  // En pantalla chica no hay páginas: se carga al llegar al final, como en la app (ola D, decisión 7).
  const compact = useCompactViewport();
  const t = useT();
  const viewsLabel = viewsLabelProp ?? t("table.view");
  const searchPlaceholder = searchPlaceholderProp ?? t("table.searchByName");
  const isLazy = config.isLazy || compact;
  const lazy = useLazyRows({
    total: filtered.length,
    enabled: isLazy,
    step: pageSize,
    remote: remote && { total: remote.total, hasMore: remote.hasMore, loading: remote.loadingMore, failed: remote.loadError, onLoadMore: remote.onLoadMore },
  });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = isLazy
    ? filtered.slice(0, lazy.count)
    : filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  // Por páginas, la que se pide puede no haber llegado: se trae sola, y mientras tanto el cuerpo es un skeleton.
  const missingRows = !isLazy && Boolean(remote?.hasMore) && filtered.length < (currentPage + 1) * pageSize;
  const pageFailed = missingRows && Boolean(remote?.loadError);
  const requestMore = remote?.onLoadMore;
  const shouldRequestPage = missingRows && !pageFailed && !remote?.loadingMore;
  React.useEffect(() => {
    if (shouldRequestPage) requestMore?.();
  }, [shouldRequestPage, requestMore]);
  const isPageLoading = missingRows && !pageFailed && visible.length === 0;

  // Sin `renderListItem` no hay nada que dibujar en modo lista, así que la
  // preferencia guardada se ignora en vez de dejar el cuerpo en blanco.
  // Con `fit`, si el marco no deja sitio para leer las columnas (teléfono, tableta, menú abierto), se lee como lista.
  const frameRef = React.useRef<HTMLDivElement>(null);
  const frameWidth = useElementWidth(frameRef);
  const isNarrow = fit && frameWidth > 0 && frameWidth < fitMinWidth;
  // Y en pantalla chica (tableta y teléfono, por debajo de 1024 px) toda lista que sabe pintarse como
  // lista lo hace: la misma decisión que la app de iOS y Android (docs/movil/olas/ola-d.md).
  const asList =
    (config.view === "list" || isNarrow || compact) && Boolean(renderListItem);
  // Exactamente las columnas que se pintan: las de `config.columns` más la de
  // la casilla. Las fijas ya están dentro de `columns`, así que sumarlas aparte
  // creaba una columna fantasma que desalineaba la última con la cabecera.
  // Con el menú por fila no hay selección: se actúa sobre una, ahí mismo.
  const usesCheckbox = selectable && config.rowControl === "checkbox";
  // En pantalla chica las casillas no están siempre a la vista: «Seleccionar» las muestra y «Listo»
  // suelta lo marcado y las esconde, como en el teléfono (ola D de Vaho en móvil).
  const [compactSelecting, setCompactSelecting] = React.useState(false);
  // Abrir el «⋮» de una fila la deja marcada para que la acción caiga sobre ella, pero no es ponerse a
  // marcar: si salieran las casillas, el menú se iría antes de abrirse.
  const [menuRowId, setMenuRowId] = React.useState<string | null>(null);
  const isMenuRowOnly = compact && !compactSelecting && menuRowId !== null && selected.size === 1 && selected.has(menuRowId);
  const isMarking = selected.size > 0 && !isMenuRowOnly;
  const showsCheckboxes = usesCheckbox && (!compact || compactSelecting || isMarking);

  const toggleRow = (id: string) => {
    setMenuRowId(null);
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
  const selecting = usesCheckbox && isMarking;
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
  const leadingColumns = (usesCheckbox ? 1 : 0) + (renderDetail ? 1 : 0);
  const trailingColumns = hasRowActions ? 1 : 0;
  const colSpan = config.columns.length + leadingColumns + trailingColumns;
  const totals = columnTotals(config.columns, cells, filtered, !remote?.hasMore && !remote?.refreshing);
  // Con `fit`, ensanchar una columna no puede dejar a las demás en nada: la tabla crece y se desplaza de lado.
  const resizedWidths = config.columns.flatMap(({ id }) => config.columnWidth(id) ?? []);
  const fitTableMinWidth =
    fit && resizedWidths.length > 0
      ? resizedWidths.reduce((sum, width) => sum + width, 0) + (colSpan - resizedWidths.length) * FIT_COLUMN_MIN_PX
      : undefined;
  const toggleDetail = (id: string) =>
    setOpenDetails((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  /** El detalle de una fila: su contenido si está abierta y el botón que la abre. */
  const detailFor = (row: T) => {
    const id = getRowId(row);
    const content = renderDetail?.(row) ?? null;
    const open = content !== null && openDetails.has(id);
    const regionId = `${detailId}-${id}`;
    return {
      regionId,
      content: open ? content : null,
      toggle: content === null ? null : <DetailToggle open={open} label={getRowLabel?.(row) ?? id} controls={regionId} onToggle={() => toggleDetail(id)} />,
    };
  };
  /* Las acciones de un registro operan sobre lo marcado. Abrir el menú de una
     fila —el «⋮» o el clic derecho— la deja como la única marcada, igual que
     en un explorador de archivos: así la acción cae sobre esa fila. */
  const focusRow = (id: string) => (open: boolean) => {
    if (open) setMenuRowId(id);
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
    compact ? COMPACT_INLINE_LIMIT : HEADER_INLINE_LIMIT,
  );
  // Como en la barra: al cambiar de contexto (nada, uno, varios) las acciones vuelven a entrar escalonadas.
  const animKey = useContextChangeKey(
    selected.size === 0 ? "none" : selected.size === 1 ? "single" : "bulk",
  );
  const toggleOnlySelected = () => {
    setOnlySelected(!onlySelected);
    setPage(0);
  };

  // Mientras se marca, la fila se esconde pero el sitio sigue siendo de esta lista: si no, saltaría arriba.
  const carriesActions = useScreenActionsPlace("list", compact && hostsScreenActions);
  const screenActions = useScreenMenu();

  const search = (text: string) => {
    setQuery(text);
    setPage(0);
  };
  const searchLabel = searchPlaceholder ?? t("table.searchIn", { noun });
  const hasSearch = Boolean(searchBy || server);
  const pickView = (id: string) => {
    setPage(0);
    onViewChange?.(id);
  };
  const hasViews = Boolean(views && views.length > 1 && view !== undefined && onViewChange);
  // En pantalla chica las vistas están en la hoja: el título dice cuál se está viendo si no es la primera.
  const pickedView = compact && hasViews && view !== views?.[0]?.id ? views?.find((item) => item.id === view) : undefined;
  const stopSelecting = () => {
    commitSelected(new Set());
    setOnlySelected(false);
    setCompactSelecting(false);
  };

  const shell = (
    <TableShell
      className={className}
      title={
        <>
          <span className="min-w-0 truncate">
            {title}
            {pickedView && ` · ${pickedView.label}`}
          </span>
          {showCount && (
            <Badge variant="neutral" className="shrink-0">
              {total.toLocaleString("es-CO")}
            </Badge>
          )}
        </>
      }
      // En el teléfono salía cortada, y sin puntero no hay cómo leerla entera.
      description={compact ? undefined : description}
      surface={asList ? "header" : "card"}
      loading={loading || isPageLoading}
      aria-busy={remote?.refreshing || undefined}
      empty={visible.length === 0}
      emptyState={
        pageFailed ? (
          <LazyListSentinel lazy={{ ...lazy, hasMore: true, failed: true, loadMore: () => requestMore?.() }} noun={noun} />
        ) : noMatch ? (
          <NoMatch {...noMatch} query={query.trim()} />
        ) : emptyState ?? (
          <p className="py-6 text-center text-sm text-text-muted">
            {query
              ? t("table.noMatch")
              : t("table.noneYet", { noun })}
          </p>
        )
      }
      actions={
        <>
          {/* Con algo marcado: sus acciones en iconos (el nombre, al pasar por encima) y lo plegado tras el «⋮».
              Solo salen las que comparten todos los marcados. */}
          {showsRecordActions && (
            <DataListRecordActions tiers={headerTiers} animKey={animKey} selectedCount={selected.size} />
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
                  ? t("table.showAll")
                  : t("table.showSelected", { n: selected.size })}
              </Button>
            </AnimatedActionItem>
          )}
          {compact && showsCheckboxes && (
            <Button size="sm" variant="secondary" className="ml-auto" onClick={stopSelecting}>
              {t("blocks.done")}
            </Button>
          )}
          {compact && !showsCheckboxes && (
            <DataListCompactHeader
              search={hasSearch ? { value: query, label: searchLabel, onChange: search } : undefined}
              views={hasViews && views && view !== undefined ? { items: views, value: view, label: viewsLabel, onChange: pickView } : undefined}
              filters={filters}
              filterCount={filterCount}
              headers={asList ? compactHeaders(columns, cells) : []}
              actions={actions}
              config={asList ? undefined : <TableConfigButton config={config} noun={noun} />}
              onSelect={usesCheckbox ? () => setCompactSelecting(true) : undefined}
              screenActions={carriesActions ? screenActions : undefined}
            />
          )}
          {/* El orden de la cabecera es el mismo en todas las listas: buscador, vistas, filtros, acciones y columnas. */}
          {!compact && (
            <>
              {hasSearch && <DataListSearch value={query} label={searchLabel} onChange={search} />}
              {!selecting && hasViews && views && view !== undefined && (
                <DataListViews views={views} value={view} onChange={pickView} label={viewsLabel} variant={viewsVariant} />
              )}
              {filters}
              {!selecting && actions}
              <TableConfigButton config={config} noun={noun} />
            </>
          )}
        </>
      }
      footer={
        isLazy ? (
          <LazyRowsSummary lazy={lazy} total={total} noun={noun} />
        ) : (
          <DataListPager page={currentPage} pageCount={pageCount} total={total} noun={noun} onPage={setPage} />
        )
      }
    >
      {asList ? (
        <>
          <ListItemGroup records className="py-2 max-lg:py-0">
          {visible.map((row) => {
            const id = getRowId(row);
            const detail = detailFor(row);
            return (
              <React.Fragment key={id}>
                {withContextMenu(
                  row,
                  <div className="contents">
                    {renderListItem?.(row, {
                      selected: selected.has(id),
                      toggle: () => toggleRow(id),
                      checkbox: showsCheckboxes ? (
                        <Checkbox
                          checked={selected.has(id)}
                          onCheckedChange={() => toggleRow(id)}
                          aria-label={t("table.selectNamed", { name: getRowLabel?.(row) ?? id })}
                        />
                      ) : null,
                      detailToggle: detail.toggle,
                      // En pantalla chica, mientras se marca, la fila solo se marca: el «⋮» le quitaría sitio al nombre.
                      menu: compact && showsCheckboxes ? null : rowMenuFor(row),
                    })}
                  </div>,
                )}
                {detail.content !== null && (
                  <div id={detail.regionId} className="px-card pb-3">
                    {detail.content}
                  </div>
                )}
              </React.Fragment>
            );
          })}
          </ListItemGroup>
          {isLazy && <LazyListSentinel lazy={lazy} noun={noun} />}
          {totals.size > 0 && <DataListTotalsList columns={config.columns} totals={totals} />}
        </>
      ) : (
        <Table className={fit ? FIT_TABLE : undefined} style={{ minWidth: fitTableMinWidth }}>
          <TableHeader>
            <TableRow>
              {usesCheckbox && (
                <TableHead className="w-10 text-center">
                  <Checkbox
                    checked={allOnPageSelected}
                    onCheckedChange={togglePage}
                    aria-label={t("table.selectPage")}
                  />
                </TableHead>
              )}
              {renderDetail && (
                <TableHead className="w-12">
                  <span className="sr-only">{t("table.detail")}</span>
                </TableHead>
              )}
              <ConfigurableHeaderCells
                resizable
                config={config}
                drag={drag}
                cells={cells}
              />
              {/* Con `fit` la tabla es `table-fixed` y un `w-px` dejaría el título en «Acc»: se le da lo que pide. */}
              {hasRowActions && (
                <TableHead className={`table-pinned-head sticky right-0 z-[1] whitespace-nowrap text-right ${fit ? "w-24" : "w-px"}`}>
                  {t("common.actions")}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => {
              const id = getRowId(row);
              const detail = detailFor(row);
              const element = withContextMenu(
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
                        aria-label={t("table.selectNamed", { name: getRowLabel?.(row) ?? id })}
                      />
                    </TableCell>
                  )}
                  {renderDetail && <TableCell className="w-12">{detail.toggle}</TableCell>}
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
              // Siempre el mismo envoltorio: si cambiara al abrir, la fila se montaría de nuevo y el botón perdería el foco.
              return (
                <React.Fragment key={id}>
                  {element}
                  {detail.content !== null && (
                    <TableRow id={detail.regionId} className="hover:bg-transparent">
                      <TableCell colSpan={colSpan} className="whitespace-normal bg-muted/30 px-card py-4">
                        {detail.content}
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
            {isLazy && (
              <LazyRowsSentinel lazy={lazy} colSpan={colSpan} noun={noun} />
            )}
          </TableBody>
          {totals.size > 0 && <DataListTotalsRow config={config} cells={cells} totals={totals} leading={leadingColumns} trailing={trailingColumns} />}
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
