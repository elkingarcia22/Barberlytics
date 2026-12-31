import { Image } from "expo-image";
import * as React from "react";
import { StyleSheet, View } from "react-native";

import { Skeleton } from "~/vaho/feedback";
import { VahoPressable } from "~/vaho/primitives";
import { SelectMark } from "~/vaho/selection";
import { cn } from "~/vaho/utils";

import type { MediaItem } from "./mediaStore";

/** El hueco de 2 entre fotos lo pone cada celda: 1 por lado. */
export const CELL = { aspectRatio: 1, padding: 1 } as const;

const LOADING_CELLS = 6;

export function LoadingCells({ columns }: { columns: number }) {
  return (
    <View accessible accessibilityLabel="Cargando fotos" accessibilityState={{ busy: true }} className="flex-row flex-wrap">
      {Array.from({ length: LOADING_CELLS }, (_, index) => (
        <View key={index} style={[CELL, { width: `${100 / columns}%` }]}>
          <Skeleton height="100%" className="rounded-none" />
        </View>
      ))}
    </View>
  );
}

interface PhotoCellProps {
  item: MediaItem;
  index: number;
  total: number;
  selecting: boolean;
  selected: boolean;
  onPress: (index: number) => void;
  onLongPress?: (index: number) => void;
}

/** Una miniatura. Con `memo`, marcar una repinta esa y no todas. */
export const PhotoCell = React.memo(function PhotoCell({ item, index, total, selecting, selected, onPress, onLongPress }: PhotoCellProps) {
  return (
    <VahoPressable
      onPress={() => onPress(index)}
      onLongPress={onLongPress ? () => onLongPress(index) : undefined}
      accessibilityRole={selecting ? "checkbox" : "imagebutton"}
      aria-checked={selecting ? selected : undefined}
      accessibilityState={selecting ? { checked: selected } : undefined}
      accessibilityLabel={`${item.alt}. Foto ${index + 1} de ${total}`}
      className="flex-1 overflow-hidden bg-muted"
      pressedClassName="active:opacity-80"
    >
      <Image source={{ uri: item.thumb ?? item.src }} style={StyleSheet.absoluteFill} contentFit="cover" recyclingKey={item.id} accessible={false} />
      {selecting ? (
        <View className={cn("flex-1 items-end p-1.5", selected && "bg-primary/20")}>
          <View className="rounded-md bg-surface">
            <SelectMark kind="checkbox" checked={selected} />
          </View>
        </View>
      ) : null}
    </VahoPressable>
  );
});
