import { LineChart } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { PRESET_HEADER_PROPS, PRESET_STATE_PROPS } from "./preset-props";
import { MESES, PRESET_STATES, dataSnippet, presetStateAttrs, presetStateProps, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { lineChartVisual } from "./visuals/presetVisuals";

const CLIENTES_ACTIVOS = toSeries(MESES, [410, 438, 452, 447, 481, 512, 498, 540, 579, 601, 634, 668]);
const CITAS_SEMANALES = toSeries(
  ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"],
  [142, 150, 138, 156, 168, 161, 172, 184]
);
const ERROR_MESSAGE = "El informe de clientes no respondió a tiempo.";

const CLIENTES_SNIPPET = dataSnippet("clientesActivos", CLIENTES_ACTIVOS);

export const lineChartEntry = defineEntry({
  id: "line-chart",
  name: "LineChart",
  group: "charts",
  description:
    "Preset de línea sobre ChartCard para series temporales y tendencias: clientes activos por mes, citas por semana, ocupación de la sucursal. Suaviza la curva por defecto y marca cada punto con un círculo pequeño; los ejemplos se remontan al cambiar de tema en esta docs.",
  importPath: 'import { LineChart } from "@/components/charts"',
  sourcePath: "src/components/charts/LineChart.tsx",
  status: "stable",
  tags: ["echarts"],
  playground: definePlayground({
    controls: {
      smooth: { type: "boolean", default: true },
      seriesName: { type: "text", default: "Clientes activos" },
      height: { type: "number", label: "height (px)", default: 260, min: 160, max: 420, step: 20 },
      state: { type: "select", label: "Estado", options: PRESET_STATES, default: "datos" },
    },
    layout: "stretch",
    render: ({ smooth, seriesName, height, state }) => (
      <ThemedChart>
        <LineChart
          title="Clientes activos por mes"
          description="Clientes con al menos una visita en el mes"
          data={CLIENTES_ACTIVOS}
          seriesName={seriesName}
          height={height}
          smooth={smooth}
          {...presetStateProps(state, ERROR_MESSAGE)}
        />
      </ThemedChart>
    ),
    code: ({ smooth, seriesName, height, state }) => `${CLIENTES_SNIPPET}

<LineChart
  title="Clientes activos por mes"
  description="Clientes con al menos una visita en el mes"
  data={clientesActivos}
  seriesName="${seriesName}"
  height={${height}}${smooth ? "" : "\n  smooth={false}"}${presetStateAttrs(state, ERROR_MESSAGE)}
/>`,
  }),
  examples: [
    {
      id: "trend",
      title: "Tendencia mensual",
      description: "Doce puntos, curva suavizada. El tooltip y los ejes salen del tema sin configuración.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${CLIENTES_SNIPPET}

<LineChart
  title="Clientes activos por mes"
  description="Clientes con al menos una visita en el mes"
  data={clientesActivos}
  seriesName="Clientes activos"
  height={260}
/>`,
      render: () => (
        <ThemedChart>
          <LineChart
            title="Clientes activos por mes"
            description="Clientes con al menos una visita en el mes"
            data={CLIENTES_ACTIVOS}
            seriesName="Clientes activos"
            height={260}
          />
        </ThemedChart>
      ),
    },
    {
      id: "straight",
      title: "Sin suavizado",
      description: "Con `smooth={false}` los segmentos son rectos: mejor cuando cada punto es una medición discreta y no una curva continua.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${dataSnippet("citasSemanales", CITAS_SEMANALES)}

<LineChart
  title="Citas por semana"
  description="Citas atendidas en las últimas 8 semanas"
  data={citasSemanales}
  seriesName="Citas"
  height={240}
  smooth={false}
/>`,
      render: () => (
        <ThemedChart>
          <LineChart title="Citas por semana" description="Citas atendidas en las últimas 8 semanas" data={CITAS_SEMANALES} seriesName="Citas" height={240} smooth={false} />
        </ThemedChart>
      ),
    },
    {
      id: "with-summary",
      title: "Con resumen accesible y footer",
      description: "El summary describe la tendencia en una frase; el footer indica la fuente y la fecha de corte.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<LineChart
  title="Clientes activos por mes"
  data={clientesActivos}
  seriesName="Clientes activos"
  height={240}
  summary="Los clientes activos crecieron de 410 en enero a 668 en diciembre, un 63 % más."
  footer="Fuente: citas cobradas · actualizado cada 24 horas"
/>`,
      render: () => (
        <ThemedChart>
          <LineChart
            title="Clientes activos por mes"
            data={CLIENTES_ACTIVOS}
            seriesName="Clientes activos"
            height={240}
            summary="Los clientes activos crecieron de 410 en enero a 668 en diciembre, un 63 % más."
            footer="Fuente: citas cobradas · actualizado cada 24 horas"
          />
        </ThemedChart>
      ),
    },
    {
      id: "error",
      title: "Estado de error",
      description: "Si `error` tiene valor gana sobre `loading` y `empty`.",
      layout: "stretch",
      code: `<LineChart
  title="Clientes activos por mes"
  data={clientesActivos}
  height={180}
  error="El informe de clientes no respondió a tiempo."
/>`,
      render: () => <LineChart title="Clientes activos por mes" data={CLIENTES_ACTIVOS} height={180} error={ERROR_MESSAGE} />,
    },
  ],
  props: [
    { name: "data", type: "LineChartData[]", description: "Arreglo de `{ label, value }`, normalmente con etiquetas temporales ordenadas." },
    { name: "smooth", type: "boolean", default: "true", description: "Suaviza la curva entre puntos. Desactívalo para mediciones discretas." },
    ...PRESET_HEADER_PROPS,
    ...PRESET_STATE_PROPS,
  ],
  choose: {
    when: ["Se muestra cómo cambia algo en el tiempo o se comparan varias series."],
    instead: [
      { need: "Importa el volumen acumulado", use: "area-chart" },
      { need: "Son categorías sin orden", use: "bar-chart" },
      { need: "Va pequeña junto a un número", use: "sparkline-chart" },
    ],
  },
  guidelines: {
    do: [
      "Usa líneas para mostrar cómo cambia un valor a lo largo del tiempo.",
      "Mantén las etiquetas del eje X en orden cronológico y con un formato corto (Ene, Sem 1).",
      "Describe la tendencia en el summary: es lo que un lector de pantalla necesita saber.",
    ],
    dont: [
      "No uses una línea para categorías sin orden natural; ahí va BarChart.",
      "No suavices datos de conteo exacto si la curva puede sugerir valores intermedios que no existen.",
    ],
  },
  related: ["area-chart", "bar-chart", "sparkline-chart", "chart-card", "card"],
  visual: lineChartVisual,
});
