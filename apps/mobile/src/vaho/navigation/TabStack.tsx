import { Stack } from "expo-router";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";
import { screenHeaderOptions } from "./screenHeader";

import { useTabAccount } from "./headerAccount";

/** La pila de una pestaña: las pestañas nativas no tienen cabecera propia, la pone esta pila. `children`, sus otras pantallas. */
export function TabStack({ title, account = true, children }: { title: string; account?: boolean; children?: React.ReactNode }) {
  const avatar = useTabAccount();
  const { theme } = useVahoTheme();
  return (
    <Stack screenOptions={screenHeaderOptions(theme)}>
      <Stack.Screen name="index" options={{ title, headerRight: account && avatar ? () => avatar : undefined }} />
      {children}
    </Stack>
  );
}
