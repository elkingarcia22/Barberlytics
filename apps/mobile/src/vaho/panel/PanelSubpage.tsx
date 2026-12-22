import { Stack, useNavigation, usePreventRemove } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { confirm, KeyboardFooter } from "~/vaho/overlays";

/** Lo que se pregunta al salir con algo a medias. Lo comparten la subpágina y los modales de ajustes y de tarea. */
export function askDiscard(): Promise<boolean> {
  return confirm({ title: "¿Descartar los cambios?", message: "Lo que cambiaste no se guarda.", confirmLabel: "Descartar", cancelLabel: "Seguir editando", destructive: true });
}

/**
 * Con cambios sin guardar, salir pregunta antes: el gesto, «Atrás» y el botón de Android. `busy` cierra
 * la salida del todo, a mitad de un cobro.
 */
export function useLeaveGuard({ dirty, busy = false, onDiscard }: { dirty: boolean; busy?: boolean; onDiscard?: () => void }): void {
  const navigation = useNavigation();
  usePreventRemove(dirty || busy, ({ data }) => {
    if (busy) return;
    void askDiscard().then((discard) => {
      if (!discard) return;
      onDiscard?.();
      navigation.dispatch(data.action);
    });
  });
}

/**
 * PanelSubpage: una página de un panel es una pantalla de la pila (ola G), con el «Atrás» y el gesto del
 * sistema. Va en su propia ruta y lo primero de ella.
 */
export interface PanelSubpageProps {
  title: string;
  /** Junto al título, a la derecha de la cabecera. */
  aside?: React.ReactNode;
  /** Con cambios sin guardar, volver pregunta antes. */
  dirty?: boolean;
  /** El pie con la acción; sube con el teclado. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function PanelSubpage({ title, aside, dirty = false, footer, children }: PanelSubpageProps) {
  useLeaveGuard({ dirty });
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title, headerRight: aside ? () => aside : undefined }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-6 p-page">
        {children}
      </ScrollView>
      {footer ? <KeyboardFooter>{footer}</KeyboardFooter> : null}
    </View>
  );
}
