import { Stack } from "expo-router";

import { useVahoTheme } from "~/vaho/theme";
import { screenHeaderOptions } from "./screenHeader";

/** La pila de una pestaña: las pestañas nativas no tienen cabecera propia, la pone esta pila. */
export function TabStack({ title }: { title: string }) {
  const { theme } = useVahoTheme();
  return (
    <Stack screenOptions={screenHeaderOptions(theme)}>
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}
