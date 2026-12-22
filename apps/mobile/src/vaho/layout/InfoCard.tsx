import type * as React from "react";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { Card } from "~/vaho/data-display";
import { Skeleton } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Heading, LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * InfoCard: un bloque con título de una ficha o un tablero (ola G). Con `onPress` se toca entera, y
 * entonces no lleva `actions`: un botón dentro de otro no se alcanza con el lector.
 */
export interface InfoCardProps {
  title: string;
  description?: string;
  /** Una acción corta a la derecha del título; con letra grande baja debajo. */
  actions?: React.ReactNode;
  /** El título de las tarjetas de un tablero: más pequeño y con la barra de acento de `MetricCard`. */
  accent?: boolean;
  onPress?: () => void;
  testID?: string;
  children?: React.ReactNode;
}

function Title({ title, description, accent }: Pick<InfoCardProps, "title" | "description" | "accent">) {
  return (
    <View className={cn("flex-1 gap-0.5", accent && "flex-row gap-2.5")}>
      {accent ? <View className="w-[3px] self-stretch rounded-full bg-primary" /> : null}
      <View className={cn(accent && "flex-1")}>
        {accent ? (
          <Text size="sm" weight="semibold" accessibilityRole="header">
            {title}
          </Text>
        ) : (
          <Heading level={4}>{title}</Heading>
        )}
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function InfoCard({ title, description, actions, accent = false, onPress, testID, children }: InfoCardProps) {
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <Card testID={testID} onPress={onPress} accessibilityLabel={onPress ? [title, description].filter(Boolean).join(", ") : undefined}>
      <View className={cn("gap-3", !stacked && "flex-row items-center")}>
        <Title title={title} description={description} accent={accent} />
        {onPress ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : actions}
      </View>
      {children}
    </Card>
  );
}

export interface InfoCardSkeletonProps {
  /** Si el título ya se sabe, se pinta de verdad y solo espera el contenido. */
  title?: string;
  description?: string;
  rows?: number;
  children?: React.ReactNode;
}

export function InfoCardSkeleton({ title, description, rows = 3, children }: InfoCardSkeletonProps) {
  return (
    <Card accessible accessibilityState={{ busy: true }} accessibilityLabel={title ? `Cargando ${title}` : "Cargando"}>
      {title ? <Title title={title} description={description} /> : <Skeleton width="45%" height={22} />}
      {children ?? Array.from({ length: rows }, (_, index) => <Skeleton key={index} height={20} width={index === rows - 1 ? "70%" : "100%"} />)}
    </Card>
  );
}

export type StatTone = "positive" | "warning" | "negative";
const STAT_TONE: Record<StatTone, string> = { positive: "text-success-text", warning: "text-warning-text", negative: "text-destructive-text" };

export interface StatProps {
  label: string;
  /** La cifra ya escrita. */
  value: string;
  icon?: IconName;
  /** Con qué se compara: «Suele tener 12». */
  hint?: string;
  /** Solo cuando la cifra es una noticia: algo por cobrar, citas perdidas. */
  tone?: StatTone;
}

/** Stat: una cifra con su nombre dentro de una `InfoCard`. Se lee de una vez. */
export function Stat({ label, value, icon, hint, tone }: StatProps) {
  return (
    <View accessible accessibilityLabel={[label, value, hint].filter(Boolean).join(", ")} className="min-w-[45%] flex-1 gap-0.5">
      <View className="flex-row items-center gap-1.5">
        {icon ? <ThemaIcon name={icon} size="xs" tone="muted" /> : null}
        <Text size="xs" tone="muted">
          {label}
        </Text>
      </View>
      <Text size="lg" weight="semibold" tabular className={cn(tone && STAT_TONE[tone])}>
        {value}
      </Text>
      {hint ? (
        <Text size="xs" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
