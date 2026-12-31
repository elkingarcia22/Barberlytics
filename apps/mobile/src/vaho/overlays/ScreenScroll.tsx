import * as React from "react";
import { Platform, type ScrollViewProps } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

import { FooterHeightContext } from "./footerHeight";

/**
 * ScreenScroll: el contenido que se desplaza de toda pantalla empujada o modal. Resuelve lo que un `ScrollView`
 * a secas no hace: el campo que se escribe queda siempre por encima del teclado y del pie, y lo último de la
 * pantalla no se esconde tras la barra del sistema (Android dibuja de borde a borde).
 *
 * El pie va en `footer` y es un `KeyboardFooter`, o algo que lo lleva dentro. No hace falta en las listas
 * (`DataList`), en los módulos (`ModuleScreen`) ni en los formularios (`FormSheet`): ya lo resuelven.
 */
export interface ScreenScrollProps extends Pick<ScrollViewProps, "keyboardDismissMode" | "contentContainerStyle" | "style" | "testID"> {
  /** Otra clave, otro contenido: empieza arriba. */
  scrollKey?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** Entre el campo y lo que tapa por debajo. */
const FIELD_GAP = 16;

export function ScreenScroll({ scrollKey, footer, contentContainerStyle, children, ...props }: ScreenScrollProps) {
  const { bottom } = useSafeAreaInsets();
  const [measured, setMeasured] = React.useState(0);
  // Un pie que se fue ya no cuenta: el alto que dejó medido era suyo.
  const footerHeight = footer ? measured : 0;
  // Con pie, la barra del sistema la respeta el pie. En iOS la suma el propio sistema.
  const systemBar = footerHeight > 0 || Platform.OS !== "android" ? 0 : bottom;
  return (
    <FooterHeightContext.Provider value={setMeasured}>
      <KeyboardAwareScrollView
        key={scrollKey}
        bottomOffset={footerHeight + FIELD_GAP}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        // Viene de una librería y no entiende clases: el margen va en el estilo.
        contentContainerStyle={[{ gap: 24, padding: SCREEN_MARGIN }, contentContainerStyle, { paddingBottom: SCREEN_MARGIN * 2 + systemBar }]}
        {...props}
      >
        {children}
      </KeyboardAwareScrollView>
      {footer}
    </FooterHeightContext.Provider>
  );
}
