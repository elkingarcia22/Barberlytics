import { FlashList } from "@shopify/flash-list";
import { matchesSearchText } from "@/lib/search/personSearch";
import { Stack, useNavigation } from "expo-router";
import * as React from "react";
import { BackHandler, Platform, RefreshControl, View } from "react-native";

import { selectionLabel } from "@/components/action-rail/railTiers";
import { Button } from "~/vaho/primitives";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { ScreenActionsRow, SelectionToolbar, type RailAction } from "~/vaho/actions";
import { EmptyState, SkeletonRow, toast } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { HeaderAccount } from "~/vaho/navigation/headerAccount";
import { ContextMenu } from "~/vaho/overlays/ContextMenu";
import { SearchField, useAnnounceCount } from "~/vaho/search";
import { SelectMark } from "~/vaho/selection/SelectMark";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { RecordCard } from "./ListBlockRow";
import { cn } from "~/vaho/utils";
import { ListItem, RecordsContext, rowLabel, type ListItemProps } from "./ListItem";
import { SwipeRow, type SwipeAction } from "./SwipeRow";

/**
 * DataList: el `DataListBlock` de la web en el teléfono (ola D). FlashList v2 por debajo. Cada
 * pantalla dice una vez cómo se lee un registro en una fila (`item`); no hay columnas. Trae
 * buscar (un icono de la fila de acciones que abre su campo), deslizar para actualizar, carga al llegar al final, modo
 * selección («Seleccionar», en la fila de acciones, y «Listo») con la barra de abajo, vacío, sin resultados y error.
 *
 * Cada registro es una tarjeta con margen de 16 y 10 de separación, igual que `ListSection records`.
 */

/** El mismo contrato que `useServerList` en la web (`src/components/blocks/dataListServer.ts`). */
export interface DataListServer {
  total: number;
  hasMore: boolean;
  loadingMore: boolean;
  loadError?: boolean;
  onLoadMore: () => void;
  search: string;
  onSearchChange: (text: string) => void;
  resetKey: string;
  refreshing?: boolean;
}

export interface DataListRowState {
  selected: boolean;
  selecting: boolean;
}

export type ListItemSpec = Omit<ListItemProps, "onPress" | "onLongPress" | "selected" | "separator" | "accessory">;

export interface DataListAction<T> extends Omit<SwipeAction, "onPress"> {
  /** Dónde va al deslizar; sin él, solo en el menú de la fila y en la barra. */
  swipe?: "leading" | "trailing";
  /** Con varios marcados, solo las que todos comparten. */
  bulk?: boolean;
  onPress: (rows: readonly T[]) => void;
}

export interface DataListProps<T> {
  rows: readonly T[];
  getRowId: (row: T) => string;
  item: (row: T, state: DataListRowState) => ListItemSpec;
  /** Título de la pantalla fuera del modo selección (la cabecera lo cambia al seleccionar). */
  title?: string;
  /** «cliente», «servicio»: para los vacíos y lo que lee el lector al seleccionar. */
  noun: string;
  nounPlural?: string;
  onRowPress?: (row: T) => void;
  searchBy?: (row: T) => string;
  searchPlaceholder?: string;
  server?: DataListServer;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onRefresh?: () => Promise<unknown>;
  emptyState?: React.ReactElement;
  noMatch?: { title?: string; onClear?: () => void };
  actions?: readonly DataListAction<T>[];
  /** Lo que se hace en la pantalla sin marcar nada: crear, exportar. Van en una fila encima de la lista (`ScreenActionsRow`). */
  screenActions?: readonly RailAction[];
  /** El botón de filtros, que cierra esa fila: un `FilterSheet` con `iconOnly`. */
  filters?: React.ReactNode;
  /** Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados». */
  gender?: "f" | "m";
  selectable?: boolean;
  /** Lo que en la web era el total al pie: «128 clientes». */
  summary?: string;
  /** Lo fijo encima de las filas (segmentado de vistas, chips de filtros). Va a todo el ancho: su margen es `px-page`. */
  header?: React.ReactNode;
}

/** Un registro que llega: la misma tarjeta que va a ocupar su sitio. */
const RecordSkeleton = () => (
  <RecordCard className="px-card">
    <SkeletonRow />
  </RecordCard>
);

interface DataRowProps<T> {
  id: string;
  row: T;
  item: DataListProps<T>["item"];
  actions: readonly DataListAction<T>[];
  selecting: boolean;
  isSelected: boolean;
  onRowPress?: (row: T) => void;
  onToggle: (id: string, row: T) => void;
  onEnterSelection?: (id: string, row: T) => void;
}

function swipesOf<T>(actions: readonly DataListAction<T>[], side: "leading" | "trailing", row: T): SwipeAction[] {
  return actions.filter((a) => a.swipe === side).map((a) => ({ ...a, onPress: () => a.onPress([row]) }));
}

function DataRowView<T>({ id, row, item, actions, selecting, isSelected, onRowPress, onToggle, onEnterSelection }: DataRowProps<T>) {
  const spec = item(row, { selected: isSelected, selecting });
  const open = onRowPress ? () => onRowPress(row) : undefined;
  const listItem = (
    <ListItem
      {...spec}
      leading={selecting ? <SelectMark kind="checkbox" checked={isSelected} /> : spec.leading}
      selected={isSelected}
      accessibilityHint={selecting ? (isSelected ? "Toca para quitarlo" : "Toca para marcarlo") : undefined}
      onPress={selecting ? () => onToggle(id, row) : open}
      // Android: mantener pulsado entra en la selección. En iOS es el menú contextual (ola D, decisión 3).
      onLongPress={onEnterSelection && !selecting && Platform.OS === "android" ? () => onEnterSelection(id, row) : undefined}
    />
  );
  // Mantener pulsado: todas las acciones de la fila. En Android, si la lista selecciona, la
  // pulsación larga ya es «seleccionar» (Material) y las acciones quedan al deslizar y en la barra.
  const hasMenu = !selecting && actions.length > 0 && (Platform.OS === "ios" || !onEnterSelection);
  const withMenu = hasMenu ? (
    <ContextMenu
      title={spec.title}
      items={actions.map((a) => ({ id: a.id, label: a.label, destructive: a.tone === "danger" }))}
      onSelect={(actionId) => actions.find((a) => a.id === actionId)?.onPress([row])}
    >
      {listItem}
    </ContextMenu>
  ) : (
    listItem
  );
  const leading = selecting ? [] : swipesOf(actions, "leading", row);
  const trailing = selecting ? [] : swipesOf(actions, "trailing", row);
  return (
    <RecordsContext.Provider value>
      <RecordCard className={cn("mx-page mb-2.5", isSelected && "border-primary")}>
        {leading.length + trailing.length > 0 ? (
          <SwipeRow rowId={id} rowLabel={spec["aria-label"] ?? rowLabel(spec)} leading={leading} trailing={trailing} onPress={open}>
            {withMenu}
          </SwipeRow>
        ) : (
          withMenu
        )}
      </RecordCard>
    </RecordsContext.Provider>
  );
}

/** Con `memo`, marcar una fila repinta esa y no las quince que se ven. */
const DataRow = React.memo(DataRowView) as typeof DataRowView;

const NO_ACTIONS: readonly never[] = [];
const SKELETON_ROWS = 6;

export function DataList<T>({
  rows,
  getRowId,
  item,
  noun,
  nounPlural: plural,
  onRowPress,
  searchBy,
  searchPlaceholder = "Buscar",
  server,
  loading = false,
  error,
  onRetry,
  onRefresh,
  emptyState,
  noMatch,
  actions = NO_ACTIONS,
  screenActions = NO_ACTIONS,
  filters,
  gender = "m",
  selectable = false,
  title,
  summary,
  header,
}: DataListProps<T>) {
  const { theme } = useVahoTheme();
  const nounPlural = plural ?? `${noun}s`;
  const [localQuery, setLocalQuery] = React.useState("");
  const query = server ? server.search : localQuery;
  const setQuery = server ? server.onSearchChange : setLocalQuery;
  const [selecting, setSelecting] = React.useState(false);
  const [selected, setSelected] = React.useState<ReadonlyMap<string, T>>(new Map());
  const [refreshing, setRefreshing] = React.useState(false);

  const visible = React.useMemo(() => {
    if (server || !searchBy || !query.trim()) return rows;
    // La misma regla que en la web: palabras en cualquier orden, sin tildes, y celulares por sus cifras.
    return rows.filter((row) => matchesSearchText(searchBy(row), query));
  }, [rows, server, searchBy, query]);

  // Fijas entre renders: las reciben las filas, y con otra función cada una se repintaría.
  const toggle = React.useCallback((id: string, row: T) => {
    haptic("selection");
    setSelected((prev) => {
      const next = new Map(prev);
      if (!next.delete(id)) next.set(id, row);
      return next;
    });
  }, []);
  const enterSelection = React.useCallback((id: string, row: T) => {
    haptic("selection");
    setSelecting(true);
    setSelected(new Map([[id, row]]));
  }, []);
  const startSelection = () => {
    haptic("selection");
    setSelecting(true);
  };
  const exitSelection = React.useCallback(() => {
    setSelecting(false);
    setSelected(new Map());
  }, []);
  const selectVisible = () => setSelected((prev) => new Map([...prev, ...visible.map((row) => [getRowId(row), row] as const)]));

  // El atrás de Android sale de la selección antes que de la pantalla. Con una hoja encima («Más»), el atrás es suyo.
  const navigation = useNavigation();
  React.useEffect(() => {
    if (!selecting) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!navigation.isFocused()) return false;
      exitSelection();
      return true;
    });
    return () => listener.remove();
  }, [selecting, navigation, exitSelection]);

  const refresh = onRefresh
    ? async () => {
        setRefreshing(true);
        try {
          await onRefresh();
        } catch {
          // Lo que ya estaba en la lista sigue ahí: basta un aviso, no una pantalla de error.
          toast.error("No se pudo actualizar la lista", { description: "Desliza hacia abajo para intentarlo otra vez." });
        }
        setRefreshing(false);
      }
    : undefined;

  // Lo marcado sigue marcado al buscar otra cosa: se cuenta y se actúa sobre lo mismo, se vea o no.
  // Lo que está en la lista va en su orden y al día; lo que ya no está, como era al marcarlo.
  const present = selected.size > 0 ? rows.filter((row) => selected.has(getRowId(row))) : NO_ACTIONS;
  const presentIds = new Set(present.map(getRowId));
  const pickedRows: readonly T[] = [...present, ...[...selected].filter(([id]) => !presentIds.has(id)).map(([, row]) => row)];
  const barActions = actions.map((action): RailAction => ({
    id: action.id,
    label: action.label,
    icon: action.icon,
    tone: action.tone === "danger" ? "danger" : "default",
    scope: action.bulk ? ["single", "bulk"] : ["single"],
    onSelect: () => action.onPress(pickedRows),
  }));
  const rowActions: readonly RailAction[] = selectable
    ? [...screenActions, { id: "select", label: "Seleccionar", icon: "check", scope: ["screen"], onSelect: startSelection }]
    : screenActions;

  // En la cabecera cabe poco entre «Todos» y «Listo»: «2 seleccionados». El lector lo oye desde la barra.
  const countLabel = selectionLabel(selected.size, gender);

  // Buscar es un icono más de la fila: el campo sale debajo y se queda mientras haya algo escrito.
  const searchable = Boolean(searchBy || server);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const showsSearch = searchable && (searchOpen || query !== "");
  const closeSearch = () => {
    setQuery("");
    setSearchOpen(false);
  };
  const foundCount = server ? server.total : visible.length;
  useAnnounceCount(query, foundCount, noun, nounPlural);
  // Mientras se busca, al lado de los iconos va lo encontrado: el total de siempre ya no es cierto.
  const headline = query.trim() ? `${foundCount} ${foundCount === 1 ? noun : nounPlural}` : summary;
  const stackOptions = {
    ...(selecting
      ? {
          title: selected.size ? countLabel : "Seleccionar",
          headerLeft: () => (
            <Button variant="ghost" size="sm" onPress={selectVisible}>
              {server ? `Los ${visible.length} cargados` : "Todos"}
            </Button>
          ),
          headerRight: () => (
            <Button variant="ghost" size="sm" onPress={exitSelection}>
              Listo
            </Button>
          ),
        }
      : {
          // Cada clave va explícita: la navegación funde las opciones y una que falta se queda como estaba.
          title,
          headerLeft: undefined,
          headerRight: () => <HeaderAccount />,
        }),
  };

  const listHeader = (
    <View className="gap-3 pb-2">
      {header}
      <ScreenActionsRow
        actions={selecting ? NO_ACTIONS : rowActions}
        title={title}
        search={searchable ? { label: searchPlaceholder, isOpen: showsSearch, onToggle: showsSearch ? closeSearch : () => setSearchOpen(true) } : undefined}
        filters={selecting ? undefined : filters}
        // Alineado con el texto de las filas, como el título de una `ListSection`.
        leading={
          headline ? (
            <Text size="sm" tone="muted" className="pl-card">
              {headline}
            </Text>
          ) : undefined
        }
        className={cn("px-page", !header && "pt-2")}
      />
      {showsSearch ? <SearchField className="px-page" value={query} onChangeText={setQuery} placeholder={searchPlaceholder} autoFocus={searchOpen} onCancel={closeSearch} /> : null}
    </View>
  );

  // Si faltan filas por llegar, el pie enseña las que vienen.
  const continues = Boolean(server?.hasMore) && !loading && visible.length > 0;
  const footer =
    continues && server ? (
      <View className="gap-2.5 px-page">
        {server.loadError ? (
          <View className="flex-row flex-wrap items-center justify-center gap-x-2 py-2">
            <Text size="sm" tone="muted">
              No se pudo cargar más.
            </Text>
            <Button variant="link" size="sm" onPress={server.onLoadMore}>
              Intentar de nuevo
            </Button>
          </View>
        ) : (
          <>
            <RecordSkeleton />
            <RecordSkeleton />
          </>
        )}
      </View>
    ) : null;

  const empty = loading ? (
    <View className="gap-2.5 px-page">
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <RecordSkeleton key={i} />
      ))}
    </View>
  ) : error ? (
    <EmptyState icon="warning" title={error} action={onRetry ? <Button variant="outline" onPress={onRetry}>Intentar de nuevo</Button> : undefined} />
  ) : query.trim() || noMatch?.onClear ? (
    <EmptyState
      icon="search"
      title={noMatch?.title ?? `Ningún ${noun} coincide`}
      description={query.trim() ? `Nada con «${query.trim()}».` : undefined}
      action={noMatch?.onClear ? <Button variant="outline" onPress={noMatch.onClear}>Quitar filtros</Button> : undefined}
    />
  ) : (
    emptyState ?? <EmptyState icon="file" title={`Todavía no hay ${nounPlural}`} />
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={stackOptions} />
      <FlashList
        data={loading ? [] : visible}
        keyExtractor={getRowId}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: SCREEN_MARGIN }}
        ListHeaderComponent={listHeader}
        ListFooterComponent={footer}
        ListEmptyComponent={empty}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (server?.hasMore && !server.loadingMore && !server.loadError) server.onLoadMore();
        }}
        refreshControl={
          refresh ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.colors.primary} colors={[theme.colors.primary]} /> : undefined
        }
        extraData={[selecting, selected, visible.length, continues]}
        renderItem={({ item: row }) => {
          const id = getRowId(row);
          return (
            <DataRow
              id={id}
              row={row}
              item={item}
              actions={actions}
              selecting={selecting}
              isSelected={selected.has(id)}
              onRowPress={onRowPress}
              onToggle={toggle}
              onEnterSelection={selectable ? enterSelection : undefined}
            />
          );
        }}
      />
      {selecting ? <SelectionToolbar actions={barActions} selectedCount={selected.size} gender={gender} onDone={exitSelection} /> : null}
    </View>
  );
}
