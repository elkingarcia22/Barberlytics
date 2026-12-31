import * as React from "react";
import { View } from "react-native";

import { toast } from "~/vaho/feedback";
import { Avatar } from "~/vaho/data-display";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cropImage, ImageCropper, type ImageCropperProps, type ImageCropValue } from "~/vaho/upload";

/** El recorte con lo que mide el trozo elegido, para ver que cambia al moverlo. */
export function CropperSample(props: Omit<ImageCropperProps, "onChange">) {
  const [value, setValue] = React.useState<ImageCropValue | null>(null);
  return (
    <View className="w-full gap-2">
      <ImageCropper {...props} onValueChange={setValue} />
      <Text size="xs" tone="muted" tabular className="text-center">
        {value ? `${value.area.width} × ${value.area.height} px · ${value.rotation}°` : "Arrastra la foto para encuadrarla"}
      </Text>
    </View>
  );
}

/** La foto de perfil: se encuadra y se ve cómo queda en la agenda. */
export function ProfileCrop({ uri, name }: { uri: string; name: string }) {
  const [value, setValue] = React.useState<ImageCropValue | null>(null);
  const [result, setResult] = React.useState(uri);
  const [isSaving, setIsSaving] = React.useState(false);
  const save = async () => {
    if (!value) return;
    setIsSaving(true);
    try {
      setResult(await cropImage(uri, value));
      toast.success("Foto actualizada");
    } catch {
      toast.error("No se pudo recortar la foto. Inténtalo de nuevo.");
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <View className="w-full gap-4">
      <ImageCropper uri={uri} cropShape="round" onValueChange={setValue} aria-label="Encuadre de tu foto de perfil" />
      <View className="flex-row items-center gap-3">
        <Avatar size="lg" name={name} src={result} />
        <Text tone="secondary" className="flex-1">
          Así te ven en la agenda.
        </Text>
      </View>
      <Button fullWidth disabled={!value} loading={isSaving} onPress={() => void save()}>
        Usar esta foto
      </Button>
    </View>
  );
}
