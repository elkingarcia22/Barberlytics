/**
 * ChartTheme
 *
 * Typed structure of the ECharts theme object produced by getChartTheme.
 * Exported so consumers can type references to the theme if needed.
 */
export interface ChartTheme {
  /**
   * El ciclo de series: el dorado (la marca) en cuatro intensidades y el gris. Un gráfico sin significado por color
   * se lee en un solo matiz; el rojo no entra por posición, se pide (`tones.negative`) para lo que está mal.
   */
  color: string[]
  /** Los tonos con nombre, para quien pinta algo con significado (el rojo de lo que está mal, el gris de lo apagado). */
  tones: { brand: string; positive: string; warning: string; negative: string; neutral: string }
  textStyle: { fontFamily: string; color: string }
  title: { textStyle: { fontWeight: string; color: string } }
  grid: {
    containLabel: boolean
    borderWidth: number
    left: number
    right: number
    top: number
    bottom: number
  }
  categoryAxis: {
    axisLine: { show: boolean; lineStyle: { color: string } }
    axisTick: { show: boolean }
    axisLabel: { color: string; fontSize: number }
    splitLine: { show: boolean }
  }
  valueAxis: {
    axisLine: { show: boolean }
    axisTick: { show: boolean }
    axisLabel: { color: string; fontSize: number }
    splitLine: { show: boolean; lineStyle: { color: string; type: number[]; opacity: number } }
  }
  legend: {
    textStyle: { color: string; fontSize: number }
    icon: string
    itemWidth: number
    itemHeight: number
    itemGap: number
  }
  tooltip: {
    backgroundColor: string
    borderColor: string
    borderWidth: number
    padding: number[]
    textStyle: { color: string; fontSize: number }
    axisPointer: {
      lineStyle: { color: string; width: number }
      shadowStyle: { color: string }
    }
  }
  /** Trazo por defecto de cada tipo de serie: fino, redondeado y sin puntos. */
  line: { smooth: boolean; symbol: string; symbolSize: number; lineStyle: { width: number; cap: string } }
  bar: { barMaxWidth: number; itemStyle: { borderRadius: number } }
  pie: { padAngle: number; itemStyle: { borderRadius: number; borderWidth: number } }
  gauge: { axisLine: { roundCap: boolean } }
  /** Un aro del color de la tarjeta: los puntos que se tocan se siguen contando. */
  scatter: { itemStyle: { borderColor: string; borderWidth: number } }
  /** La red: hilos del color de los bordes y sin franjas de fondo. */
  radar: { axisName: { color: string; fontSize: number }; axisLine: { lineStyle: { color: string } }; splitLine: { lineStyle: { color: string } }; splitArea: { show: boolean } }
}

/**
 * getChartTheme
 *
 * Resolves Thema Design System tokens at runtime via getComputedStyle and maps
 * them to an ECharts visual configuration object.
 *
 * IMPORTANT: CSS custom properties (var(--token)) cannot be used directly with
 * the Canvas API or ECharts. This function always returns concrete resolved
 * color values ready for canvas rendering.
 *
 * Token resolution strategy:
 *  - Direct Thema tokens (tokens.css): return raw HEX values, stable across
 *    light/dark because brand colors are intentionally theme-invariant.
 *    Used for series colors to maintain semantic visual consistency.
 *  - shadcn HSL-channel tokens (globals.css): values are space-separated HSL
 *    channels (e.g. "215 19% 23%") and must be wrapped in hsl() with commas
 *    for compatibility with zrender (ECharts canvas renderer).
 *    These tokens switch values under the .dark class on <html>.
 */
export function getChartTheme(): ChartTheme {
  const css = getComputedStyle(document.documentElement)
  const get = (name: string): string => css.getPropertyValue(name).trim()

  /**
   * Wraps space-separated HSL channels (e.g. "215 19% 23%") into a
   * comma-separated hsl() string for zrender/Canvas compatibility.
   * CSS Level 4 space syntax is not universally supported by canvas engines.
   */
  const hsl = (channels: string): string =>
    `hsl(${channels.replace(/\s+/g, ', ')})`

  // --- Series colors: direct Thema brand tokens (tokens.css → HEX values) ---
  // These are intentionally theme-invariant. Brand, positive, warning, negative,
  // and neutral gray provide a semantically grounded 5-color palette.
  // If a chart requires more than 5 series, override option.color directly.
  const brand    = get('--color-brand')          // #0c5bef  primary blue
  const positive = get('--color-positive')       // #059669  green
  const warning  = get('--color-warning')        // #ffa920  amber
  const negative = get('--color-negative')       // #cf0e34  red
  const neutral  = get('--color-text-secondary') // #5c646f  neutral gray

  // --- UI colors: shadcn HSL-channel tokens (globals.css) ---
  // These adapt between light and dark mode via the .dark class on <html>.
  const colorText   = hsl(get('--foreground'))
  const colorMuted  = hsl(get('--muted-foreground'))
  const colorBorder = hsl(get('--border'))
  const colorBg     = hsl(get('--background'))

  const surface = get('--color-surface')
  return {
    color: [...goldRamp(brand, surface), neutral],
    tones: { brand, positive, warning, negative, neutral },
    textStyle: {
      fontFamily: get('--font-body') || 'system-ui, sans-serif',
      color: colorText,
    },
    title: {
      textStyle: {
        fontWeight: 'bold',
        color: colorText,
      },
    },
    grid: {
      containLabel: true,
      borderWidth: 0,
      left: 10,
      right: 10,
      top: 40,
      bottom: 10,
    },
    categoryAxis: {
      // Sin línea de eje: las etiquetas bastan y el gráfico respira
      axisLine: {
        show: false,
        lineStyle: { color: colorBorder },
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: colorMuted,
        fontSize: 11,
      },
      splitLine: {
        show: false,
      },
    },
    valueAxis: {
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: colorMuted,
        fontSize: 11,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: colorBorder,
          type: [2, 4],
          opacity: 0.6,
        },
      },
    },
    legend: {
      textStyle: {
        color: colorMuted,
        fontSize: 11,
      },
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 16,
    },
    tooltip: {
      backgroundColor: colorBg,
      borderColor: colorBorder,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: {
        color: colorText,
        fontSize: 12,
      },
      axisPointer: {
        lineStyle: {
          color: colorMuted,
          width: 1,
        },
        shadowStyle: {
          color: 'rgba(0, 0, 0, 0.03)',
        },
      },
    },
    // Estilo de las series: trazos finos y redondeados, barras en píldora,
    // anillos delgados de tramos pegados (sin huecos: se veían cortados). Vale para todo gráfico de
    // la plataforma que no lo cambie a propósito.
    line: { smooth: true, symbol: 'none', symbolSize: 5, lineStyle: { width: 2, cap: 'round' } },
    bar: { barMaxWidth: 12, itemStyle: { borderRadius: 999 } },
    pie: { padAngle: 0, itemStyle: { borderRadius: 0, borderWidth: 0 } },
    gauge: { axisLine: { roundCap: true } },
    scatter: { itemStyle: { borderColor: surface, borderWidth: 1.5 } },
    radar: { axisName: { color: colorMuted, fontSize: 11 }, axisLine: { lineStyle: { color: colorBorder } }, splitLine: { lineStyle: { color: colorBorder } }, splitArea: { show: false } },
  }
}

/**
 * Los pasos de la escala dorada. No basta con aclarar contra el fondo (los pasos se confundían en oscuro): se alterna
 * claro y oscuro alrededor de la marca para que dos tramos vecinos siempre se distingan. Cada paso: con qué se mezcla
 * la marca y cuánto de la marca queda.
 */
const GOLD_MIX: readonly { with: "white" | "black" | "surface" | null; amount: number }[] = [
  { with: null, amount: 100 },
  { with: "white", amount: 52 },
  { with: "black", amount: 58 },
  { with: "surface", amount: 32 },
]

/** El paso `index` de la escala dorada como color CSS, para lo que se pinta en el DOM (barras, puntos de leyenda). */
export function goldCss(index: number): string {
  const step = GOLD_MIX[((index % GOLD_MIX.length) + GOLD_MIX.length) % GOLD_MIX.length]
  if (!step.with) return "var(--color-brand)"
  const base = step.with === "surface" ? "var(--color-surface)" : step.with
  return `color-mix(in srgb, var(--color-brand) ${step.amount}%, ${base})`
}

/** Mezcla dos HEX: `amount` (0–100) de `color` sobre `base`. Sin HEX en ambos, el color con opacidad. */
function mixHex(color: string, base: string, amount: number): string {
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

/** La escala dorada resuelta a HEX para el canvas (ECharts no entiende `color-mix`): los mismos pasos que `goldCss`. */
export function goldRamp(brand: string, surface: string): string[] {
  return GOLD_MIX.map((step) => {
    if (!step.with) return brand
    const base = step.with === "white" ? "#ffffff" : step.with === "black" ? "#000000" : surface
    return mixHex(brand, base, step.amount)
  })
}

/**
 * Una escala de intensidad de la marca, de casi el fondo al dorado pleno: para mapas de calor y todo lo que va de
 * «poco» a «mucho» en un solo matiz. `steps` son cuánto de la marca lleva cada nivel (0–100), de menos a más.
 */
export function brandScale(steps: readonly number[] = [14, 34, 56, 78, 100]): string[] {
  const css = getComputedStyle(document.documentElement)
  const brand = css.getPropertyValue("--color-brand").trim()
  const surface = css.getPropertyValue("--color-surface").trim()
  return steps.map((step) => mixHex(brand, surface, step))
}
