import { Stack } from "expo-router";
import { View } from "react-native";

import { EmptyState } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { AgendaError } from "./AgendaError";

/** El detalle no se pudo abrir: falló la red, o ya no existe (lo resolvió otra persona). */
export function MissingRecord({ error, title, onRetry }: { error: unknown; title: string; onRetry: () => unknown }) {
  return (
    <View className="flex-1 justify-center bg-background">
      <Stack.Screen options={{ title: "" }} />
      {error ? (
        <AgendaError error={error} onRetry={onRetry} />
      ) : (
        <EmptyState
          icon="calendar"
          title={title}
          description="Puede que ya la quitaran."
          action={
            <Button variant="outline" onPress={goBack}>
              Volver
            </Button>
          }
        />
      )}
    </View>
  );
}
