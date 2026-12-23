import { Stack } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { FAB_CLEARANCE, HeaderActions, primaryActionOf, ScreenPrimaryAction, type RailAction } from "~/vaho/actions";
import { Halo, useHeaderGlowColor } from "~/vaho/atmosphere";
import { EmptyState } from "~/vaho/feedback";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ThemaTabs, type MobileTabItem } from "./ThemaTabs";

/**
 * ModuleScreen: module-shell y page-header en el teléfono (`docs/movil/REGLAS.md`, regla 3). El título va en
 * la cabecera del sistema; a su lado, solo el «⋯», que abre una hoja con las acciones por grupos. La principal
 * es el botón redondo de abajo. Debajo de la cabecera, como máximo una fila de control.
 */
export interface ModuleScreenProps {
  title: string;
  /** Solo si dice algo que el título no: en el teléfono ocupa la primera línea de la pantalla. */
  description?: string;
  /** Lo que va junto a la descripción: una cifra, un estado. */
  meta?: React.ReactNode;
  /** Todo lo que se hace en la pantalla. `primary` es el botón redondo; las demás van en la hoja, según su `group`. */
  actions?: readonly RailAction[];
  /** La fila de control: la fecha, unos filtros rápidos. Ocupa el lugar de las pestañas: una pantalla lleva una u otras. */
  control?: React.ReactNode;
  tabs?: readonly MobileTabItem[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** Sin permiso: el motivo, sin pestañas ni contenido. */
  forbidden?: string;
  /** Sin scroll propio: para una lista (FlashList) que ya hace scroll. Esa lista deja abajo `FAB_CLEARANCE`. */
  scroll?: boolean;
  children?: React.ReactNode;
}

const NO_ACTIONS: readonly RailAction[] = [];
const BOTTOM_SPACE = 32;

export function ModuleScreen({ title, description, meta, actions = NO_ACTIONS, control, tabs, tab, onTabChange, forbidden, scroll = true, children }: ModuleScreenProps) {
  const glow = useHeaderGlowColor();
  const header = (
    <Stack.Screen
      options={{
        title,
        headerRight: () => <HeaderActions title={title} actions={forbidden ? NO_ACTIONS : actions} />,
        // El primer tono de la luz de abajo, liso: el degradado es de toda la pantalla.
        ...(forbidden ? null : { headerStyle: { backgroundColor: glow } }),
      }}
    />
  );
  if (forbidden) {
    return (
      <>
        {header}
        <EmptyState icon="warning" title="No tienes acceso" description={forbidden} />
      </>
    );
  }
  const hasPrimary = primaryActionOf(actions) !== undefined;
  const row = control ?? (tabs && tab && onTabChange ? <ThemaTabs tabs={tabs} activeTabId={tab} onTabChange={onTabChange} accessibilityLabel={title} /> : null);
  const top = (
    <View className={cn("gap-3 px-page pt-2", (description || meta || row) && "pb-3")}>
      {description || meta ? (
        <View className="gap-1">
          {description ? <Text size="sm" tone="secondary">{description}</Text> : null}
          {meta}
        </View>
      ) : null}
      {row}
    </View>
  );
  if (!scroll) {
    return (
      <View className="flex-1 bg-background">
        <Halo placement="header" />
        {header}
        {top}
        {children}
        <ScreenPrimaryAction actions={actions} />
      </View>
    );
  }
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        // La última fila sube por encima del botón redondo.
        contentContainerStyle={{ paddingBottom: hasPrimary ? FAB_CLEARANCE : BOTTOM_SPACE }}
      >
        <Halo placement="header" />
        {header}
        {top}
        <View className="px-page">{children}</View>
      </ScrollView>
      <ScreenPrimaryAction actions={actions} />
    </View>
  );
}
