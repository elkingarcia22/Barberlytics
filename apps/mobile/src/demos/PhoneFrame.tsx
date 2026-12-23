import * as React from "react";
import { View } from "react-native";

/** Lo mínimo que mide: así el teléfono no cambia de alto al pasar de una muestra a otra. */
const PHONE_MIN_HEIGHT = 480;

/** El marco de un teléfono para las muestras de la doc: lo de atrás arriba y, encima, lo que sube desde abajo. */
export function PhoneFrame({ behind, dimmed = true, children }: { behind?: React.ReactNode; dimmed?: boolean; children: React.ReactNode }) {
  return (
    <View className="justify-between overflow-hidden rounded-[36px] border border-border-strong bg-background" style={{ minHeight: PHONE_MIN_HEIGHT }}>
      {behind === undefined ? null : <View className="p-4 pb-8 pt-9">{behind}</View>}
      {dimmed ? <View pointerEvents="none" className="absolute inset-0 bg-black/40" /> : null}
      <View className="absolute left-0 right-0 top-3 items-center" pointerEvents="none">
        <View className="h-1.5 w-20 rounded-full bg-border-strong" />
      </View>
      {children}
    </View>
  );
}
