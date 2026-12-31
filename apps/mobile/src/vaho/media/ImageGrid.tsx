import { View } from "react-native";

import type { MediaItem } from "./mediaStore";
import { CELL, LoadingCells, PhotoCell } from "./PhotoCell";
import { usePhotoGrid } from "./usePhotoGrid";

/**
 * ImageGrid: miniaturas cuadradas, tres por fila (cinco en una tableta), sin texto encima (ola G). Tocar
 * abre el visor. Con selección, mantener pulsada una la marca y desde ahí cada toque marca.
 *
 * Va dentro de una pantalla que ya se desplaza y monta todas sus fotos: es para unas pocas (hasta 30).
 * Si pueden ser más, la pantalla es una `ImageGridList`.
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

export function ImageGrid({ loading = false, ...props }: ImageGridProps) {
  const { items } = props;
  const { columns, selecting, selected, press, longPress } = usePhotoGrid(props);
  if (loading) {
    return (
      <View className="-m-px">
        <LoadingCells columns={columns} />
      </View>
    );
  }
  return (
    <View className="-m-px flex-row flex-wrap">
      {items.map((item, index) => (
        <View key={item.id} style={[CELL, { width: `${100 / columns}%` }]}>
          <PhotoCell item={item} index={index} total={items.length} selecting={selecting} selected={selected.has(item.id)} onPress={press} onLongPress={longPress} />
        </View>
      ))}
    </View>
  );
}
