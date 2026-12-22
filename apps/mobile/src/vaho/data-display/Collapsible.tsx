import * as React from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition, useReducedMotion } from "react-native-reanimated";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Collapsible y Accordion: la fila entera es el blanco táctil, el chevrón gira y el contenido
 * entra con un fundido corto (Reanimated en el hilo de la UI; quieto con «Reducir movimiento»).
 */
export interface CollapsibleProps {
  title: string;
  /** Lo que se ve a la derecha del título cerrado («3 servicios»). */
  summary?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

const ENTER_MS = 180;

export function Collapsible({ title, summary, open: openProp, defaultOpen = false, onOpenChange, children, className }: CollapsibleProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const reduced = useReducedMotion();
  const toggle = () => {
    haptic("selection");
    const next = !open;
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  return (
    <Animated.View layout={reduced ? undefined : LinearTransition.duration(ENTER_MS)}>
      <View className={className}>
        <VahoPressable
          role="button"
          aria-expanded={open}
          accessibilityState={{ expanded: open }}
          accessibilityLabel={summary ? `${title}, ${summary}` : title}
          onPress={toggle}
          className="min-h-12 flex-row items-center gap-3 py-3"
          pressedClassName="active:opacity-70"
        >
          <Text weight="semibold" className="flex-1">
            {title}
          </Text>
          {summary && !open ? <Text variant="muted">{summary}</Text> : null}
          <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
            <ThemaIcon name="chevronDown" size="sm" tone="muted" />
          </View>
        </VahoPressable>
        {open ? (
          <Animated.View entering={reduced ? undefined : FadeIn.duration(ENTER_MS)} exiting={reduced ? undefined : FadeOut.duration(120)}>
            {/* Animated.View no recibe clases de NativeWind: el aire de abajo va en una View por dentro. */}
            <View className="pb-3">{children}</View>
          </Animated.View>
        ) : null}
      </View>
    </Animated.View>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  summary?: string;
  content: React.ReactNode;
}

/** `single`: abrir uno cierra el otro (lo normal en el teléfono, que tiene poco alto). */
export function Accordion({ items, type = "single", defaultOpen = [], className }: { items: AccordionItem[]; type?: "single" | "multiple"; defaultOpen?: string[]; className?: string }) {
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpen);
  const setOpen = (id: string, open: boolean) =>
    setOpenIds((prev) => (open ? (type === "single" ? [id] : [...prev, id]) : prev.filter((x) => x !== id)));
  return (
    <View className={cn("rounded-2xl border border-border/60 bg-card px-card", className)}>
      {items.map((item, index) => (
        <View key={item.id} className={cn(index > 0 && "border-t border-border/60")}>
          <Collapsible title={item.title} summary={item.summary} open={openIds.includes(item.id)} onOpenChange={(open) => setOpen(item.id, open)}>
            {item.content}
          </Collapsible>
        </View>
      ))}
    </View>
  );
}
