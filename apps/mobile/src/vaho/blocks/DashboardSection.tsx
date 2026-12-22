import * as React from "react";
import { useWindowDimensions, View } from "react-native";

import { SectionHeader } from "~/vaho/data-display/SectionHeader";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Text } from "~/vaho/typography";

export interface DashboardSectionProps {
  /** Qué pregunta responden estas gráficas. */
  title: string;
  description?: string;
  action?: React.ReactNode;
  /** Para llegar con un enlace. */
  sectionId?: string;
  /** Sin conexión: desde cuándo son las cifras. Se dice una vez, no en cada tarjeta. */
  staleLabel?: string;
  /** En lugar de las gráficas cuando no hay nada que contar. */
  emptyLabel?: string;
  children?: React.ReactNode;
}

const TWO_COLUMNS = 700;

/** DashboardSection: un grupo de gráficas con su pregunta. Una por fila; en una tableta, dos. */
export function DashboardSection({ title, description, action, sectionId, staleLabel, emptyLabel, children }: DashboardSectionProps) {
  const { width } = useWindowDimensions();
  const cards = React.Children.toArray(children);
  const two = width >= TWO_COLUMNS;
  return (
    <View nativeID={sectionId} className="gap-1">
      <SectionHeader title={title} description={description} action={action} />
      {staleLabel ? (
        <View className="flex-row items-center gap-1.5 pb-2">
          <ThemaIcon name="clock" size="xs" tone="muted" />
          <Text variant="caption">{staleLabel}</Text>
        </View>
      ) : null}
      {emptyLabel ? (
        <Text tone="muted">{emptyLabel}</Text>
      ) : (
        <View className={two ? "flex-row flex-wrap justify-between gap-y-3" : "gap-3"}>
          {cards.map((card, index) => (
            <View key={index} className={two ? "w-[49%]" : "w-full"}>
              {card}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
