import type * as React from "react";
import { View } from "react-native";

import { EmptyState } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { useCampaignAccess } from "./useCampaignAccess";

/** Una campaña o la hoja de crearla abiertas por un enlace: quien no puede ve por qué no. */
export function CampaignGate({ children }: { children: React.ReactNode }) {
  const { forbidden } = useCampaignAccess();
  if (!forbidden) return children;
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState icon="lock" title="No tienes acceso" description={forbidden} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
    </View>
  );
}
