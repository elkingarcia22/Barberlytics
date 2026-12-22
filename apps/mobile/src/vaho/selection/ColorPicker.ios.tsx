import { ColorPicker as NativeColorPicker, Host } from "@expo/ui/swift-ui";
import * as React from "react";
import { View } from "react-native";

import { ColorSwatches, type ColorPickerProps } from "./ColorPicker.shared";

/** iOS: las muestras de Vaho y el selector de color del sistema (rueda, espectro, cuentagotas). */
export function ColorPicker({ value, onChange, label = "Color", swatches, swatchesLabel }: ColorPickerProps) {
  return (
    <View className="gap-3">
      <ColorSwatches value={value} onChange={onChange} swatches={swatches} swatchesLabel={swatchesLabel} />
      <Host matchContents={{ vertical: true }}>
        <NativeColorPicker label={`Otro ${label.toLowerCase()}`} selection={value} supportsOpacity={false} onSelectionChange={(hex) => onChange(hex.slice(0, 7).toUpperCase())} />
      </Host>
    </View>
  );
}
