import { Stack } from "expo-router";

import { screenHeaderOptions } from "~/vaho/navigation";
import { useVahoTheme } from "~/vaho/theme";

/** El agente es un modal con su propia pila: el hilo, las conversaciones anteriores y la voz encima. */
export default function AgentLayout() {
  const { theme } = useVahoTheme();
  return (
    <Stack screenOptions={screenHeaderOptions(theme, { large: false })}>
      <Stack.Screen name="index" options={{ title: "Clipper" }} />
      <Stack.Screen name="historial" options={{ title: "Conversaciones" }} />
      <Stack.Screen name="voz" options={{ presentation: "fullScreenModal", headerShown: false, title: "Hablar con Clipper" }} />
    </Stack>
  );
}
