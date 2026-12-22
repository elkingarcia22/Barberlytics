import * as React from "react";
import { AccessibilityInfo, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { toast } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { cn } from "~/vaho/utils";

/**
 * Sortable en el teléfono (ola D): reordenar barberos o servicios. No se reordena con pulsación larga
 * (choca con el menú contextual y la selección): con `editing` aparecen asas y se arrastra desde ellas.
 * Para el lector, cada fila trae «Subir» y «Bajar». Pensado para listas cortas (menos de 30): las filas
 * miden lo mismo y no hay desplazamiento automático al arrastrar cerca del borde.
 */
export interface SortableProps<T> {
  items: readonly T[];
  getId: (item: T) => string;
  /** El nombre de la fila para el lector y los avisos («Corte clásico»). */
  getLabel: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  /** El orden nuevo. Si devuelve una promesa que falla, vuelve al orden anterior con aviso. */
  onReorder: (next: T[]) => void | Promise<void>;
  editing: boolean;
  /** Alto fijo de cada fila. */
  itemHeight?: number;
}

const DEFAULT_ITEM_HEIGHT = 64;
const SPRING = { damping: 22, stiffness: 260, mass: 0.6 };
const LIFT_SCALE = 1.02;

type Positions = Record<string, number>;

function toPositions(ids: readonly string[]): Positions {
  return Object.fromEntries(ids.map((id, index) => [id, index]));
}

function clamp(value: number, min: number, max: number): number {
  "worklet";
  return Math.min(Math.max(value, min), max);
}

export function Sortable<T>({ items, getId, getLabel, renderItem, onReorder, editing, itemHeight = DEFAULT_ITEM_HEIGHT }: SortableProps<T>) {
  const ids = items.map(getId);
  const positions = useSharedValue<Positions>(toPositions(ids));
  const idsKey = ids.join("|");
  React.useEffect(() => {
    positions.value = toPositions(idsKey ? idsKey.split("|") : []);
  }, [idsKey, positions]);

  const byId = new Map(items.map((item) => [getId(item), item]));
  const commit = (next: Positions) => {
    const ordered = [...ids].sort((a, b) => (next[a] ?? 0) - (next[b] ?? 0));
    if (ordered.join("|") === idsKey) return;
    const previous = toPositions(ids);
    const result = onReorder(ordered.map((id) => byId.get(id) as T));
    if (result instanceof Promise) {
      result.catch(() => {
        positions.value = previous;
        toast.error("No se guardó el orden. Volvió al de antes.");
      });
    }
  };
  const announce = (id: string, index: number) => {
    const item = byId.get(id);
    if (item) AccessibilityInfo.announceForAccessibility(`${getLabel(item)}, posición ${index + 1} de ${ids.length}`);
  };
  const move = (id: string, delta: -1 | 1) => {
    const from = positions.value[id] ?? 0;
    const to = from + delta;
    if (to < 0 || to >= ids.length) return;
    const other = Object.keys(positions.value).find((key) => positions.value[key] === to);
    const next = { ...positions.value, [id]: to, ...(other ? { [other]: from } : {}) };
    positions.value = next;
    haptic("selection");
    announce(id, to);
    commit(next);
  };

  return (
    <View style={{ height: ids.length * itemHeight }} accessibilityHint={editing ? "Arrastra el asa o usa las acciones Subir y Bajar" : undefined}>
      {items.map((item) => {
        const id = getId(item);
        return (
          <SortableRow
            key={id}
            id={id}
            index={ids.indexOf(id)}
            label={getLabel(item)}
            count={ids.length}
            positions={positions}
            itemHeight={itemHeight}
            editing={editing}
            onMove={(delta) => move(id, delta)}
            onDrop={(next, index) => {
              announce(id, index);
              commit(next);
            }}
          >
            {renderItem(item)}
          </SortableRow>
        );
      })}
    </View>
  );
}

interface SortableRowProps {
  id: string;
  /** La posición en `items` (la última guardada), para el lector. */
  index: number;
  label: string;
  count: number;
  positions: SharedValue<Positions>;
  itemHeight: number;
  editing: boolean;
  onMove: (delta: -1 | 1) => void;
  onDrop: (next: Positions, index: number) => void;
  children: React.ReactNode;
}

function SortableRow({ id, index, label, count, positions, itemHeight, editing, onMove, onDrop, children }: SortableRowProps) {
  const active = useSharedValue(false);
  const dragTop = useSharedValue(0);
  const startTop = useSharedValue(0);

  const pan = usePanGesture({
    enabled: editing,
    onActivate: () => {
      active.value = true;
      startTop.value = (positions.value[id] ?? 0) * itemHeight;
      dragTop.value = startTop.value;
      scheduleOnRN(haptic, "press");
    },
    onUpdate: (event) => {
      dragTop.value = clamp(startTop.value + event.translationY, 0, (count - 1) * itemHeight);
      const from = positions.value[id] ?? 0;
      const to = clamp(Math.round(dragTop.value / itemHeight), 0, count - 1);
      if (to === from) return;
      const next: Positions = { ...positions.value, [id]: to };
      for (const key of Object.keys(positions.value)) {
        if (key !== id && positions.value[key] === to) next[key] = from;
      }
      positions.value = next;
      scheduleOnRN(haptic, "selection");
    },
    onDeactivate: () => {
      active.value = false;
      scheduleOnRN(onDrop, positions.value, positions.value[id] ?? 0);
    },
  });

  const style = useAnimatedStyle(() => {
    const top = (positions.value[id] ?? 0) * itemHeight;
    return {
      top: active.value ? dragTop.value : withSpring(top, SPRING),
      zIndex: active.value ? 10 : 0,
      transform: [{ scale: withSpring(active.value ? LIFT_SCALE : 1, SPRING) }],
      shadowOpacity: withSpring(active.value ? 0.18 : 0, SPRING),
    };
  });

  return (
    <Animated.View
      style={[{ position: "absolute", left: 0, right: 0, height: itemHeight, shadowColor: "#000", shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }, style]}
      accessible={editing}
      accessibilityLabel={editing ? `${label}, posición ${index + 1} de ${count}` : undefined}
      accessibilityActions={editing ? [{ name: "up", label: "Subir" }, { name: "down", label: "Bajar" }] : undefined}
      onAccessibilityAction={(event) => onMove(event.nativeEvent.actionName === "up" ? -1 : 1)}
    >
      <View className="h-full flex-row items-center bg-card">
        <View className="flex-1">{children}</View>
        {editing ? (
          <GestureDetector gesture={pan}>
            <View className="h-full w-14 items-center justify-center" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Grip />
            </View>
          </GestureDetector>
        ) : null}
      </View>
    </Animated.View>
  );
}

/** El asa: tres rayas (no hay icono de arrastre en el registro). */
function Grip() {
  return (
    <View className="gap-1">
      {[0, 1, 2].map((line) => (
        <View key={line} className={cn("h-0.5 w-5 rounded-full bg-text-muted")} />
      ))}
    </View>
  );
}
