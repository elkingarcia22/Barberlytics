import { Stack } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { FAB_CLEARANCE, primaryActionOf, ScreenActionsRow, ScreenPrimaryAction, type RailAction } from "~/vaho/actions";
import { Halo, useHeaderGlowColor } from "~/vaho/atmosphere";
import { EmptyState } from "~/vaho/feedback";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { HeaderAccount } from "./headerAccount";
import { ThemaTabs, type MobileTabItem } from "./ThemaTabs";

/**
 * ModuleScreen: module-shell y page-header en el teléfono (`docs/movil/REGLAS.md`, regla 3). El título va en
 * la cabecera del sistema, sin acciones a su lado. Debajo, como máximo una fila de control y la de acciones
 * (`ScreenActionsRow`): la principal, «⋮» con las demás y los filtros.
 */
export interface ModuleScreenProps {
  title: string;
  /** Solo si dice algo que el título no: en el teléfono ocupa la primera línea de la pantalla. */
  description?: string;
  /** Lo que va junto a la descripción: una cifra, un estado. */
  meta?: React.ReactNode;
  /** Todo lo que se hace en la pantalla. `primary` abre la fila; las demás van en la hoja de «⋮», según su `group`. */
  actions?: readonly RailAction[];
  /** La principal, en un botón redondo abajo a la derecha y sin fila de acciones. Solo la agenda, que ya tiene sus botones junto a la fecha. */
  roundPrimary?: boolean;
  /** La fila de control: la fecha, unos filtros rápidos. Ocupa el lugar de las pestañas: una pantalla lleva una u otras. */
  control?: React.ReactNode;
  tabs?: readonly MobileTabItem[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** Sin permiso: el motivo, sin pestañas ni contenido. */
  forbidden?: string;
  /** Sin scroll propio: para una lista (FlashList) que ya hace scroll. Con `roundPrimary`, esa lista deja abajo `FAB_CLEARANCE`. */
  scroll?: boolean;
  /** El contenido llena el alto que sobra y va de borde a borde (semana, mes): su margen lo pone él. Si no cabe, hace scroll. */
  fill?: boolean;
  /** Al acercarse al final del scroll: para sumar lo siguiente. */
  onEndReached?: () => void;
  children?: React.ReactNode;
}

const NO_ACTIONS: readonly RailAction[] = [];
const BOTTOM_SPACE = 32;
/** Cuánto antes del final se avisa. */
const END_MARGIN = 600;

export function ModuleScreen({ title, description, meta, actions = NO_ACTIONS, roundPrimary = false, control, tabs, tab, onTabChange, forbidden, scroll = true, fill = false, onEndReached, children }: ModuleScreenProps) {
  const glow = useHeaderGlowColor();
  const header = (
    <Stack.Screen
      options={{
        title,
        headerRight: () => <HeaderAccount />,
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
  const hasRoundButton = roundPrimary && primaryActionOf(actions) !== undefined;
  const actionsRow = roundPrimary ? null : <ScreenActionsRow actions={actions} title={title} />;
  // Con pestañas propias la pantalla es una ficha: sus acciones valen para todas y van antes. Las de un módulo, después.
  const hasOwnTabs = !control && Boolean(tabs);
  const row = control ?? (tabs && tab && onTabChange ? <ThemaTabs tabs={tabs} activeTabId={tab} onTabChange={onTabChange} aria-label={title} /> : null);
  const top = (
    <View className={cn("gap-3 px-page pt-2", (description || meta || row || (!roundPrimary && actions.length > 0)) && "pb-3")}>
      {description || meta ? (
        <View className="gap-1">
          {description ? <Text size="sm" tone="secondary">{description}</Text> : null}
          {meta}
        </View>
      ) : null}
      {hasOwnTabs ? actionsRow : null}
      {row}
      {hasOwnTabs ? null : actionsRow}
    </View>
  );
  if (!scroll) {
    return (
      <View className="flex-1 bg-background">
        <Halo placement="header" />
        {header}
        {top}
        {children}
        {roundPrimary ? <ScreenPrimaryAction actions={actions} /> : null}
      </View>
    );
  }
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        scrollEventThrottle={onEndReached ? 100 : undefined}
        onScroll={
          onEndReached &&
          (({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
            if (contentOffset.y + layoutMeasurement.height > contentSize.height - END_MARGIN) onEndReached();
          })
        }
        contentInsetAdjustmentBehavior="automatic"
        // La última fila sube por encima del botón redondo.
        contentContainerStyle={{ paddingBottom: hasRoundButton ? FAB_CLEARANCE : BOTTOM_SPACE, flexGrow: fill ? 1 : undefined }}
      >
        <Halo placement="header" />
        {header}
        {top}
        <View className={fill ? "grow" : "px-page"}>{children}</View>
      </ScrollView>
      {roundPrimary ? <ScreenPrimaryAction actions={actions} /> : null}
    </View>
  );
}
