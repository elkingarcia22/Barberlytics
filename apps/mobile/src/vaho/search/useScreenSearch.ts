import { useNavigation } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import { useLatest } from "~/vaho/useLatest";

/**
 * useScreenSearch: la búsqueda de la pantalla en la cabecera del sistema (UISearchController en iOS,
 * la barra de búsqueda de Android). Devuelve `isNative`: si es `false` (la web de Expo), la pantalla
 * pinta un `SearchField` arriba de su contenido.
 */
export interface ScreenSearchOptions {
  onChangeText: (text: string) => void;
  /** Qué se busca: «Buscar por nombre o celular». */
  placeholder: string;
  /** Solo iOS: esconderla al bajar. Por defecto no, para que se vea que la pantalla busca. */
  hideWhenScrolling?: boolean;
  onCancel?: () => void;
  onSubmit?: (text: string) => void;
  /** Sin búsqueda mientras sea `false` (por ejemplo, en el modo selección). */
  enabled?: boolean;
}

export const SCREEN_SEARCH_IS_NATIVE = Platform.OS !== "web";

export function useScreenSearch({ onChangeText, placeholder, hideWhenScrolling = false, onCancel, onSubmit, enabled = true }: ScreenSearchOptions): { isNative: boolean } {
  const navigation = useNavigation();
  // Las funciones van por ref: así las opciones de la cabecera no cambian en cada tecla.
  const handlersRef = useLatest({ onChangeText, onCancel, onSubmit });

  React.useLayoutEffect(() => {
    if (!SCREEN_SEARCH_IS_NATIVE) return;
    navigation.setOptions({
      headerSearchBarOptions: enabled
        ? {
            placeholder,
            hideWhenScrolling,
            // En iOS el valor por defecto es «frases»: un nombre o un celular no empiezan en mayúscula.
            autoCapitalize: "none",
            onChangeText: (event: { nativeEvent: { text: string } }) => handlersRef.current.onChangeText(event.nativeEvent.text),
            onCancelButtonPress: () => {
              handlersRef.current.onChangeText("");
              handlersRef.current.onCancel?.();
            },
            onSearchButtonPress: (event: { nativeEvent: { text: string } }) => handlersRef.current.onSubmit?.(event.nativeEvent.text),
          }
        : undefined,
    });
  }, [navigation, placeholder, hideWhenScrolling, enabled, handlersRef]);

  return { isNative: SCREEN_SEARCH_IS_NATIVE };
}
