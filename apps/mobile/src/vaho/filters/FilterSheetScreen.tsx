import { router, Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { EmptyState } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";

import { useFilterSheetEntry } from "./filterSheetStore";

/** La hoja de filtros: lo que pinta la pantalla, «Borrar» arriba y «Ver N clientes» abajo. */
export function FilterSheetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = useFilterSheetEntry(id);
  if (!entry) {
    return <EmptyState icon="filter" title="Estos filtros ya no están abiertos" action={<Button onPress={() => router.back()}>Cerrar</Button>} />;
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
              <Button variant="ghost" size="sm" onPress={onClear}>
                Borrar
              </Button>
            ) : null,
        }}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }} keyboardShouldPersistTaps="handled">
        {render()}
      </ScrollView>
      <View className="border-t border-border/60 px-4 pb-8 pt-3">
        <Button fullWidth onPress={() => router.back()}>
          {footer}
        </Button>
      </View>
    </View>
  );
}
