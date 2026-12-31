import { AreaChart, LineChart } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { PRESET_HEADER_PROPS, PRESET_STATE_PROPS } from "./preset-props";
import { DIAS, MESES, PRESET_STATES, dataSnippet, presetStateAttrs, presetStateProps, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { areaChartVisual } from "./visuals/presetVisuals";

const CITAS_DEL_ANIO = toSeries(MESES, [280, 540, 850, 1140, 1470, 1790, 2120, 2450, 2760, 3110, 3460, 3820]);
/** En miles de pesos; el domingo la sucursal no abre. */
const INGRESOS_POR_DIA = toSeries(DIAS, [820, 940, 1010, 1180, 1560, 1890, 0]);
const ERROR_MESSAGE = "No hay conexión con los informes.";

const CITAS_SNIPPET = dataSnippet("citasDelAnio", CITAS_DEL_ANIO);

export const areaChartEntry = defineEntry({
  id: "area-chart",
  name: "AreaChart",
  group: "charts",
  description:
    "Preset de área sobre ChartCard para tendencias donde importa el volumen acumulado: citas atendidas en el año, ingresos de la semana. Es un LineChart con relleno al 15 % de opacidad, sin degradados; se remonta al cambiar de tema en esta docs.",
  importPath: 'import { AreaChart } from "@/components/charts"',
  sourcePath: "src/components/charts/AreaChart.tsx",
  status: "stable",
  tags: ["echarts"],
  playground: definePlayground({
    controls: {
      smooth: { type: "boolean", default: true },
      seriesName: { type: "text", default: "Citas" },
      height: { type: "number", label: "height (px)", default: 260, min: 160, max: 420, step: 20 },
      state: { type: "select", label: "Estado", options: PRESET_STATES, default: "datos" },
    },
    layout: "stretch",
    render: ({ smooth, seriesName, height, state }) => (
      <ThemedChart>
        <AreaChart
          title="Citas acumuladas"
          description="Suma de enero a diciembre"
          data={CITAS_DEL_ANIO}
          seriesName={seriesName}
          height={height}
          smooth={smooth}
          {...presetStateProps(state, ERROR_MESSAGE)}
        />
      </ThemedChart>
    ),
    code: ({ smooth, seriesName, height, state }) => `${CITAS_SNIPPET}

<AreaChart
  title="Citas acumuladas"
  description="Suma de enero a diciembre"
  data={citasDelAnio}
  seriesName="${seriesName}"
  height={${height}}${smooth ? "" : "\n  smooth={false}"}${presetStateAttrs(state, ERROR_MESSAGE)}
/>`,
  }),
  examples: [
    {
      id: "cumulative",
      title: "Acumulado anual",
      description: "El caso típico: una serie que solo crece. El área refuerza la idea de volumen alcanzado.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${CITAS_SNIPPET}

<AreaChart
  title="Citas acumuladas"
  description="Suma de enero a diciembre"
  data={citasDelAnio}
  seriesName="Citas"
  height={260}
/>`,
      render: () => (
        <ThemedChart>
          <AreaChart title="Citas acumuladas" description="Suma de enero a diciembre" data={CITAS_DEL_ANIO} seriesName="Citas" height={260} />
        </ThemedChart>
      ),
    },
    {
      id: "weekly",
      title: "Volumen semanal sin suavizar",
      description: "Siete mediciones discretas con `smooth={false}`: el área sigue mostrando el volumen, pero los picos quedan donde ocurrieron.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${dataSnippet("ingresosPorDia", INGRESOS_POR_DIA)}

<AreaChart
  title="Ingresos de la semana"
  description="Del 14 al 20 de diciembre"
  data={ingresosPorDia}
  seriesName="Ingresos"
  height={240}
  smooth={false}
/>`,
      render: () => (
        <ThemedChart>
          <AreaChart title="Ingresos de la semana" description="Del 14 al 20 de diciembre" data={INGRESOS_POR_DIA} seriesName="Ingresos" height={240} smooth={false} />
        </ThemedChart>
      ),
    },
    {
      id: "vs-line",
      title: "Área frente a línea",
      description: "Mismos datos en ambos presets. Elige área cuando quieras subrayar cuánto se acumuló; línea cuando importa la forma del cambio.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<div className="grid gap-4 md:grid-cols-2">
  <AreaChart title="Como área" data={citasDelAnio} seriesName="Citas" height={200} />
  <LineChart title="Como línea" data={citasDelAnio} seriesName="Citas" height={200} />
</div>`,
      render: () => (
        <ThemedChart>
          <div className="grid gap-4 md:grid-cols-2">
            <AreaChart title="Como área" data={CITAS_DEL_ANIO} seriesName="Citas" height={200} />
            <LineChart title="Como línea" data={CITAS_DEL_ANIO} seriesName="Citas" height={200} />
          </div>
        </ThemedChart>
      ),
    },
  ],
  props: [
    { name: "data", type: "AreaChartData[]", description: "Arreglo de `{ label, value }` en orden cronológico." },
    { name: "smooth", type: "boolean", default: "true", description: "Suaviza la curva. El relleno bajo la línea se mantiene en ambos casos." },
    ...PRESET_HEADER_PROPS,
    ...PRESET_STATE_PROPS,
  ],
  choose: {
    when: ["Se muestra una tendencia en la que importa la cantidad acumulada."],
    instead: [
      { need: "Es un porcentaje o se comparan varias líneas", use: "line-chart" },
      { need: "Se comparan categorías", use: "bar-chart" },
      { need: "Va pequeña junto a un número", use: "sparkline-chart" },
    ],
  },
  guidelines: {
    do: [
      "Úsalo para series acumulativas o de volumen (totales, citas, ingresos).",
      "Empieza el eje de valores en cero: el área pierde sentido si se recorta.",
      "Mantén una sola serie; con varias, las áreas se tapan entre sí.",
    ],
    dont: [
      "No lo uses para porcentajes o tasas que no se acumulan; ahí una línea es más honesta.",
      "No cambies la opacidad del relleno por option: el 15 % es el estándar del sistema.",
    ],
  },
  related: ["line-chart", "sparkline-chart", "chart-card", "card"],
  visual: areaChartVisual,
});
