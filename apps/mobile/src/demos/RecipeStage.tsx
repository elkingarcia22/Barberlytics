import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { ApiError } from "@/lib/api/errors";
import { Switch } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Lo que tarda en contestar: lo justo para ver el estado de «guardando». */
const ANSWER_MS = 900;

const SERVER_ERROR = new ApiError({ status: 500, code: "server", message: "No se guardó. Inténtalo de nuevo." });

/** Un servidor de mentira: devuelve lo que recibe o, con «Que falle», rechaza como la API. */
export async function answer<T>(value: T, failing: boolean, error: ApiError = SERVER_ERROR): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, ANSWER_MS));
  if (failing) throw error;
  return value;
}

/**
 * El marco de una receta de «Con datos reales»: el interruptor «Que falle» y la pieza, que lee si tiene que fallar.
 * Arriba queda sitio para el aviso: en la ficha el marco mide lo que mide la pieza y la taparía.
 */
export function RecipeStage({ children, full = false }: { children: (failing: boolean) => React.ReactNode; full?: boolean }) {
  const [failing, setFailing] = React.useState(false);
  return (
    <View className={cn(full ? "flex-1 bg-background" : "gap-4 pb-10 pt-24")}>
      {full ? <Stack.Screen options={{ headerShown: true }} /> : null}
      <View className={cn("flex-row items-center justify-end gap-2", full && "px-4 pt-3")}>
        <Text size="sm" tone="secondary" importantForAccessibility="no" accessibilityElementsHidden>
          Que falle
        </Text>
        <Switch accessibilityLabel="Que falle" checked={failing} onCheckedChange={setFailing} />
      </View>
      {children(failing)}
    </View>
  );
}
