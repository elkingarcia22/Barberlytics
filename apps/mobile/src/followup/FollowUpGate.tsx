import * as React from "react";
import { View } from "react-native";

import { FollowUpScopeContext } from "~/data/followUps";
import { EmptyState } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { scopeFrom } from "./followUpRoutes";
import { useFollowUpAccess } from "./useFollowUpAccess";

interface FollowUpGateProps {
  /** El `ambito` de la ruta: de Seguimiento o de Momentos. */
  ambito?: string;
  /** Solo para quien manda mensajes. */
  toWrite?: boolean;
  children: React.ReactNode;
}

/** Un caso o una hoja, que pueden abrirse por un enlace: pide lo de su ámbito, y quien no puede ve por qué no. */
export function FollowUpGate({ ambito, ...props }: FollowUpGateProps) {
  return (
    <FollowUpScopeContext.Provider value={scopeFrom(ambito)}>
      <Gate {...props} />
    </FollowUpScopeContext.Provider>
  );
}

function Gate({ toWrite = false, children }: Omit<FollowUpGateProps, "ambito">) {
  const { forbidden, canWrite } = useFollowUpAccess();
  const reason = forbidden ?? (toWrite && !canWrite ? "Los mensajes los envía el dueño o el administrador." : undefined);
  if (!reason) return children;
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState icon="lock" title="No tienes acceso" description={reason} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
    </View>
  );
}
