import { HeatmapChart, type HeatmapDatum } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { PRESET_HEADER_PROPS, PRESET_STATE_PROPS } from "./preset-props";
import { DIAS, PRESET_STATES, presetStateAttrs, presetStateProps } from "./_shared";
import { ThemedChart } from "./themed";
import { heatmapChartVisual } from "./visuals/presetVisuals";

const FRANJAS = ["8–10", "10–12", "12–2", "2–4", "4–6"];
const CITAS_POR_FRANJA: readonly number[][] = [
  // Lun Mar Mié Jue Vie Sáb   (una fila por franja; el domingo no se abre)
  [3, 2, 4, 5, 7, 11],
  [5, 4, 6, 7, 9, 14],
  [3, 4, 3, 4, 6, 12],
  [4, 3, 5, 6, 10, 13],
  [6, 5, 8, 9, 15, 10],
];

const BARBEROS = ["Andrés", "Mateo", "Julián", "Daniela"];
const OCUPACION: readonly number[][] = [
  // Lun Mar Mié Jue Vie Sáb   (una fila por barbero)
  [58, 52, 66, 74, 91, 98],
  [49, 55, 61, 70, 84, 95],
  [38, 41, 52, 57, 73, 88],
  [22, 30, 35, 44, 60, 79],
];

/** Convierte una matriz `[fila][columna]` al formato `{ x, y, value }` del preset. */
function toHeatmap(xLabels: readonly string[], yLabels: readonly string[], matrix: readonly number[][]): HeatmapDatum[] {
  return yLabels.flatMap((y, row) => xLabels.map((x, column) => ({ x, y, value: matrix[row]?.[column] ?? 0 })));
}

const DIAS_ABIERTOS = DIAS.slice(0, 6);
const CITAS_DATA = toHeatmap(DIAS_ABIERTOS, FRANJAS, CITAS_POR_FRANJA);
const OCUPACION_DATA = toHeatmap(DIAS_ABIERTOS, BARBEROS, OCUPACION);
const ERROR_MESSAGE = "No se pudieron sumar las citas por franja.";

const CITAS_SNIPPET = `const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const franjas = ["8–10", "10–12", "12–2", "2–4", "4–6"];
// El domingo no se abre: sus casillas quedan vacías.
const citas = franjas.flatMap((franja, fila) =>
  dias.slice(0, 6).map((dia, columna) => ({ x: dia, y: franja, value: citasPorFranja[fila][columna] }))
);`;

export const heatmapChartEntry = defineEntry({
  id: "heatmap-chart",
  name: "HeatmapChart",
  group: "charts",
  description:
    "Preset de mapa de calor sobre ChartCard para cruzar dos dimensiones. Por ejemplo, día por franja horaria o barbero por día. La escala de cinco niveles va de --color-positive a --color-negative. Se resuelve de los tokens al construir la option, así que en esta doc se remonta al cambiar de tema.",
  importPath: 'import { HeatmapChart } from "@/components/charts"',
  sourcePath: "src/components/charts/HeatmapChart.tsx",
  status: "stable",
  tags: ["echarts", "visual-map"],
  playground: definePlayground({
    controls: {
      height: { type: "number", label: "height (px)", default: 320, min: 240, max: 480, step: 20 },
      fixedScale: { type: "boolean", label: "Escala fija 0–100", default: false },
      state: { type: "select", label: "Estado", options: PRESET_STATES, default: "datos" },
    },
    layout: "stretch",
    render: ({ height, fixedScale, state }) => (
      <ThemedChart>
        <HeatmapChart
          title="Citas por día y franja"
          description="Promedio de las últimas 4 semanas"
          xLabels={[...DIAS]}
          yLabels={FRANJAS}
          data={CITAS_DATA}
          seriesName="Citas"
          height={height}
          min={fixedScale ? 0 : undefined}
          max={fixedScale ? 100 : undefined}
          {...presetStateProps(state, ERROR_MESSAGE)}
        />
      </ThemedChart>
    ),
    code: ({ height, fixedScale, state }) => `${CITAS_SNIPPET}

<HeatmapChart
  title="Citas por día y franja"
  description="Promedio de las últimas 4 semanas"
  xLabels={dias}
  yLabels={franjas}
  data={citas}
  seriesName="Citas"
  height={${height}}${fixedScale ? "\n  min={0}\n  max={100}" : ""}${presetStateAttrs(state, ERROR_MESSAGE)}
/>`,
  }),
  examples: [
    {
      id: "activity",
      title: "Citas por día y franja",
      description: "Siete columnas por cinco filas. Sin `min` ni `max` la escala se ajusta al rango de los datos.",
      layout: "stretch",
      frameClassName: "min-h-[360px]",
      code: `${CITAS_SNIPPET}

<HeatmapChart
  title="Citas por día y franja"
  description="Promedio de las últimas 4 semanas"
  xLabels={dias}
  yLabels={franjas}
  data={citas}
  seriesName="Citas"
  height={320}
/>`,
      render: () => (
        <ThemedChart>
          <HeatmapChart
            title="Citas por día y franja"
            description="Promedio de las últimas 4 semanas"
            xLabels={[...DIAS]}
            yLabels={FRANJAS}
            data={CITAS_DATA}
            seriesName="Citas"
            height={320}
          />
        </ThemedChart>
      ),
    },
    {
      id: "fixed-scale",
      title: "Escala fija por barbero",
      description: "Con `min={0}` y `max={100}` dos mapas de distintos periodos se comparan con la misma leyenda de color.",
      layout: "stretch",
      frameClassName: "min-h-[360px]",
      code: `const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const barberos = ["Andrés", "Mateo", "Julián", "Daniela"];

<HeatmapChart
  title="Ocupación por barbero"
  description="Semana del 14 de diciembre, de 0 a 100 %"
  xLabels={dias}
  yLabels={barberos}
  data={ocupacionPorBarbero}
  seriesName="Ocupación"
  min={0}
  max={100}
  height={320}
/>`,
      render: () => (
        <ThemedChart>
          <HeatmapChart
            title="Ocupación por barbero"
            description="Semana del 14 de diciembre, de 0 a 100 %"
            xLabels={[...DIAS]}
            yLabels={BARBEROS}
            data={OCUPACION_DATA}
            seriesName="Ocupación"
            min={0}
            max={100}
            height={320}
          />
        </ThemedChart>
      ),
    },
    {
      id: "with-summary",
      title: "Con resumen y footer",
      description: "Un mapa de calor es difícil de verbalizar: el summary debe nombrar los extremos, no todas las celdas.",
      layout: "stretch",
      frameClassName: "min-h-[360px]",
      code: `<HeatmapChart
  title="Citas por día y franja"
  xLabels={dias}
  yLabels={franjas}
  data={citas}
  seriesName="Citas"
  height={300}
  summary="El viernes de 4 a 6 es lo más lleno; el martes de 8 a 10, lo más vacío."
  footer="Más intenso, más citas. Promedio de las últimas 4 semanas."
/>`,
      render: () => (
        <ThemedChart>
          <HeatmapChart
            title="Citas por día y franja"
            xLabels={[...DIAS]}
            yLabels={FRANJAS}
            data={CITAS_DATA}
            seriesName="Citas"
            height={300}
            summary="El viernes de 4 a 6 es lo más lleno; el martes de 8 a 10, lo más vacío."
            footer="Más intenso, más citas. Promedio de las últimas 4 semanas."
          />
        </ThemedChart>
      ),
    },
  ],
  props: [
    { name: "xLabels", type: "string[]", description: "Categorías del eje X, en orden. Cada `data[].x` debe existir aquí." },
    { name: "yLabels", type: "string[]", description: "Categorías del eje Y, en orden. Cada `data[].y` debe existir aquí." },
    { name: "data", type: "HeatmapDatum[]", description: "Arreglo de `{ x, y, value }`. Las celdas sin dato quedan vacías." },
    { name: "min", type: "number", description: "Límite inferior de la escala de color. Si falta, se toma el mínimo de los datos." },
    { name: "max", type: "number", description: "Límite superior de la escala de color. Si falta, se toma el máximo de los datos." },
    ...PRESET_HEADER_PROPS,
    ...PRESET_STATE_PROPS,
  ],
  choose: {
    when: ["Se cruzan dos cosas, como día y hora, para ver dónde se concentra."],
    instead: [
      { need: "Las filas se despliegan o llevan total", use: "heatmap-matrix" },
      { need: "Es la ocupación de un mes", use: "month-occupancy-grid" },
    ],
  },
  guidelines: {
    do: [
      "Fija `min` y `max` cuando el mapa se compara con otro o se actualiza en el tiempo.",
      "Dale al menos 280 px de alto: el grid reserva 100 px a cada lado para etiquetas y leyenda.",
      "Explica en el footer qué significa cada extremo del color; verde–rojo no siempre es «bueno–malo».",
    ],
    dont: [
      "No superes unas 12 × 12 celdas; por debajo de 24 px por celda las etiquetas se pisan.",
      "No lo uses con una sola dimensión: para eso está BarChart.",
    ],
  },
  related: ["bar-chart", "chart-card", "echart", "card"],
  visual: heatmapChartVisual,
});
