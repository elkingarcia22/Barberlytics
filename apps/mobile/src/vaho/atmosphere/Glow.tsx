import { View, type DimensionValue } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { svgA11y } from "~/vaho/icons/svgA11y";

import { useGradientId } from "./Backdrop";

export interface GlowStop {
  offset: number;
  color: string;
  opacity: number;
}

/**
 * Una elipse de luz (o de sombra) con centro en `x`, `y`. El degradado se mide sobre su caja, así que
 * se estira con ella: `RadialGradient` con dos radios no existe en la vista previa web.
 */
export function Glow({ x, y, width, height, stops }: { x: DimensionValue; y: DimensionValue; width: DimensionValue; height: DimensionValue; stops: readonly GlowStop[] }) {
  const id = useGradientId("glow");
  return (
    <View style={{ position: "absolute", left: x, top: y, width, height, transform: [{ translateX: "-50%" }, { translateY: "-50%" }] }}>
      <Svg width="100%" height="100%" {...svgA11y()}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            {stops.map((stop) => (
              <Stop key={stop.offset} offset={stop.offset} stopColor={stop.color} stopOpacity={stop.opacity} />
            ))}
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
