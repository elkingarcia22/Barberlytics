import { router } from "expo-router";
import * as React from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { isEmbedded } from "~/embed/embed";
import { confirm } from "~/vaho/overlays";

/** En el teléfono, bastantes para probar el scroll largo; en la ficha de la doc, las que se ven enteras. */
const VISITS = isEmbedded ? 5 : 14;

/**
 * La prueba de la hoja (ola A, paso 0): alturas, scroll largo, un campo con teclado y un pie con el
 * botón principal. En el teléfono dice si la `formSheet` del sistema basta o hace falta un plan B.
 */
export default function SheetTest() {
  const [note, setNote] = React.useState("");
  const close = async () => {
    if (note && !(await confirm({ title: "¿Descartar la nota?", confirmLabel: "Descartar", cancelLabel: "Seguir escribiendo", destructive: true }))) return;
    router.back();
  };
  return (
    <View className="flex-1 bg-surface">
      <ScrollView contentContainerClassName="gap-stack p-card" keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" className="font-body-bold text-[22px] text-text-primary">
          Andrés Gómez · 10:30
        </Text>
        <Text className="font-body text-[15px] text-text-secondary">Corte y barba con Daniela. Arrastra el asa para cambiar la altura.</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Nota para el barbero"
          className="min-h-[48px] rounded-xl border border-border bg-background px-4 font-body text-[17px] text-text-primary"
          enterKeyHint="done"
        />
        {Array.from({ length: VISITS }, (_, index) => (
          <View key={index} className="min-h-[52px] justify-center rounded-xl bg-muted px-4">
            <Text className="font-body text-[15px] text-text-secondary">{`Visita anterior ${index + 1}`}</Text>
          </View>
        ))}
      </ScrollView>
      <View className="flex-row gap-3 border-t border-border bg-surface p-card pb-8">
        <Pressable accessibilityRole="button" onPress={close} className="min-h-[48px] flex-1 items-center justify-center rounded-xl bg-muted">
          <Text className="font-body-semibold text-[17px] text-text-primary">Cerrar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} className="min-h-[48px] flex-1 items-center justify-center rounded-xl bg-primary">
          <Text className="font-body-semibold text-[17px] text-primary-foreground">Guardar</Text>
        </Pressable>
      </View>
    </View>
  );
}
