/**
 * Las cuentas de las gráficas, sin pintar nada: las usan la web y la app (`src/mobile-shared.json`), para que un mismo
 * reparto tenga las mismas celdas, el mismo dorado y el mismo criterio de «esto no se movió» en las dos.
 */

/**
 * Los pasos de la escala dorada. No basta con aclarar contra el fondo (los pasos se confundían en oscuro): se alterna
 * claro y oscuro alrededor de la marca para que dos tramos vecinos siempre se distingan. Cada paso: con qué se mezcla
 * la marca y cuánto de la marca queda.
 */
export const GOLD_MIX: readonly { with: "white" | "black" | "surface" | null; amount: number }[] = [
  { with: null, amount: 100 },
  { with: "white", amount: 52 },
  { with: "black", amount: 58 },
  { with: "surface", amount: 32 },
  // Del quinto en adelante, para repartos de muchas partes: sin ellos, la quinta repetía el color de la primera.
  { with: "white", amount: 76 },
  { with: "black", amount: 34 },
  { with: "black", amount: 80 },
]

/** Cuánto de la marca lleva cada nivel de un mapa de calor (0–100), de menos a más. */
export const HEAT_STEPS: readonly number[] = [14, 34, 56, 78, 100]

/** Mezcla dos HEX: `amount` (0–100) de `color` sobre `base`. Sin HEX en ambos, el color con opacidad. */
export function mixHex(color: string, base: string, amount: number): string {
  const parse = (hex: string) => /^#([0-9a-f]{6})$/i.exec(hex.trim())?.[1]
  const a = parse(color)
  const b = parse(base)
  if (!a) return color
  const channels = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  if (!b) {
    const [r, g, bl] = channels(a)
    return `rgba(${r}, ${g}, ${bl}, ${amount / 100})`
  }
  const [ca, cb] = [channels(a), channels(b)]
  const mixed = ca.map((value, i) => Math.round((value * amount + cb[i] * (100 - amount)) / 100))
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`
}

/** La escala dorada resuelta a HEX (ni el canvas ni React Native entienden `color-mix`): los mismos pasos que `goldCss`. */
export function goldRamp(brand: string, surface: string): string[] {
  return GOLD_MIX.map((step) => {
    if (!step.with) return brand
    const base = step.with === "white" ? "#ffffff" : step.with === "black" ? "#000000" : surface
    return mixHex(brand, base, step.amount)
  })
}

/**
 * Cuántas celdas le tocan a cada valor para que sumen justo `cells`: la parte entera de cada uno y las que sobran, a los
 * que más les faltaba (así los redondeos no dejan 99 ni 101).
 */
export function waffleCells(values: readonly number[], cells: number): number[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total <= 0) return values.map(() => 0)
  const exact = values.map((value) => (value / total) * cells)
  const whole = exact.map(Math.floor)
  const missing = cells - whole.reduce((sum, value) => sum + value, 0)
  const winners = new Set(
    exact
      .map((value, index) => ({ index, rest: value - whole[index] }))
      .sort((a, b) => b.rest - a.rest || a.index - b.index)
      .slice(0, missing)
      .map((item) => item.index)
  )
  return whole.map((value, index) => value + (winners.has(index) ? 1 : 0))
}

/** Media móvil centrada: cada punto es el promedio de su vecindario (en los bordes, el que haya). */
export function rollingAverage(values: readonly number[], window: number): number[] {
  if (window <= 1) return [...values]
  const half = Math.floor(window / 2)
  return values.map((_, index) => {
    const slice = values.slice(Math.max(0, index - half), index + half + 1)
    return slice.reduce((sum, value) => sum + value, 0) / slice.length
  })
}

/** Hacia dónde apunta la flecha de la píldora. */
export type DeltaDirection = "up" | "down" | "flat"

/** `caution` (amarillo) y `warning` (naranja): una bajada que no llega a ser grave, para graduar antes del rojo. */
export type DeltaTone = "positive" | "caution" | "warning" | "negative" | "neutral"

/**
 * Por debajo de este umbral la variación se considera plana. Sin él, un +0,2 pp de ruido se pintaba con flecha arriba y
 * se leía como una mejora. Todas las variaciones del producto comparten el mismo criterio de «esto no se movió».
 */
export const DELTA_FLAT_THRESHOLD = 0.5

/** Arriba, abajo o plano, con el umbral del sistema. */
export function deltaDirection(value: number): DeltaDirection {
  if (value > DELTA_FLAT_THRESHOLD) return "up"
  if (value < -DELTA_FLAT_THRESHOLD) return "down"
  return "flat"
}

/** El tono que le toca a una variación cuando subir es bueno. */
export function deltaToneFor(direction: DeltaDirection): DeltaTone {
  if (direction === "up") return "positive"
  if (direction === "down") return "negative"
  return "neutral"
}
