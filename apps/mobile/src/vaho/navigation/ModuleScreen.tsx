import { Stack } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { ActionFab, fabActionOf, HeaderActions, runAction, useFabScroll, type RailAction } from "~/vaho/actions";
import { Halo, useHeaderGlowColor } from "~/vaho/atmosphere";
import { EmptyState } from "~/vaho/feedback";
import { Menu, type MenuItem } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ThemaTabs, type MobileTabItem } from "./ThemaTabs";

/**
 * ModuleScreen (ola A): module-shell y page-header en el teléfono. El título va en la cabecera del
 * sistema (grande en iOS) y no en el contenido; las migas no existen, las hace «Atrás». Arriba a la
 * derecha, una acción principal y el resto en el «⋯». Debajo, la descripción y las pestañas.
 */
export interface HeaderAction {
  label: string;
  onPress: () => void;
}

export interface ModuleScreenProps {
  title: string;
  description?: string;
  /** Lo que va junto a la descripción: una cifra, un estado. */
  meta?: React.ReactNode;
  /** Las acciones de la pantalla, declaradas como en la web: la principal a la vista, el resto en el «⋯». */
  actions?: readonly RailAction[];
  primaryAction?: HeaderAction;
  menu?: { items: readonly MenuItem[]; onSelect: (id: string) => void };
  tabs?: readonly MobileTabItem[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** Sin permiso: el motivo, sin pestañas ni contenido. */
  forbidden?: string;
  /** Sin scroll propio: para una lista (FlashList) que ya hace scroll. */
  scroll?: boolean;
  children?: React.ReactNode;
}

function HeaderRight({ primaryAction, menu }: Pick<ModuleScreenProps, "primaryAction" | "menu">) {
  if (!primaryAction && !menu) return null;
  return (
    <View className="flex-row items-center gap-1">
      {primaryAction ? (
        <Button variant="ghost" size="sm" onPress={primaryAction.onPress}>
          {primaryAction.label}
        </Button>
      ) : null}
      {menu ? <Menu items={menu.items} onSelect={menu.onSelect} /> : null}
    </View>
  );
}

export function ModuleScreen({ title, description, meta, actions = [], primaryAction, menu, tabs, tab, onTabChange, forbidden, scroll = true, children }: ModuleScreenProps) {
  const { extended, onScroll } = useFabScroll();
  const fab = fabActionOf(actions);
  const glow = useHeaderGlowColor();
  const right = actions.length > 0 ? <HeaderActions actions={actions} /> : <HeaderRight primaryAction={primaryAction} menu={menu} />;
  const header = <Stack.Screen options={{ title, headerRight: forbidden ? undefined : () => right, ...(forbidden ? null : { headerStyle: { backgroundColor: glow } }) }} />;
  const floating = fab ? <ActionFab label={fab.label} icon={fab.icon} blockedReason={fab.blockedReason} extended={extended} onPress={() => void runAction(fab)} /> : null;
  if (forbidden) {
    return (
      <>
        {header}
        <EmptyState icon="warning" title="No tienes acceso" description={forbidden} />
      </>
    );
  }
  const top = (
    <View className={cn("gap-3 px-4 pt-2", (description || meta || tabs) && "pb-3")}>
      {description || meta ? (
        <View className="gap-1">
          {description ? <Text size="sm" tone="secondary">{description}</Text> : null}
          {meta}
        </View>
      ) : null}
      {tabs && tab && onTabChange ? <ThemaTabs tabs={tabs} activeTabId={tab} onTabChange={onTabChange} accessibilityLabel={title} /> : null}
    </View>
  );
  if (!scroll) {
    return (
      <View className="flex-1 bg-background">
        <Halo placement="header" />
        {header}
        {top}
        {children}
        {floating}
      </View>
    );
  }
  const body = (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      // Con el botón flotante, la última fila tiene que poder subir por encima de él.
      contentContainerClassName={fab ? "pb-24" : "pb-8"}
      onScroll={fab ? onScroll : undefined}
      scrollEventThrottle={32}
    >
      <Halo placement="header" />
      {header}
      {top}
      <View className="px-4">{children}</View>
    </ScrollView>
  );
  if (!floating) return body;
  return (
    <View className="flex-1">
      {body}
      {floating}
    </View>
  );
}
