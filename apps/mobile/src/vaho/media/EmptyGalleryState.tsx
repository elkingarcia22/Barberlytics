import type * as React from "react";
import { View } from "react-native";

import { EmptyState, Skeleton } from "~/vaho/feedback";
import { LoadingRegion } from "~/vaho/feedback/ScreenSkeletons";
import { Button } from "~/vaho/primitives";

/**
 * EmptyGalleryState: una galería sin fotos (ola B). Sin caja punteada: en el teléfono no se suelta nada
 * encima, se toma la foto o se elige. Sin conexión lo dice en vez de parecer vacía.
 */
export interface EmptyGalleryStateProps {
  title?: string;
  description?: string;
  /** Abre la cámara. Sin él, no sale el botón. */
  onTakePhoto?: () => void;
  /** Abre las fotos del teléfono. */
  onPickPhoto?: () => void;
  /** Otra acción, si las fotos no se suben desde aquí. */
  action?: React.ReactNode;
  loading?: boolean;
  offline?: boolean;
}

const PLACEHOLDERS = 6;

export function EmptyGalleryState({ title = "Todavía no hay fotos", description = "Sube la primera para mostrar tu trabajo.", onTakePhoto, onPickPhoto, action, loading = false, offline = false }: EmptyGalleryStateProps) {
  if (loading) {
    return (
      <LoadingRegion className="flex-row flex-wrap">
        {Array.from({ length: PLACEHOLDERS }, (_, index) => (
          <View key={index} className="aspect-square w-1/3 p-px">
            <Skeleton height="100%" className="rounded-none" />
          </View>
        ))}
      </LoadingRegion>
    );
  }
  if (offline) return <EmptyState icon="image" title="Sin conexión" description="Las fotos salen cuando vuelva el internet." />;
  const buttons =
    onTakePhoto || onPickPhoto ? (
      <View className="items-stretch gap-2">
        {onTakePhoto ? <Button onPress={onTakePhoto}>Tomar una foto</Button> : null}
        {onPickPhoto ? (
          <Button variant={onTakePhoto ? "outline" : "default"} onPress={onPickPhoto}>
            Elegir de tus fotos
          </Button>
        ) : null}
      </View>
    ) : null;
  return <EmptyState icon="image" title={title} description={description} action={action ?? buttons} />;
}
