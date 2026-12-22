import * as React from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { haptic } from "~/vaho/haptics/haptics";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { Backdrop } from "./Backdrop";
import { createStrands, FALL_MS, STRAND_BOX, strandAt, type Strand } from "./hairFall";

/**
 * HairBurst: pelo que cae una vez para celebrar, como el confeti (ola J). Va encima de la pantalla de
 * «Reserva hecha», con la vibración de éxito. El logro lo dice el texto: esto es fondo. Para repetirla,
 * cambia su `key`. Con «Reducir movimiento» solo vibra.
 */
export interface HairBurstProps {
  /** Pelos; 40 como tope. */
  count?: number;
  /** Al terminar la caída, unos 4,5 s (o enseguida, con «Reducir movimiento»). */
  onDone?: () => void;
}

const MAX_STRANDS = 40;

function FallingStrand({ strand, clock }: { strand: Strand; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const { x, y, angle, opacity } = strandAt(strand, clock.get());
    return { opacity, transform: [{ translateX: x - STRAND_BOX / 2 }, { translateY: y }, { rotate: `${angle}rad` }] };
  });
  return (
    <Animated.View style={[{ position: "absolute", top: 0, left: 0, width: STRAND_BOX, height: STRAND_BOX }, style]}>
      <Svg width={STRAND_BOX} height={STRAND_BOX} {...svgA11y()}>
        <Path d={strand.d} fill={strand.color} />
      </Svg>
    </Animated.View>
  );
}

export function HairBurst({ count = 32, onDone }: HairBurstProps) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const [strands, setStrands] = React.useState<readonly Strand[]>([]);
  const [done, setDone] = React.useState(false);
  const clock = useSharedValue(0);
  const onDoneRef = React.useRef(onDone);
  React.useEffect(() => {
    onDoneRef.current = onDone;
  });

  React.useEffect(() => haptic("success"), []);
  React.useEffect(() => {
    if (reduced) {
      onDoneRef.current?.();
      return;
    }
    if (strands.length === 0) return;
    clock.set(withTiming(FALL_MS, { duration: FALL_MS, easing: Easing.linear }));
    const timer = setTimeout(() => {
      setDone(true);
      onDoneRef.current?.();
    }, FALL_MS);
    return () => {
      clearTimeout(timer);
      cancelAnimation(clock);
    };
  }, [reduced, strands, clock]);

  if (reduced || done) return null;
  return (
    <Backdrop testID="hair-burst">
      <View
        style={{ flex: 1 }}
        onLayout={({ nativeEvent: { layout } }) => {
          if (strands.length === 0) setStrands(createStrands(Math.min(count, MAX_STRANDS), layout, theme.mode));
        }}
      >
        {strands.map((strand, index) => (
          <FallingStrand key={index} strand={strand} clock={clock} />
        ))}
      </View>
    </Backdrop>
  );
}
