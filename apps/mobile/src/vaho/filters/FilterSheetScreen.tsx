import { Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";
import { goBack } from "~/vaho/navigation/goBack";

import { useFilterSheetEntry } from "./filterSheetStore";

/** En un teléfono sin barra del sistema, el botón no se pega al borde. */
const MIN_BOTTOM = 32;

/** La hoja de filtros: lo que pinta la pantalla, «Borrar» arriba y «Ver N clientes» abajo. */
export function FilterSheetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bottom } = useSafeAreaInsets();
  const entry = useFilterSheetEntry(id);
  if (!entry) {
    return <EmptyState icon="filter" title="Estos filtros ya no están abiertos" action={<Button onPress={goBack}>Cerrar</Button>} />;
  }
  const { title, count, resultCount, noun, nounPlural, onClear, render } = entry;
  // Con cero resultados el botón no se apaga: deja volver a la lista y ver por qué.
  const footer =
    resultCount === undefined ? "Listo" : resultCount === 0 ? `Sin ${nounPlural}` : `Ver ${resultCount} ${resultCount === 1 ? noun : nounPlural}`;
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title,
          headerRight: () =>
            count > 0 ? (
              /* El mismo margen que el contenido: el botón trae 12 de relleno y la cabecera no pone ninguno en la web. */
              <View className="pr-1">
                <Button variant="ghost" size="sm" onPress={onClear}>
                  Borrar
                </Button>
              </View>
            ) : null,
        }}
      />
      <ScrollView contentContainerClassName="gap-5 p-page" keyboardShouldPersistTaps="handled">
        {render()}
      </ScrollView>
      <View className="border-t border-border/60 px-page pt-3" style={{ paddingBottom: Math.max(bottom, MIN_BOTTOM) }}>
        <Button fullWidth onPress={goBack}>
          {footer}
        </Button>
      </View>
    </View>
  );
}
