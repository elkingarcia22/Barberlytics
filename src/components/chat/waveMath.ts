/** El dibujo de las ondas de voz, sin interfaz: la web lo pinta en un canvas y la app en SVG, con las mismas cuentas. */
export type VoiceWavesState = "listening" | "thinking" | "idle";

/** Cuánto se mueven las ondas en cada estado: altura (0–1) y velocidad. */
export const WAVE_MOTION: Readonly<Record<VoiceWavesState, { amplitude: number; speed: number }>> = {
  listening: { amplitude: 0.55, speed: 1 },
  thinking: { amplitude: 0.3, speed: 2.4 },
  idle: { amplitude: 0.06, speed: 0.35 },
};

export interface WaveLayer {
  frequency: number;
  speed: number;
  scale: number;
  width: number;
  alpha: number;
  /** Las tres paradas del gradiente de IA, de izquierda a derecha. */
  stops: readonly [WaveStop, WaveStop, WaveStop];
}
export type WaveStop = 1 | 2 | 3 | 5;

/** Las capas: cada una con su frecuencia, fase, grosor y paradas del gradiente. */
export const WAVE_LAYERS: readonly WaveLayer[] = [
  { frequency: 1.6, speed: 1.1, scale: 1, width: 2.4, alpha: 0.9, stops: [1, 2, 3] },
  { frequency: 2.3, speed: -0.8, scale: 0.8, width: 1.8, alpha: 0.7, stops: [2, 3, 5] },
  { frequency: 1.1, speed: 0.6, scale: 0.65, width: 1.6, alpha: 0.6, stops: [5, 1, 2] },
  { frequency: 2.9, speed: -1.4, scale: 0.45, width: 1.2, alpha: 0.5, stops: [3, 5, 1] },
];

/** Cada trozo de voz levanta las ondas un momento: cuánto suma, cuánto pesa y cómo se apaga. */
export const WAVE_PULSE = { boost: 0.45, weight: 0.35, decay: 0.92 } as const;
/** Cuánto se acercan la altura y la velocidad a su destino en cada cuadro. */
export const WAVE_EASE = 0.06;
/** Cuánto avanza la fase por segundo a velocidad 1. */
export const WAVE_PHASE_RATE = 2.2;
/** El relleno bajo la curva, frente a la opacidad del trazo. */
export const WAVE_BODY_ALPHA = 0.18;

/** La altura de una onda en el punto `t` (0–1). La envolvente baja los bordes a cero: nacen y mueren en la línea. */
export function waveY(layer: WaveLayer, index: number, t: number, phase: number, amplitude: number, height: number): number {
  "worklet";
  const middle = height / 2;
  const envelope = Math.pow(Math.sin(Math.PI * t), 2);
  const wobble = Math.sin(phase * 0.7 + index) * 0.25 + 1;
  const peak = middle * 0.9 * amplitude * layer.scale;
  return middle + Math.sin(t * Math.PI * 2 * layer.frequency + phase * layer.speed + index * 1.3) * peak * envelope * wobble;
}
