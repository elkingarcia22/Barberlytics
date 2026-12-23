import { Stack, useNavigation, usePreventRemove } from "expo-router";
import * as React from "react";
import { Platform, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { haptic } from "~/vaho/haptics/haptics";
import { goBack } from "~/vaho/navigation/goBack";
import { KeyboardFooter } from "~/vaho/overlays/KeyboardFooter";
import { useActionSheet } from "~/vaho/overlays/ActionSheetProvider";
import { Button } from "~/vaho/primitives";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { Text } from "~/vaho/typography";
import { FormFocusScope } from "./FormFocusScope";

/**
 * FormSheet: el `form-drawer` de la web en el teléfono (ola C). Es el cuerpo de una ruta abierta con
 * `sheetScreenOptions` («fit» para 1–2 campos, «full» para 3 o más). Cancelar arriba a la izquierda
 * (iOS) o la X (Android); el verbo en el pie, sobre el teclado. Con cambios sin guardar, cerrar con
 * el gesto o con Atrás pide confirmar. Mientras guarda no se cierra.
 */
export interface FormSheetProps {
  title: string;
  description?: string;
  submitLabel: string;
  onSubmit: () => void | Promise<unknown>;
  cancelLabel?: string;
  /** Desde el segundo paso, Atrás sustituye a Cancelar. */
  onBack?: () => void;
  dirty?: boolean;
  pending?: boolean;
  disabled?: boolean;
  /** `false`: «Listo» en el teclado solo lo cierra. Para lo que no se deshace, como cobrar. */
  submitOnReturn?: boolean;
  tone?: "default" | "danger";
  /** El Stepper u otra cosa fija encima de los campos. */
  header?: React.ReactNode;
  children: React.ReactNode;
}

export function FormSheet({
  title,
  description,
  submitLabel,
  onSubmit,
  cancelLabel = "Cancelar",
  onBack,
  dirty = false,
  pending = false,
  disabled = false,
  submitOnReturn = true,
  tone = "default",
  header,
  children,
}: FormSheetProps) {
  const { show } = useActionSheet();
  const navigation = useNavigation();
  // Descartar: primero se quita el bloqueo (otro render) y luego se repite la salida que se paró.
  const [discardAction, setDiscardAction] = React.useState<{ action: Parameters<typeof navigation.dispatch>[0] } | null>(null);
  React.useEffect(() => {
    if (discardAction) navigation.dispatch(discardAction.action);
  }, [discardAction, navigation]);

  usePreventRemove((dirty || pending) && !discardAction, ({ data }) => {
    if (pending) return;
    show({
      title: "¿Descartar los cambios?",
      message: "Lo que escribiste no se guarda.",
      options: [
        {
          label: "Descartar",
          destructive: true,
          onPress: () => setDiscardAction({ action: data.action }),
        },
      ],
      cancelLabel: "Seguir editando",
    });
  });

  const submit = async () => {
    // La tecla de retorno también llega aquí, y ella no sabe que el botón está apagado.
    if (disabled || pending) return;
    try {
      await onSubmit();
      haptic("success");
    } catch {
      // El aviso de qué pasó lo da quien guarda (toastError); lo escrito se queda.
      haptic("error");
    }
  };

  const back = onBack ?? goBack;
  const closeLabel = onBack ? "Atrás" : cancelLabel;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title,
          headerLeft: () => (
            <Button variant="ghost" size="sm" onPress={back} disabled={pending} accessibilityLabel={closeLabel}>
              {Platform.OS === "android" && !onBack ? "✕" : closeLabel}
            </Button>
          ),
        }}
      />
      {/* Viene de una librería y no entiende clases: el margen va en el estilo. */}
      <KeyboardAwareScrollView bottomOffset={96} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 20, padding: SCREEN_MARGIN }}>
        {description ? <Text tone="secondary">{description}</Text> : null}
        {header}
        <FormFocusScope onSubmit={submitOnReturn ? submit : undefined} submitKeyHint="done">
          <View className="gap-5">{children}</View>
        </FormFocusScope>
      </KeyboardAwareScrollView>
      <KeyboardFooter>
        <Button fullWidth variant={tone === "danger" ? "destructive" : "default"} onPress={submit} loading={pending} disabled={disabled}>
          {submitLabel}
        </Button>
      </KeyboardFooter>
    </View>
  );
}
