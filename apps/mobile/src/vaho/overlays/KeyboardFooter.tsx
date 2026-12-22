import * as React from "react";
import { View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cn } from "~/vaho/utils";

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

export function KeyboardFooter({ children, safeArea = true, offset = 0, className }: KeyboardFooterProps) {
  const insets = useSafeAreaInsets();
  const bottomInset = safeArea ? insets.bottom : 0;
  // Con el teclado abierto, la zona segura ya no está a la vista: el pie baja lo que la reservaba.
  return (
    <KeyboardStickyView offset={{ closed: 0, opened: bottomInset + offset }}>
      <View style={{ paddingBottom: bottomInset }} className={cn("gap-2 border-t border-border/60 bg-background px-4 pt-3", className)}>
        {children}
      </View>
    </KeyboardStickyView>
  );
}
