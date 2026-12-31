import { Stack, useNavigation, usePreventRemove } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { KeyboardFooter, ScreenScroll, useActionSheet } from "~/vaho/overlays";

/**
 * Con cambios sin guardar, salir pregunta antes: el gesto, «Atrás» y el botón de Android. `busy` cierra
 * la salida del todo, a mitad de un cobro. Pregunta con la hoja de acciones del sistema, igual que `FormSheet`: una
 * alerta es para lo que nadie esperaba, y aquí la persona acaba de tocar «Atrás».
 */
export function useLeaveGuard({ dirty, busy = false, onDiscard }: { dirty: boolean; busy?: boolean; onDiscard?: () => void }): void {
  const navigation = useNavigation();
  const { show } = useActionSheet();
  // Descartar: primero se quita el bloqueo (otro render) y luego se repite la salida que se paró.
  const [discardAction, setDiscardAction] = React.useState<{ action: Parameters<typeof navigation.dispatch>[0] } | null>(null);
  React.useEffect(() => {
    if (discardAction) navigation.dispatch(discardAction.action);
  }, [discardAction, navigation]);
  usePreventRemove((dirty || busy) && !discardAction, ({ data }) => {
    if (busy) return;
    show({
      title: "¿Descartar los cambios?",
      message: "Lo que cambiaste no se guarda.",
      options: [
        {
          label: "Descartar",
          destructive: true,
          onPress: () => {
            onDiscard?.();
            setDiscardAction({ action: data.action });
          },
        },
      ],
      cancelLabel: "Seguir aquí",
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
      <ScreenScroll footer={footer ? <KeyboardFooter>{footer}</KeyboardFooter> : null}>{children}</ScreenScroll>
    </View>
  );
}
