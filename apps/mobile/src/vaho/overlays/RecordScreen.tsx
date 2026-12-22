import { Stack } from "expo-router";
import * as React from "react";
import { AccessibilityInfo, ScrollView, View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

/**
 * RecordScreen: la ficha de un registro, que en la web es `RecordModal` (ola G). Es una pantalla de la
 * pila: «Atrás» deja la lista donde estaba. Las flechas pasan al anterior y al siguiente sin volver.
 */
export interface RecordScreenProps {
  /** Los registros en el orden de la lista, con sus filtros. */
  ids: readonly string[];
  openId: string;
  /** Cambia de registro: `router.setParams({ id })`, para no apilar pantallas. */
  onOpenChange: (id: string) => void;
  title: string;
  titleLeading?: React.ReactNode;
  description?: string;
  /** «Cliente anterior», «Cliente siguiente». */
  prevLabel?: string;
  nextLabel?: string;
  /** El pie con la acción (`ActionFooter`). */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function RecordScreen({ ids, openId, onOpenChange, title, titleLeading, description, prevLabel = "Anterior", nextLabel = "Siguiente", footer, children }: RecordScreenProps) {
  const index = ids.indexOf(openId);
  const position = index >= 0 ? `${index + 1} de ${ids.length}` : "";
  const first = React.useRef(true);
  React.useEffect(() => {
    // Al entrar, el sistema ya dice el título: solo se anuncia al pasar a otro.
    if (first.current) {
      first.current = false;
      return;
    }
    AccessibilityInfo.announceForAccessibility(`${title}, ${position}`);
  }, [title, position]);
  const arrow = (label: string, icon: "chevronUp" | "chevronDown", target: string | undefined) => (
    <Button variant="ghost" size="icon" aria-label={label} disabled={!target} onPress={() => target && onOpenChange(target)}>
      <ThemaIcon name={icon} />
    </Button>
  );
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: position,
          headerRight:
            ids.length > 1 && index >= 0
              ? () => (
                  <View className="flex-row">
                    {arrow(prevLabel, "chevronUp", ids[index - 1])}
                    {arrow(nextLabel, "chevronDown", ids[index + 1])}
                  </View>
                )
              : undefined,
        }}
      />
      {/* Otro registro empieza arriba, no donde se quedó el anterior. */}
      <ScrollView key={openId} contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-6 p-page">
        <View className="flex-row items-center gap-3">
          {titleLeading}
          <View className="flex-1 gap-0.5">
            <Heading level={2}>{title}</Heading>
            {description ? <Text variant="muted">{description}</Text> : null}
          </View>
        </View>
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
