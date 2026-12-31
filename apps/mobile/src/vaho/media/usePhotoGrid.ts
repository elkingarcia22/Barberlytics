import * as React from "react";
import { useWindowDimensions } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { useLatest } from "~/vaho/useLatest";

import type { ImageGridProps } from "./ImageGrid";
import { openMedia } from "./mediaStore";

const TABLET_WIDTH = 768;

/** Lo que comparten `ImageGrid` e `ImageGridList`: las columnas, lo que hace cada toque y lo marcado. */
export function usePhotoGrid({ items, onItemPress, selectedIds = [], onSelectionChange, selecting: selectingProp = false }: ImageGridProps) {
  const columns = useWindowDimensions().width >= TABLET_WIDTH ? 5 : 3;
  const selectable = onSelectionChange !== undefined;
  const selecting = selectable && (selectingProp || selectedIds.length > 0);
  const latest = useLatest({ items, onItemPress, selectedIds, onSelectionChange, selecting });
  // Fijas entre renders: con otra función, cada foto se repintaría.
  const toggle = React.useCallback(
    (index: number) => {
      const { items: photos, selectedIds: ids, onSelectionChange: change } = latest.current;
      const { id } = photos[index];
      haptic("selection");
      change?.(ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
    },
    [latest],
  );
  const press = React.useCallback(
    (index: number) => {
      const { items: photos, onItemPress: open, selecting: marking } = latest.current;
      if (marking) toggle(index);
      else if (open) open(photos[index], index);
      else openMedia(photos, index);
    },
    [latest, toggle],
  );
  return { columns, selecting, selected: new Set(selectedIds), press, longPress: selectable && !selecting ? toggle : undefined };
}
