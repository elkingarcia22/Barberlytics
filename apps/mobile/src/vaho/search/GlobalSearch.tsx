import * as React from "react";
import { SectionList, View } from "react-native";

import { matchesSearchText } from "@/lib/search/personSearch";
import { EmptyState } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListBlockRow } from "~/vaho/lists/ListBlockRow";
import { ListItem } from "~/vaho/lists/ListItem";
import { SwipeRow } from "~/vaho/lists/SwipeRow";
import { Button, Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { SearchField } from "./SearchField";
import { useSearchRecents, type SearchRecent } from "./searchRecents";
import { useAnnounceCount } from "./useAnnounceCount";
import { useScreenSearch } from "./useScreenSearch";

/**
 * GlobalSearch en el teléfono (ola D): una pantalla con la barra de búsqueda del sistema. Antes de
 * escribir, los recientes (se borran deslizando o con «Borrar») y lo que se puede preguntar. Al
 * escribir, grupos: registros (Clientes…), Pantallas y «Preguntar a Clipper». La misma API que la web,
 * sin ⌘K. La ruta la pone la app (`app/buscar.tsx`), que es quien sabe qué hay para buscar.
 */
export interface SearchObjectItem {
  id: string;
  title: string;
  /** Contexto tras el título, separado por puntos medios. */
  meta?: readonly string[];
  /** Lo que se lee bajo el título y no se busca («Última el 5 mar · 2 visitas»): si no, «visita» los traería a todos. */
  detail?: string;
  /** Por lo que se encuentra sin mostrarse: un celular, un correo, un alias. */
  keywords?: readonly string[];
  /** El tipo para el lector y el grupo («Cliente»). */
  kind: string;
  /** El nombre del grupo («Clientes»). */
  group: string;
  leading?: React.ReactNode;
  onSelect: () => void;
}

export interface SearchNavigateItem {
  id: string;
  /** `["Más", "Nómina"]` se lee «Más › Nómina». */
  path: readonly string[];
  onSelect: () => void;
}

export interface GlobalSearchProps {
  objects?: readonly SearchObjectItem[];
  navigate?: readonly SearchNavigateItem[];
  /** Habilita preguntar al agente con lo escrito. */
  onAsk?: (question: string) => void;
  askSuggestions?: readonly string[];
  /** Dónde se recuerdan los recientes en el teléfono; `null` para no recordarlos. */
  recentsKey?: string | null;
  placeholder?: string;
  /** Los registros vienen en camino: no se dice «Nada coincide» antes de tenerlos. */
  loading?: boolean;
  /** Por qué no llegaron los registros. Las pantallas se siguen encontrando. */
  error?: string | null;
  onRetry?: () => void;
  /** Si se encuentra por el celular: quien no lo puede ver tampoco lo busca. */
  byPhone?: boolean;
  /** Encima de todo: el aviso de sin conexión. */
  header?: React.ReactNode;
}

const ASK_LABEL = "Preguntar a Clipper";
const MAX_PER_GROUP = 5;

type Row =
  | { type: "object"; item: SearchObjectItem }
  | { type: "navigate"; item: SearchNavigateItem }
  | { type: "ask"; question: string }
  | { type: "recent"; recent: SearchRecent; item: SearchObjectItem | SearchNavigateItem };

interface Section {
  title: string;
  action?: React.ReactNode;
  /** Cuántos coinciden, si son más de los que se enseñan. */
  total?: number;
  data: Row[];
}

const pathLabel = (item: SearchNavigateItem) => item.path.join(" › ");
const objectText = (item: SearchObjectItem) => [item.title, ...(item.meta ?? []), ...(item.keywords ?? [])].join(" ");

export function GlobalSearch({ objects = [], navigate = [], onAsk, askSuggestions = [], recentsKey = "vaho.search.recents", placeholder = "Buscar clientes, pantallas…", loading = false, error = null, onRetry, byPhone = true, header }: GlobalSearchProps) {
  const [query, setQuery] = React.useState("");
  const { isNative } = useScreenSearch({ onChangeText: setQuery, placeholder });
  const { recents, push, remove, clear } = useSearchRecents(recentsKey);
  const q = query.trim();

  const open = (row: Row) => {
    if (row.type === "ask") return onAsk?.(row.question);
    const recent: SearchRecent = row.type === "recent" ? row.recent : { kind: row.type, id: row.item.id };
    push(recent);
    row.item.onSelect();
  };

  const sections: Section[] = q ? searchSections(q, objects, navigate, onAsk) : idleSections(recents, objects, navigate, askSuggestions, onAsk, clear);
  const found = sections.reduce((total, section) => total + section.data.filter((r) => r.type !== "ask").length, 0);
  // Sin los registros, el número sería falso: no se anuncia.
  useAnnounceCount(loading || error ? "" : query, found, "resultado", "resultados");

  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={(row, index) => `${row.type}-${"item" in row ? row.item.id : row.question}-${index}`}
      ListHeaderComponent={
        <View>
          {isNative ? null : <SearchField className="px-page pt-3" value={query} onChangeText={setQuery} placeholder={placeholder} autoFocus />}
          {header}
        </View>
      }
      ListFooterComponent={<SearchStatus loading={loading && q !== ""} error={error} onRetry={onRetry} />}
      ListEmptyComponent={
        error || (loading && q) ? undefined : q ? (
          <EmptyState icon="search" title="Nada coincide" description={byPhone ? `Nada con «${q}». Prueba con el celular o con otra palabra.` : `Nada con «${q}». Prueba con otra palabra.`} />
        ) : (
          <EmptyState icon="search" title="Busca lo que necesites" description={byPhone ? "Un cliente por su nombre o su celular, o una pantalla." : "Un cliente por su nombre, o una pantalla."} />
        )
      }
      renderSectionHeader={({ section }) => (
        <View className="px-page pb-1.5 pt-5">
          <View className="flex-row items-center justify-between pl-card">
            <Text variant="eyebrow" accessibilityRole="header">
              {section.title}
            </Text>
            {section.action}
            {section.total ? <Text variant="caption" tone="muted">{`${MAX_PER_GROUP} de ${section.total}`}</Text> : null}
          </View>
        </View>
      )}
      renderItem={({ item: row, index, section }) => {
        const separator = index < section.data.length - 1;
        const cell = <SearchRow row={row} separator={separator} onPress={() => open(row)} />;
        return (
          <ListBlockRow first={index === 0} last={!separator}>
            {row.type === "recent" ? (
              <SwipeRow
                rowLabel={rowLabel(row)}
                trailing={[{ id: "forget", label: "Quitar", icon: "close", tone: "danger", onPress: () => remove(row.recent) }]}
                onPress={() => open(row)}
              >
                {cell}
              </SwipeRow>
            ) : (
              cell
            )}
          </ListBlockRow>
        );
      }}
    />
  );
}

/** Qué pasa con los registros, debajo de lo que ya se encontró. */
function SearchStatus({ loading, error, onRetry }: { loading: boolean; error: string | null; onRetry?: () => void }) {
  if (error) {
    return (
      <EmptyState
        icon="warning"
        title={error}
        action={
          onRetry ? (
            <Button variant="outline" onPress={onRetry}>
              Intentar de nuevo
            </Button>
          ) : undefined
        }
      />
    );
  }
  return loading ? (
    <View className="items-center py-8">
      <Spinner />
    </View>
  ) : null;
}

function rowLabel(row: Row): string {
  if (row.type === "ask") return `${ASK_LABEL}: ${row.question}`;
  const item = row.item;
  return "path" in item ? `Pantalla, ${pathLabel(item)}` : `${item.kind}, ${item.title}`;
}

function SearchRow({ row, separator, onPress }: { row: Row; separator: boolean; onPress: () => void }) {
  if (row.type === "ask") {
    return <ListItem leading={<ThemaIcon name="sparkles" size="md" tone="primary" />} title={row.question} description={ASK_LABEL} separator={separator} aria-label={rowLabel(row)} onPress={onPress} />;
  }
  const item = row.item;
  if ("path" in item) {
    return <ListItem leading={<ThemaIcon name={row.type === "recent" ? "clock" : "arrowRight"} size="md" tone="muted" />} title={item.path[item.path.length - 1] ?? ""} description={item.path.slice(0, -1).join(" › ") || undefined} separator={separator} aria-label={rowLabel(row)} onPress={onPress} />;
  }
  return <ListItem leading={item.leading} title={item.title} description={[...(item.meta ?? []), item.detail].filter(Boolean).join(" · ") || undefined} separator={separator} aria-label={rowLabel(row)} onPress={onPress} />;
}

function searchSections(q: string, objects: readonly SearchObjectItem[], navigate: readonly SearchNavigateItem[], onAsk?: (question: string) => void): Section[] {
  const groups = new Map<string, Row[]>();
  for (const item of objects) {
    if (!matchesSearchText(objectText(item), q)) continue;
    const rows = groups.get(item.group) ?? [];
    rows.push({ type: "object", item });
    groups.set(item.group, rows);
  }
  const screens: Row[] = navigate.filter((item) => matchesSearchText(pathLabel(item), q)).slice(0, MAX_PER_GROUP).map((item) => ({ type: "navigate", item }));
  const sections: Section[] = [...groups].map(([title, rows]) => ({ title, data: rows.slice(0, MAX_PER_GROUP), total: rows.length > MAX_PER_GROUP ? rows.length : undefined }));
  if (screens.length) sections.push({ title: "Pantallas", data: screens });
  // Preguntar va al final y solo si hay algo escrito: con resultados o sin ellos.
  if (onAsk) sections.push({ title: ASK_LABEL, data: [{ type: "ask", question: q }] });
  return sections;
}

function idleSections(
  recents: readonly SearchRecent[],
  objects: readonly SearchObjectItem[],
  navigate: readonly SearchNavigateItem[],
  askSuggestions: readonly string[],
  onAsk: ((question: string) => void) | undefined,
  clear: () => void,
): Section[] {
  const recentRows: Row[] = recents.flatMap((recent): Row[] => {
    const item = recent.kind === "object" ? objects.find((o) => o.id === recent.id) : navigate.find((n) => n.id === recent.id);
    return item ? [{ type: "recent", recent, item }] : [];
  });
  const sections: Section[] = [];
  if (recentRows.length) {
    sections.push({
      title: "Recientes",
      action: (
        <Button variant="ghost" size="sm" onPress={clear}>
          Borrar
        </Button>
      ),
      data: recentRows,
    });
  }
  if (onAsk && askSuggestions.length) sections.push({ title: ASK_LABEL, data: askSuggestions.map((question) => ({ type: "ask", question })) });
  return sections;
}
