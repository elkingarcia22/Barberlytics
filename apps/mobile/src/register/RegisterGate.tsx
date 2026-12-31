import type * as React from "react";
import { View } from "react-native";

import { useSession } from "~/session/SessionProvider";
import { EmptyState } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { LoadFailure } from "./LoadFailure";
import { useRegisterAccess } from "./useRegisterAccess";

/** Una hoja de la caja abierta por un enlace: quien no lleva la caja ve por qué no, no un formulario que el servidor rechaza. */
export function RegisterGate({ children }: { children: React.ReactNode }) {
  const { forbidden } = useRegisterAccess();
  const { branch, branchError, retryBranches } = useSession();
  // Sin sucursal no hay caja en la que anotar ni vender.
  if (!forbidden && !branch && branchError) {
    return (
      <View className="flex-1 justify-center bg-background">
        <LoadFailure error={branchError} onRetry={() => void retryBranches()} />
      </View>
    );
  }
  if (!forbidden) return children;
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState icon="lock" title="No tienes acceso" description={forbidden} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
    </View>
  );
}
