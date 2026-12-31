import * as React from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";

import { resolveCheckState, toggleBranch, type CheckState } from "@/components/data-display/treeSelection";
import type { IconName } from "@/icons/iconTypes";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { SelectMark } from "~/vaho/selection/SelectMark";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Tree: lo que cuelga de algo (una sucursal y su equipo, una categoría y sus servicios) en acordeones anidados. Tocar una
 * rama la abre en su sitio y sus hijos entran con sangría; tocar una hoja la elige. Con `multiple`, la casilla de una
 * rama marca todo lo que tiene dentro: la cascada es la misma de la web (`treeSelection`).
 */
export interface TreeNode {
  id: string;
  label: string;
  icon?: IconName;
  /** Cuántos cuelgan de él. */
  count?: number;
  /** No se elige ni cuenta. Di por qué en `label`: «Sergio (de vacaciones)». */
  disabled?: boolean;
  children?: readonly TreeNode[];
}

export interface TreeProps {
  nodes: readonly TreeNode[];
  /** Ramas abiertas al empezar. */
  defaultExpandedIds?: readonly string[];
  /** Con `multiple`, casilla por nodo. Con `single`, se elige una hoja; las ramas solo abren. */
  selectable?: "none" | "single" | "multiple";
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Qué contiene, para el lector: «Sedes y equipo». */
  "aria-label"?: string;
  emptyLabel?: string;
  className?: string;
}

const OPEN_MS = 200;

export function Tree({ nodes, defaultExpandedIds = [], selectable = "none", selectedIds, defaultSelectedIds = [], onSelectedChange, "aria-label": accessibilityLabel, emptyLabel = "Sin elementos", className }: TreeProps) {
  const [expanded, setExpanded] = React.useState<readonly string[]>(defaultExpandedIds);
  const [own, setOwn] = React.useState<readonly string[]>(defaultSelectedIds);
  const selected = new Set(selectedIds ?? own);

  const toggleOpen = (id: string) => {
    haptic("selection");
    setExpanded((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  };
  const select = (node: TreeNode) => {
    haptic("selection");
    const next = selectable === "multiple" ? [...toggleBranch(nodes, node, selected)] : selected.has(node.id) ? [] : [node.id];
    if (selectedIds === undefined) setOwn(next);
    onSelectedChange?.(next);
  };

  if (nodes.length === 0) {
    return (
      <Text size="sm" tone="muted" className="px-2 py-6 text-center">
        {emptyLabel}
      </Text>
    );
  }
  return (
    <View accessibilityLabel={accessibilityLabel} className={cn("overflow-hidden rounded-2xl border border-border/60 bg-card", className)}>
      {nodes.map((node, index) => (
        <View key={node.id} className={cn(index > 0 && "border-t border-border/60")}>
          <TreeItem node={node} level={1} expanded={expanded} selected={selected} selectable={selectable} onToggle={toggleOpen} onSelect={select} />
        </View>
      ))}
    </View>
  );
}

interface TreeItemProps {
  node: TreeNode;
  level: number;
  expanded: readonly string[];
  selected: ReadonlySet<string>;
  selectable: NonNullable<TreeProps["selectable"]>;
  onToggle: (id: string) => void;
  onSelect: (node: TreeNode) => void;
}

const CHECKED: Record<CheckState, boolean | "mixed"> = { checked: true, unchecked: false, indeterminate: "mixed" };

function TreeItem({ node, level, expanded, selected, selectable, onToggle, onSelect }: TreeItemProps) {
  const isStill = useReducedMotion();
  const children = node.children ?? [];
  const isBranch = children.length > 0;
  const isOpen = isBranch && expanded.includes(node.id);
  const isMultiple = selectable === "multiple";
  const state = isMultiple ? resolveCheckState(node, selected) : selected.has(node.id) ? "checked" : "unchecked";
  const isPicked = !isBranch && selectable !== "none" && state === "checked";
  const canSelect = selectable !== "none" && !isBranch;
  const press = isBranch ? () => onToggle(node.id) : canSelect ? () => onSelect(node) : undefined;
  const count = node.count === undefined ? "" : `, ${node.count}`;
  const label = `${node.label}${count}, nivel ${level}`;
  const rowClass = cn("min-h-12 flex-1 flex-row items-center gap-3 py-2.5 pr-4", isMultiple && isBranch ? "pl-0" : "pl-3");
  const row = (
    <>
      {isMultiple && !isBranch ? <SelectMark kind="checkbox" checked={state === "checked"} /> : null}
      {node.icon ? <ThemaIcon name={node.icon} size="sm" tone={isPicked ? "primary" : "muted"} /> : null}
      <Text weight={isBranch || isPicked ? "semibold" : "normal"} className="flex-1">
        {node.label}
      </Text>
      {node.count === undefined ? null : (
        <Text size="sm" tone="muted" tabular>
          {node.count}
        </Text>
      )}
      {isBranch ? <Chevron isOpen={isOpen} isStill={isStill} /> : selectable === "single" && isPicked ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
    </>
  );

  return (
    <Animated.View layout={isStill ? undefined : LinearTransition.duration(OPEN_MS)}>
      <View className="flex-row items-center">
        {/* En una rama la casilla marca todo lo de dentro y el resto de la fila abre: son dos toques distintos. */}
        {isMultiple && isBranch ? (
          <VahoPressable
            accessibilityRole="checkbox"
            accessibilityLabel={`${node.label}, con todo lo que tiene dentro`}
            accessibilityState={{ checked: CHECKED[state], disabled: node.disabled }}
            aria-checked={CHECKED[state]}
            disabled={node.disabled}
            onPress={() => onSelect(node)}
            className="min-h-12 w-12 items-center justify-center"
            pressedClassName="active:opacity-70"
          >
            <SelectMark kind="checkbox" checked={state === "indeterminate" ? "indeterminate" : state === "checked"} />
          </VahoPressable>
        ) : null}
        {press ? (
          <VahoPressable
            onPress={press}
            disabled={node.disabled}
            accessibilityRole={isBranch ? "button" : isMultiple ? "checkbox" : "radio"}
            accessibilityLabel={label}
            accessibilityState={{ expanded: isBranch ? isOpen : undefined, checked: canSelect ? state === "checked" : undefined, disabled: node.disabled }}
            aria-expanded={isBranch ? isOpen : undefined}
            aria-checked={canSelect ? state === "checked" : undefined}
            className={rowClass}
            pressedClassName="active:bg-muted"
          >
            {row}
          </VahoPressable>
        ) : (
          // Solo para leer: un botón sin acción sale apagado y el lector lo anuncia como deshabilitado.
          <View accessible accessibilityRole="text" accessibilityLabel={label} accessibilityState={node.disabled ? { disabled: true } : undefined} className={cn(rowClass, node.disabled && "opacity-50")}>
            {row}
          </View>
        )}
      </View>
      {isOpen ? (
        <Animated.View entering={isStill ? undefined : FadeIn.duration(OPEN_MS)} exiting={isStill ? undefined : FadeOut.duration(120)}>
          {/* Animated.View no recibe clases de NativeWind: la sangría y la línea guía van por dentro. */}
          <View className="mb-1.5 ml-6 border-l border-border/60 pl-1">
            {children.map((child) => (
              <TreeItem key={child.id} node={child} level={level + 1} expanded={expanded} selected={selected} selectable={selectable} onToggle={onToggle} onSelect={onSelect} />
            ))}
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

function Chevron({ isOpen, isStill }: { isOpen: boolean; isStill: boolean }) {
  const style = useAnimatedStyle(() => {
    const angle = isOpen ? 180 : 0;
    return { transform: [{ rotate: `${isStill ? angle : withTiming(angle, { duration: OPEN_MS })}deg` }] };
  });
  return (
    <Animated.View style={style}>
      <ThemaIcon name="chevronDown" size="sm" tone="muted" />
    </Animated.View>
  );
}
