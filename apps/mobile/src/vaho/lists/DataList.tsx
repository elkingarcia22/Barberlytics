import { FlashList } from "@shopify/flash-list";
import { matchesSearchText } from "@/lib/search/personSearch";
import { Stack } from "expo-router";
import * as React from "react";
import { AccessibilityInfo, Platform, RefreshControl, View } from "react-native";

import { Button } from "~/vaho/primitives";
import { EmptyState, SkeletonRow, toast } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { ContextMenu } from "~/vaho/overlays/ContextMenu";
import { SearchField, useAnnounceCount, useScreenSearch } from "~/vaho/search";
import { SelectMark } from "~/vaho/selection/SelectMark";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { ListItem, type ListItemProps } from "./ListItem";
import { SwipeRow, type SwipeAction } from "./SwipeRow";

/**
 * DataList: el `DataListBlock` de la web en el teléfono (ola D). FlashList v2 por debajo. Cada
 * pantalla dice una vez cómo se lee un registro en una fila (`item`); no hay columnas. Trae la
 * búsqueda de la cabecera del sistema, deslizar para actualizar, carga al llegar al final, modo
 * selección («Seleccionar» / «Listo») con la barra de abajo, vacío, sin resultados y error.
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
  /** Dónde va al deslizar; sin él, solo en el «⋯» y en la barra. */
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
  selectable?: boolean;
  /** Lo que en la web era el total al pie: «128 clientes». */
  summary?: string;
  /** Lo fijo encima de las filas (segmentado de vistas, chips de filtros). */
  header?: React.ReactNode;
}

const SKELETON_ROWS = 6;

export function DataList<T>({
  rows,
  getRowId,
  item,
  noun,
  nounPlural = `${noun}s`,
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
  actions = [],
  selectable = false,
  title,
  summary,
  header,
}: DataListProps<T>) {
  const { theme } = useVahoTheme();
  const [localQuery, setLocalQuery] = React.useState("");
  const query = server ? server.search : localQuery;
  const setQuery = server ? server.onSearchChange : setLocalQuery;
  const [selecting, setSelecting] = React.useState(false);
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [refreshing, setRefreshing] = React.useState(false);

  const visible = React.useMemo(() => {
    if (server || !searchBy || !query.trim()) return rows;
    // La misma regla que en la web: palabras en cualquier orden, sin tildes, y celulares por sus cifras.
    return rows.filter((row) => matchesSearchText(searchBy(row), query));
  }, [rows, server, searchBy, query]);

  const toggle = (id: string) => {
    haptic("selection");
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const exitSelection = () => {
    setSelecting(false);
    setSelected(new Set());
  };
  const enterSelection = (id?: string) => {
    haptic("selection");
    setSelecting(true);
    if (id) setSelected(new Set([id]));
  };

  const refresh = onRefresh
    ? async () => {
        setRefreshing(true);
        try {
          await onRefresh();
        } catch {
          // Lo que ya estaba en la lista sigue ahí: basta un aviso, no una pantalla de error.
          toast.error("No se pudo actualizar la lista", { description: "Desliza hacia abajo para intentarlo otra vez." });
        } finally {
          setRefreshing(false);
        }
      }
    : undefined;

  const pickedRows = visible.filter((row) => selected.has(getRowId(row)));
  const barActions = selected.size > 1 ? actions.filter((a) => a.bulk) : actions;
  const swipeFor = (row: T, side: "leading" | "trailing"): SwipeAction[] =>
    actions.filter((a) => a.swipe === side).map((a) => ({ ...a, onPress: () => a.onPress([row]) }));

  // En la cabecera cabe poco entre «Todos» y «Listo»: «2 seleccionados». El lector oye el sustantivo.
  const countLabel = `${selected.size} ${selected.size === 1 ? "seleccionado" : "seleccionados"}`;
  const countSpoken = `${selected.size} ${selected.size === 1 ? noun : nounPlural} ${selected.size === 1 ? "seleccionado" : "seleccionados"}`;
  // El número marcado va en el título (el `rail-selection-chip` de la web); el lector lo oye al cambiar.
  React.useEffect(() => {
    if (selecting && selected.size > 0) AccessibilityInfo.announceForAccessibility(countSpoken);
  }, [selecting, selected.size, countSpoken]);

  // La búsqueda va en la cabecera del sistema (UISearchController / la barra de Android). En la web
  // de Expo no existe: un campo encima de la lista.
  const searchable = Boolean(searchBy || server);
  const { isNative: nativeSearch } = useScreenSearch({ onChangeText: setQuery, placeholder: searchPlaceholder, enabled: searchable });
  useAnnounceCount(query, server ? server.total : visible.length, noun, nounPlural);
  const stackOptions = {
    ...(selecting
      ? {
          title: selected.size ? countLabel : "Seleccionar",
          headerLeft: () => (
            <Button variant="ghost" size="sm" onPress={() => setSelected(new Set(visible.map(getRowId)))}>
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
          headerRight: selectable
            ? () => (
                <Button variant="ghost" size="sm" onPress={() => enterSelection()}>
                  Seleccionar
                </Button>
              )
            : undefined,
        }),
  };

  const listHeader = (
    <View className="gap-3 pb-2">
      {!nativeSearch && searchable ? <SearchField className="px-4 pt-3" value={query} onChangeText={setQuery} placeholder={searchPlaceholder} /> : null}
      {header}
      {summary ? (
        <Text size="sm" tone="muted" className="px-4">
          {summary}
        </Text>
      ) : null}
    </View>
  );

  const footer = server ? (
    server.loadError ? (
      <View className="flex-row items-center justify-center gap-2 py-4">
        <Text size="sm" tone="muted">
          No se pudo cargar más.
        </Text>
        <Button variant="link" size="sm" onPress={server.onLoadMore}>
          Intentar de nuevo
        </Button>
      </View>
    ) : server.loadingMore ? (
      <View>
        <SkeletonRow />
        <SkeletonRow />
      </View>
    ) : null
  ) : null;

  const empty = loading ? (
    <View>
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <SkeletonRow key={i} />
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
        extraData={[selecting, selected]}
        renderItem={({ item: row, index }) => {
          const id = getRowId(row);
          const isSelected = selected.has(id);
          const spec = item(row, { selected: isSelected, selecting });
          const listItem = (
            <ListItem
              {...spec}
              leading={selecting ? <SelectMark kind="checkbox" checked={isSelected} /> : spec.leading}
              selected={isSelected}
              separator={index < visible.length - 1}
              accessory={selecting || !onRowPress ? "none" : "chevron"}
              accessibilityHint={selecting ? (isSelected ? "Toca para quitarlo" : "Toca para marcarlo") : undefined}
              onPress={selecting ? () => toggle(id) : onRowPress ? () => onRowPress(row) : undefined}
              // Android: mantener pulsado entra en la selección. En iOS es el menú contextual (ola D, decisión 3).
              onLongPress={selectable && !selecting && Platform.OS === "android" ? () => enterSelection(id) : undefined}
            />
          );
          if (selecting) return listItem;
          // Mantener pulsado: todas las acciones de la fila. En Android, si la lista selecciona, la
          // pulsación larga ya es «seleccionar» (Material) y las acciones quedan al deslizar y en la barra.
          const withMenu =
            actions.length > 0 && (Platform.OS === "ios" || !selectable) ? (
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
          const leading = swipeFor(row, "leading");
          const trailing = swipeFor(row, "trailing");
          if (leading.length === 0 && trailing.length === 0) return withMenu;
          return (
            <SwipeRow rowLabel={spec.accessibilityLabel ?? [spec.title, spec.description].filter(Boolean).join(", ")} leading={leading} trailing={trailing} onPress={onRowPress ? () => onRowPress(row) : undefined}>
              {withMenu}
            </SwipeRow>
          );
        }}
      />
      {selecting && selected.size > 0 && barActions.length > 0 ? (
        <View className="flex-row flex-wrap gap-2 border-t border-border/60 bg-background px-4 pb-8 pt-3" accessibilityRole="toolbar" accessibilityLabel={countSpoken}>
          {barActions.map((action) => (
            <Button
              key={action.id}
              size="sm"
              variant={action.tone === "danger" ? "destructive" : "outline"}
              onPress={() => {
                action.onPress(pickedRows);
                exitSelection();
              }}
            >
              {action.label}
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}
