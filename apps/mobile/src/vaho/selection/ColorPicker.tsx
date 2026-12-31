import * as React from "react";
import { View } from "react-native";

import { Input } from "~/vaho/forms/Input";
import { Text } from "~/vaho/typography";
import { ColorSwatches, HEX_COLOR, type ColorPickerProps } from "./ColorPicker.shared";

/**
 * ColorPicker (ola C), Android y web: las muestras sugeridas y el HEX. iOS tiene su archivo con el
 * selector del sistema. El área de color de la web queda para cuando una pantalla del teléfono la
 * pida: hoy el color se elige en Personalización, casi siempre desde el logo.
 */
export function ColorPicker({ value, onValueChange, label = "Color", swatches, swatchesLabel }: ColorPickerProps) {
  const [text, setText] = React.useState(value);
  // Un color que llega de fuera (una muestra, el logo) se refleja en lo escrito.
  const [shown, setShown] = React.useState(value);
  if (shown !== value) {
    setShown(value);
    setText(value);
  }
  return (
    <View className="gap-3">
      <ColorSwatches value={value} onValueChange={onValueChange} swatches={swatches} swatchesLabel={swatchesLabel} />
      <View className="flex-row items-center gap-2">
        <View className="size-11 rounded-xl border border-border" style={{ backgroundColor: HEX_COLOR.test(value) ? value : "transparent" }} />
        <View className="flex-1">
          <Input
            value={text}
            onChangeText={(next) => {
              const withHash = next.startsWith("#") ? next : `#${next}`;
              setText(withHash);
              if (HEX_COLOR.test(withHash)) onValueChange(withHash.toUpperCase());
            }}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            accessibilityLabel={`${label}, código HEX`}
          />
        </View>
      </View>
      {!HEX_COLOR.test(text) ? <Text size="sm" tone="muted">Seis cifras o letras después de «#».</Text> : null}
    </View>
  );
}
