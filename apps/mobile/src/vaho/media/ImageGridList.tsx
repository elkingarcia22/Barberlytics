import { FlashList } from "@shopify/flash-list";
import type * as React from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "~/vaho/feedback";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

import type { ImageGridProps } from "./ImageGrid";
import { CELL, LoadingCells, PhotoCell } from "./PhotoCell";
import { usePhotoGrid } from "./usePhotoGrid";

export interface ImageGridListProps extends ImageGridProps {
  /** Lo que va encima y se desplaza con las fotos. Va a todo el ancho: su margen es `px-page`. */
  header?: React.ReactNode;
  /** Sin fotos. Por defecto, «Todavía no hay fotos». */
  emptyState?: React.ReactElement;
  /** Al acercarse al final, para pedir más. */
  onEndReached?: () => void;
}

/**
 * ImageGridList: la rejilla de fotos como pantalla entera. Solo monta las que se ven, así que aguanta
 * cientos. Trae su propio desplazamiento: no la metas en un `ScreenScroll` ni en un `ModuleScreen`.
 */
export function ImageGridList({ header, emptyState, onEndReached, loading = false, ...props }: ImageGridListProps) {
  const { items } = props;
  const { bottom } = useSafeAreaInsets();
  const { columns, selecting, selected, press, longPress } = usePhotoGrid(props);
  return (
    <View className="flex-1 bg-background">
      <FlashList
        // Otra cantidad de columnas es otra lista: al girar una tableta se vuelve a medir.
        key={columns}
        data={loading ? [] : items}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        extraData={[selecting, props.selectedIds, items.length]}
        contentInsetAdjustmentBehavior="automatic"
        // En iOS la barra del sistema la suma el propio sistema.
        contentContainerStyle={{ paddingBottom: SCREEN_MARGIN + (Platform.OS === "android" ? bottom : 0) }}
        ListHeaderComponent={header ? <View className="pb-3">{header}</View> : null}
        ListEmptyComponent={loading ? <LoadingCells columns={columns} /> : (emptyState ?? <EmptyState icon="image" title="Todavía no hay fotos" />)}
        onEndReachedThreshold={0.5}
        onEndReached={onEndReached}
        renderItem={({ item, index }) => (
          <View style={CELL}>
            <PhotoCell item={item} index={index} total={items.length} selecting={selecting} selected={selected.has(item.id)} onPress={press} onLongPress={longPress} />
          </View>
        )}
      />
    </View>
  );
}
