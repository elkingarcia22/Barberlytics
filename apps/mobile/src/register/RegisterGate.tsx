import type * as React from "react";
import { View } from "react-native";

import { EmptyState } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { useRegisterAccess } from "./useRegisterAccess";

/** Una hoja de la caja abierta por un enlace: quien no lleva la caja ve por qué no, no un formulario que el servidor rechaza. */
export function RegisterGate({ children }: { children: React.ReactNode }) {
  const { forbidden } = useRegisterAccess();
  if (!forbidden) return children;
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState icon="lock" title="No tienes acceso" description={forbidden} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
    </View>
  );
}
