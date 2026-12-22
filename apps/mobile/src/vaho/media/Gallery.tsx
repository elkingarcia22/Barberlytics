import type * as React from "react";
import { View } from "react-native";

import { SectionHeader } from "~/vaho/data-display";
import { EmptyState } from "~/vaho/feedback";

import { ImageGrid, type ImageGridProps } from "./ImageGrid";

/** Gallery: una rejilla de fotos con su título y su acción (ola G). El título y los datos de cada foto van en el visor. */
export interface GalleryProps extends ImageGridProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function Gallery({ title, description, action, emptyTitle = "Todavía no hay fotos", emptyDescription, ...grid }: GalleryProps) {
  return (
    <View className="gap-1">
      <SectionHeader title={title} description={description} action={action} />
      {grid.items.length === 0 && !grid.loading ? <EmptyState icon="image" title={emptyTitle} description={emptyDescription} /> : <ImageGrid {...grid} />}
    </View>
  );
}
