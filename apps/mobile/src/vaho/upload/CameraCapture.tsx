import { Image } from "expo-image";
import * as React from "react";
import { StyleSheet, View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useActionSheet } from "~/vaho/overlays/ActionSheetProvider";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import type { FileItem } from "./fileItem";
import { takePhoto } from "./pickFiles";

/**
 * CameraCapture (ola I, solo móvil): las fotos del corte, una por toma («Frente», «Lado», «Atrás»). Tocar
 * una casilla vacía abre la cámara del sistema; una con foto ofrece repetirla o quitarla.
 */
export interface CameraShot {
  id: string;
  label: string;
}

export interface CapturedShot extends CameraShot {
  file: FileItem;
}

export interface CameraCaptureProps {
  shots?: readonly CameraShot[];
  value: readonly CapturedShot[];
  onCapture: (shots: CapturedShot[]) => void;
  disabled?: boolean;
}

const SINGLE: readonly CameraShot[] = [{ id: "photo", label: "Foto" }];

export function CameraCapture({ shots = SINGLE, value, onCapture, disabled = false }: CameraCaptureProps) {
  const { show } = useActionSheet();
  const [error, setError] = React.useState("");
  // La cámara tarda: al volver se escribe sobre lo último, no sobre lo que había al abrirla.
  const latest = React.useRef(value);
  React.useEffect(() => {
    latest.current = value;
  }, [value]);

  const without = (id: string) => latest.current.filter((item) => item.id !== id);
  const capture = async (shot: CameraShot) => {
    setError("");
    try {
      const file = await takePhoto();
      if (!file) return;
      const next = [...without(shot.id), { ...shot, file }];
      onCapture(shots.flatMap(({ id }) => next.filter((item) => item.id === id)));
    } catch {
      setError("No se pudo abrir la cámara. Inténtalo de nuevo.");
    }
  };

  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        {shots.map((shot) => {
          const taken = value.find((item) => item.id === shot.id);
          const press = () => {
            if (!taken) return void capture(shot);
            show({
              title: shot.label,
              options: [
                { label: "Repetir la foto", onPress: () => void capture(shot) },
                { label: "Quitar la foto", destructive: true, onPress: () => onCapture(without(shot.id)) },
              ],
            });
          };
          return (
            <VahoPressable
              key={shot.id}
              onPress={press}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={taken ? `${shot.label}, foto tomada` : `Tomar foto: ${shot.label}`}
              className={cn("aspect-[3/4] max-w-40 flex-1 items-center justify-center gap-1.5 overflow-hidden rounded-xl border", taken ? "border-border/60" : "border-dashed border-border bg-surface")}
              pressedClassName="active:bg-muted"
            >
              {taken?.file.uri ? <Image source={{ uri: taken.file.uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} /> : <ThemaIcon name="camera" tone="muted" />}
              {taken ? (
                <View className="absolute inset-x-0 bottom-0 bg-surface px-2 py-1">
                  <Text size="xs" weight="medium" className="text-center" numberOfLines={1}>
                    {shot.label}
                  </Text>
                </View>
              ) : (
                <Text size="sm" tone="secondary" numberOfLines={1}>
                  {shot.label}
                </Text>
              )}
            </VahoPressable>
          );
        })}
      </View>
      {error ? (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
