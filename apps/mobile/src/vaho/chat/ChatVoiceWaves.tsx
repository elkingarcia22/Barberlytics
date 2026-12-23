import * as React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedProps, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { WAVE_BODY_ALPHA, WAVE_EASE, WAVE_LAYERS, WAVE_MOTION, WAVE_PHASE_RATE, WAVE_PULSE, waveY, type VoiceWavesState, type WaveLayer, type WaveStop } from "@/components/chat/waveMath";
import { Glow } from "~/vaho/atmosphere/Glow";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

/**
 * ChatVoiceWaves: las ondas del modo voz, las mismas de la web. Escuchando se mueven con vida y se levantan
 * cuando llega voz; pensando van rápidas y bajas; en pausa quedan casi planas. Se calculan en el hilo de la
 * interfaz. Con «Reducir movimiento», un solo cuadro quieto.
 */
export interface ChatVoiceWavesProps {
  state: VoiceWavesState;
  /** Cambia con cada trozo de voz: las ondas se levantan y vuelven a bajar solas. */
  pulse?: unknown;
}

const HEIGHT = 160;
/** El lienzo es fijo y se estira a lo ancho: el trazo conserva su grosor con `vectorEffect`. */
const WIDTH = 320;
const POINTS = 56;
const MAX_STEP = 0.05;

const AnimatedPath = Animated.createAnimatedComponent(Path);

function curveOf(layer: WaveLayer, index: number, phase: number, amplitude: number): string {
  "worklet";
  let path = "";
  for (let point = 0; point <= POINTS; point += 1) {
    const t = point / POINTS;
    const y = waveY(layer, index, t, phase, amplitude, HEIGHT);
    path += `${point === 0 ? "M" : "L"}${(t * WIDTH).toFixed(1)} ${y.toFixed(2)}`;
  }
  return path;
}

interface WaveProps {
  layer: WaveLayer;
  index: number;
  id: string;
  phase: SharedValue<number>;
  amplitude: SharedValue<number>;
}

function Wave({ layer, index, id, phase, amplitude }: WaveProps) {
  const line = useAnimatedProps(() => ({ d: curveOf(layer, index, phase.get(), amplitude.get()) }));
  // El relleno hasta la línea media da cuerpo a la onda.
  const body = useAnimatedProps(() => ({ d: `${curveOf(layer, index, phase.get(), amplitude.get())}L${WIDTH} ${HEIGHT / 2}L0 ${HEIGHT / 2}Z` }));
  return (
    <>
      <AnimatedPath animatedProps={body} fill={`url(#${id})`} fillOpacity={layer.alpha * WAVE_BODY_ALPHA} />
      <AnimatedPath animatedProps={line} fill="none" stroke={`url(#${id})`} strokeWidth={layer.width} strokeOpacity={layer.alpha} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </>
  );
}

export function ChatVoiceWaves({ state, pulse }: ChatVoiceWavesProps) {
  const { theme } = useVahoTheme();
  const isStill = useReducedMotion();
  const id = `ondas-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const goal = WAVE_MOTION[state];
  const amplitude = useSharedValue(goal.amplitude);
  const speed = useSharedValue(goal.speed);
  const phase = useSharedValue(0);
  const boost = useSharedValue(0);

  React.useEffect(() => {
    if (pulse) boost.set(Math.min(1, boost.get() + WAVE_PULSE.boost));
  }, [pulse, boost]);

  useFrameCallback(({ timeSincePreviousFrame }) => {
    const step = Math.min(MAX_STEP, (timeSincePreviousFrame ?? 0) / 1000);
    amplitude.set(amplitude.get() + (goal.amplitude + boost.get() * WAVE_PULSE.weight - amplitude.get()) * WAVE_EASE);
    speed.set(speed.get() + (goal.speed - speed.get()) * WAVE_EASE);
    boost.set(boost.get() * WAVE_PULSE.decay);
    phase.set(phase.get() + step * speed.get() * WAVE_PHASE_RATE);
  }, !isStill);

  const { aiStop1, aiStop2, aiStop3, aiStop5 } = theme.colors;
  const colors: Record<WaveStop, string> = { 1: aiStop1, 2: aiStop2, 3: aiStop3, 5: aiStop5 };
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" testID="voice-waves" style={{ width: "100%", height: HEIGHT }}>
      {/* Un resplandor del gradiente detrás, para que las ondas floten en luz. */}
      <View style={StyleSheet.absoluteFill}>
        <Glow
          x="50%"
          y="50%"
          width="80%"
          height="90%"
          stops={[
            { offset: 0, color: aiStop2, opacity: 0.3 },
            { offset: 0.55, color: aiStop1, opacity: 0.1 },
            { offset: 1, color: aiStop1, opacity: 0 },
          ]}
        />
      </View>
      <Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" {...svgA11y()}>
        <Defs>
          {WAVE_LAYERS.map((layer, index) => (
            // En puntos del lienzo: una onda plana no tiene alto y, medida por su caja, el degradado no se pintaría.
            <LinearGradient key={index} id={`${id}-${index}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={WIDTH} y2={0}>
              <Stop offset={0} stopColor={colors[layer.stops[0]]} />
              <Stop offset={0.5} stopColor={colors[layer.stops[1]]} />
              <Stop offset={1} stopColor={colors[layer.stops[2]]} />
            </LinearGradient>
          ))}
        </Defs>
        {WAVE_LAYERS.map((layer, index) => (
          <Wave key={index} layer={layer} index={index} id={`${id}-${index}`} phase={phase} amplitude={amplitude} />
        ))}
      </Svg>
    </View>
  );
}
