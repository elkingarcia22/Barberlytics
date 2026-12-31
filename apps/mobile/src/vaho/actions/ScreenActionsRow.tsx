import type * as React from "react";
import { View } from "react-native";

import { FilterIconButton } from "~/vaho/filters/FilterIconButton";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { DEFAULT_MENU_LABEL } from "~/vaho/overlays/menuTypes";
import { Button } from "~/vaho/primitives";
import { useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { actionGroups, primaryActionOf } from "./actionGroups";
import { useActionsSheet } from "./actionsSheetStore";
import { runAction, type RailAction } from "./actionTypes";

const FILTERS_ID = "filters";

export interface ScreenActionsRowProps {
  /** Todo lo que se hace en la pantalla. La acción con id «filters» va con su icono, entre buscar y «⋮». */
  actions: readonly RailAction[];
  /** El título de la hoja de «Más acciones». */
  title?: string;
  /** El icono de buscar: abre y guarda el campo, que pone quien monta la fila. */
  search?: { label: string; isOpen: boolean; onToggle: () => void };
  /** El botón de filtros, si no es una acción: un `FilterSheet` con `iconOnly`. */
  filters?: React.ReactNode;
  /** Lo que va a la izquierda, en la misma línea: cuántos hay. */
  leading?: React.ReactNode;
  className?: string;
}

/** Una acción en su icono. Su nombre lo lee el lector de pantalla. */
function ActionIcon({ action, isPrimary = false }: { action: RailAction; isPrimary?: boolean }) {
  return (
    <Button
      size="icon"
      variant={isPrimary ? "default" : "outline"}
      className={action.blockedReason ? "opacity-50" : undefined}
      aria-label={action.label}
      accessibilityHint={action.blockedReason ?? undefined}
      loading={action.pending}
      onPress={() => void runAction(action)}
    >
      <ThemaIcon name={action.icon} tone={isPrimary ? "inverse" : undefined} />
    </Button>
  );
}

/**
 * ScreenActionsRow: las acciones de una pantalla, juntas, en iconos y a la derecha, igual que en la web chica
 * (`CompactActionsRow`). De derecha a izquierda: la principal, con color; «⋮» con las demás; los filtros; y buscar.
 * Si aparte de la principal hay una sola, va directa. La ponen `ModuleScreen` y `DataList`.
 */
export function ScreenActionsRow({ actions, title = DEFAULT_MENU_LABEL, search, filters, leading, className }: ScreenActionsRowProps) {
  const scale = useFontScale();
  const primary = primaryActionOf(actions);
  const filterAction = actions.find((action) => action.id === FILTERS_ID);
  const others = actions.filter((action) => action.id !== FILTERS_ID);
  const rest = actionGroups(others).flatMap((group) => group.actions);
  const open = useActionsSheet({ title, actions: others });
  if (!primary && rest.length === 0 && !filterAction && !filters && !search && !leading) return null;

  return (
    <View className={cn("flex-row items-center justify-end gap-2", className)}>
      {leading ? <View className="min-w-0 flex-1">{leading}</View> : null}
      {search ? (
        <Button variant="outline" size="icon" aria-label={search.label} accessibilityState={{ expanded: search.isOpen }} onPress={search.onToggle}>
          <ThemaIcon name="search" />
        </Button>
      ) : null}
      {filterAction ? (
        <FilterIconButton label={filterAction.value ? `${filterAction.label}, ${filterAction.value}` : filterAction.label} isOn={Boolean(filterAction.value)} onPress={filterAction.onSelect} />
      ) : null}
      {filters}
      {rest.length === 1 ? <ActionIcon action={rest[0]} /> : null}
      {rest.length > 1 ? (
        // `rows` decide si la hoja mide su contenido: con la letra grande caben menos filas.
        <Button variant="outline" size="icon" aria-label={DEFAULT_MENU_LABEL} onPress={() => open({ rows: String(Math.ceil(rest.length * scale)) })}>
          <ThemaIcon name="more" />
        </Button>
      ) : null}
      {primary ? <ActionIcon action={primary} isPrimary /> : null}
    </View>
  );
}
