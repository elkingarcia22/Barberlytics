import * as React from "react";
import { View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cn } from "~/vaho/utils";

import { FooterHeightContext } from "./footerHeight";

/**
 * KeyboardFooter (ola A, solo móvil): el pie con la acción principal que sube con el teclado, así
 * «Guardar» se toca sin cerrarlo. Sigue al teclado cuadro a cuadro con `KeyboardStickyView` de
 * react-native-keyboard-controller (viene en Expo Go desde el SDK 58). Necesita `KeyboardProvider`
 * en la raíz (`app/_layout.tsx`).
 *
 * Dentro de una hoja (`sheetScreenOptions`) en iOS no hace falta: el sistema ya sube la hoja.
 */
export interface KeyboardFooterProps {
  children: React.ReactNode;
  /** Respeta la barra de inicio del iPhone cuando el teclado está cerrado. */
  safeArea?: boolean;
  /** Lo que hay debajo del pie y el teclado tapa igual (una barra de pestañas). */
  offset?: number;
  className?: string;
}

/** En un teléfono sin barra de inicio, el botón no se pega al borde ni al teclado. */
const MIN_BOTTOM = 12;

export function KeyboardFooter({ children, safeArea = true, offset = 0, className }: KeyboardFooterProps) {
  const insets = useSafeAreaInsets();
  const onHeight = React.useContext(FooterHeightContext);
  // Un pie que se quita deja de tapar.
  React.useEffect(() => () => onHeight?.(0), [onHeight]);
  const bottomInset = safeArea ? Math.max(insets.bottom, MIN_BOTTOM) : 0;
  // Con el teclado abierto, la zona segura ya no está a la vista: el pie baja lo que la reservaba,
  // menos el aire que separa el botón del teclado.
  return (
    <KeyboardStickyView offset={{ closed: 0, opened: Math.max(0, bottomInset - MIN_BOTTOM) + offset }}>
      <View onLayout={onHeight ? (event) => onHeight(event.nativeEvent.layout.height) : undefined} style={{ paddingBottom: bottomInset }} className={cn("gap-2 border-t border-border/60 bg-background px-page pt-3", className)}>
        {children}
      </View>
    </KeyboardStickyView>
  );
}
