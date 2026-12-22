import * as React from "react";
import { ScrollView, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Carousel: páginas que se pasan con el dedo, con sus puntos debajo (ola G). Tocar a un lado de los
 * puntos pasa una. Con más de diez, los puntos no se cuentan: sale «2 de 14».
 */
export interface CarouselProps {
  /** Qué hay dentro, en singular: «Foto». El lector dice «Foto 2 de 5». */
  itemLabel: string;
  index?: number;
  onIndexChange?: (index: number) => void;
  children: React.ReactNode;
}

const MAX_DOTS = 10;

export function Carousel({ itemLabel, index: indexProp, onIndexChange, children }: CarouselProps) {
  const pages = React.Children.toArray(children);
  const [inner, setInner] = React.useState(0);
  const [width, setWidth] = React.useState(0);
  const index = Math.min(indexProp ?? inner, Math.max(0, pages.length - 1));
  const reduced = useReducedMotion();
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  // En qué página está el dedo: lo que cambió la persona no se vuelve a mover desde aquí.
  const shown = React.useRef(index);
  React.useEffect(() => {
    if (!width || shown.current === index) return;
    shown.current = index;
    scroll.current?.scrollTo({ x: index * width, animated: !reduced });
  }, [index, width, reduced]);

  const change = (next: number) => {
    if (next < 0 || next >= pages.length || next === index) return;
    if (indexProp === undefined) setInner(next);
    onIndexChange?.(next);
  };
  const settleAt = (x: number) => {
    const next = Math.round(x / width);
    if (next === index) return;
    haptic("selection");
    shown.current = next;
    change(next);
  };
  const position = `${index + 1} de ${pages.length}`;
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        ref={scroll}
        testID="carousel"
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: index * width, y: 0 }}
        scrollEventThrottle={32}
        onScroll={(event) => {
          // A medio camino ya cuenta la página que se ve más, como los puntos del sistema.
          if (width && shown.current === index) settleAt(event.nativeEvent.contentOffset.x);
        }}
      >
        {width > 0
          ? pages.map((page, position) => (
              <View key={React.isValidElement(page) && page.key ? page.key : position} style={{ width }} aria-hidden={position !== index || undefined} importantForAccessibility={position === index ? "auto" : "no-hide-descendants"}>
                {page}
              </View>
            ))
          : null}
      </ScrollView>
      {pages.length > 1 ? (
        <VahoPressable
          accessibilityRole="adjustable"
          accessibilityLabel={`${itemLabel} ${position}`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) => change(index + (nativeEvent.actionName === "increment" ? 1 : -1))}
          onPress={(event) => change(index + (event.nativeEvent.locationX < width / 2 ? -1 : 1))}
          className="h-11 flex-row items-center justify-center gap-2"
        >
          {/* Los puntos no reciben el toque: la posición se mide sobre la franja entera. */}
          <View pointerEvents="none" className="flex-row items-center gap-2">
            {pages.length > MAX_DOTS ? (
              <Text size="sm" tone="muted" tabular>
                {position}
              </Text>
            ) : (
              pages.map((_, dot) => <View key={dot} className={cn("h-2 w-2 rounded-full", dot === index ? "bg-primary" : "bg-border-strong")} />)
            )}
          </View>
        </VahoPressable>
      ) : null}
    </View>
  );
}
