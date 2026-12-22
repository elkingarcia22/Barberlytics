import { Image } from "expo-image";
import { StyleSheet, useWindowDimensions, View } from "react-native";

import { Skeleton } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { SelectMark } from "~/vaho/selection";
import { cn } from "~/vaho/utils";

import { openMedia, type MediaItem } from "./mediaStore";

/**
 * ImageGrid: miniaturas cuadradas, tres por fila (cinco en una tableta), sin texto encima (ola G). Tocar
 * abre el visor. Con selección, mantener pulsada una la marca y desde ahí cada toque marca.
 */
export interface ImageGridProps {
  items: readonly MediaItem[];
  /** Por defecto, abre el visor. */
  onItemPress?: (item: MediaItem, index: number) => void;
  /** Con las dos, la rejilla permite marcar fotos. */
  selectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Ya se está marcando aunque no haya ninguna: se ven los círculos vacíos. */
  selecting?: boolean;
  loading?: boolean;
}

const TABLET_WIDTH = 768;
const LOADING_CELLS = 6;

export function ImageGrid({ items, onItemPress, selectedIds = [], onSelectionChange, selecting: selectingProp = false, loading = false }: ImageGridProps) {
  const columns = useWindowDimensions().width >= TABLET_WIDTH ? 5 : 3;
  const cell = { width: `${100 / columns}%` as const, aspectRatio: 1, padding: 1 };
  if (loading) {
    return (
      <View accessible accessibilityLabel="Cargando fotos" accessibilityState={{ busy: true }} className="-m-px flex-row flex-wrap">
        {Array.from({ length: LOADING_CELLS }, (_, index) => (
          <View key={index} style={cell}>
            <Skeleton height="100%" className="rounded-none" />
          </View>
        ))}
      </View>
    );
  }
  const selecting = Boolean(onSelectionChange) && (selectingProp || selectedIds.length > 0);
  const toggle = (id: string) => {
    haptic("selection");
    onSelectionChange?.(selectedIds.includes(id) ? selectedIds.filter((other) => other !== id) : [...selectedIds, id]);
  };
  return (
    <View className="-m-px flex-row flex-wrap">
      {items.map((item, index) => {
        const selected = selectedIds.includes(item.id);
        return (
          <View key={item.id} style={cell}>
            <VahoPressable
              onPress={() => (selecting ? toggle(item.id) : onItemPress ? onItemPress(item, index) : openMedia(items, index))}
              onLongPress={onSelectionChange && !selecting ? () => toggle(item.id) : undefined}
              accessibilityRole={selecting ? "checkbox" : "imagebutton"}
              aria-checked={selecting ? selected : undefined}
              accessibilityState={selecting ? { checked: selected } : undefined}
              accessibilityLabel={`${item.alt}. Foto ${index + 1} de ${items.length}`}
              className="flex-1 overflow-hidden bg-muted"
              pressedClassName="active:opacity-80"
            >
              <Image source={{ uri: item.src }} style={StyleSheet.absoluteFill} contentFit="cover" recyclingKey={item.id} accessible={false} />
              {selecting ? (
                <View className={cn("flex-1 items-end p-1.5", selected && "bg-primary/20")}>
                  <View className="rounded-md bg-surface">
                    <SelectMark kind="checkbox" checked={selected} />
                  </View>
                </View>
              ) : null}
            </VahoPressable>
          </View>
        );
      })}
    </View>
  );
}
