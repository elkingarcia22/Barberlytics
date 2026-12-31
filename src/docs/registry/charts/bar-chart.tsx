import { Download } from "@/icons/glyphs/Download";
import { BarChart } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { PRESET_HEADER_PROPS, PRESET_STATE_PROPS } from "./preset-props";
import { DIAS, PRESET_STATES, SERVICIOS, dataSnippet, presetStateAttrs, presetStateProps, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { barChartVisual } from "./visuals/presetVisuals";

const CITAS_POR_DIA = toSeries(DIAS.slice(0, 6), [18, 22, 24, 27, 34, 41]);
const CITAS_POR_SERVICIO = toSeries(SERVICIOS, [64, 48, 37, 29, 12]);
const ERROR_MESSAGE = "No se pudo cargar el informe de citas.";

const CITAS_SNIPPET = dataSnippet("citasPorDia", CITAS_POR_DIA);

export const barChartEntry = defineEntry({
  id: "bar-chart",
  name: "BarChart",
  group: "charts",
  description:
    "Preset de barras sobre ChartCard para comparar magnitudes entre categorías: días, barberos, servicios. Acepta orientación vertical u horizontal y hereda encabezado, estados y accesibilidad de la tarjeta; en esta docs se remonta al cambiar de tema para reflejar la paleta activa.",
  importPath: 'import { BarChart } from "@/components/charts"',
  sourcePath: "src/components/charts/BarChart.tsx",
  status: "stable",
  tags: ["echarts"],
  playground: definePlayground({
    controls: {
      horizontal: { type: "boolean", default: false },
      seriesName: { type: "text", default: "Citas" },
      height: { type: "number", label: "height (px)", default: 260, min: 160, max: 420, step: 20 },
      state: { type: "select", label: "Estado", options: PRESET_STATES, default: "datos" },
    },
    layout: "stretch",
    render: ({ horizontal, seriesName, height, state }) => (
      <ThemedChart>
        <BarChart
          title="Citas de la semana"
          description="Del 14 al 19 de diciembre"
          data={CITAS_POR_DIA}
          seriesName={seriesName}
          height={height}
          horizontal={horizontal}
          {...presetStateProps(state, ERROR_MESSAGE)}
        />
      </ThemedChart>
    ),
    code: ({ horizontal, seriesName, height, state }) => `${CITAS_SNIPPET}

<BarChart
  title="Citas de la semana"
  description="Del 14 al 19 de diciembre"
  data={citasPorDia}
  seriesName="${seriesName}"
  height={${height}}${horizontal ? "\n  horizontal" : ""}${presetStateAttrs(state, ERROR_MESSAGE)}
/>`,
  }),
  examples: [
    {
      id: "vertical",
      title: "Barras verticales",
      description: "La orientación por defecto. Las categorías van en el eje X y el tema pinta la serie con --color-brand.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${CITAS_SNIPPET}

<BarChart
  title="Citas de la semana"
  description="Del 14 al 19 de diciembre"
  data={citasPorDia}
  seriesName="Citas"
  height={260}
/>`,
      render: () => (
        <ThemedChart>
          <BarChart title="Citas de la semana" description="Del 14 al 19 de diciembre" data={CITAS_POR_DIA} seriesName="Citas" height={260} />
        </ThemedChart>
      ),
    },
    {
      id: "horizontal",
      title: "Ranking horizontal",
      description: "Con `horizontal` los ejes se intercambian. Ordena los datos antes de pasarlos: el preset no los reordena.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${dataSnippet("citasPorServicio", CITAS_POR_SERVICIO)}

<BarChart
  title="Servicios de diciembre"
  description="De más a menos pedido"
  data={citasPorServicio}
  seriesName="Citas"
  height={260}
  horizontal
/>`,
      render: () => (
        <ThemedChart>
          <BarChart title="Servicios de diciembre" description="De más a menos pedido" data={CITAS_POR_SERVICIO} seriesName="Citas" height={260} horizontal />
        </ThemedChart>
      ),
    },
    {
      id: "with-actions",
      title: "Con acciones, footer y resumen",
      description: "Los slots del ChartCard viajan tal cual. El summary es sr-only y da los valores a lectores de pantalla.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<BarChart
  title="Citas de la semana"
  data={citasPorDia}
  seriesName="Citas"
  height={240}
  actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar"><Download /></Button>}
  footer="Fuente: citas cobradas hasta el 19 de diciembre"
  summary={
    <ul>
      {citasPorDia.map((item) => (
        <li key={item.label}>{item.label}: {item.value} citas</li>
      ))}
    </ul>
  }
/>`,
      render: () => (
        <ThemedChart>
          <BarChart
            title="Citas de la semana"
            data={CITAS_POR_DIA}
            seriesName="Citas"
            height={240}
            actions={
              <Button variant="ghost" size="icon-sm" aria-label="Descargar">
                <Download />
              </Button>
            }
            footer="Fuente: citas cobradas hasta el 19 de diciembre"
            summary={
              <ul>
                {CITAS_POR_DIA.map((item) => (
                  <li key={item.label}>
                    {item.label}: {item.value} citas
                  </li>
                ))}
              </ul>
            }
          />
        </ThemedChart>
      ),
    },
    {
      id: "states",
      title: "Cargando y vacío",
      description: "El encabezado se mantiene en ambos estados para no perder el contexto de qué se está esperando.",
      layout: "stretch",
      code: `<BarChart title="Citas por día" data={citasPorDia} height={160} loading />
<BarChart title="Citas por día" data={[]} height={160} empty />`,
      render: () => (
        <div className="grid gap-4 md:grid-cols-2">
          <BarChart title="Citas por día" data={CITAS_POR_DIA} height={160} loading />
          <BarChart title="Citas por día" data={[]} height={160} empty />
        </div>
      ),
    },
  ],
  props: [
    { name: "data", type: "BarChartData[]", description: "Arreglo de `{ label, value }`. Con un arreglo vacío el gráfico no se pinta; combínalo con `empty`." },
    { name: "horizontal", type: "boolean", default: "false", description: "Intercambia los ejes: categorías en Y y valores en X. Útil para etiquetas largas o rankings." },
    { name: "stacked", type: "boolean", default: "false", description: "Marca la serie con `stack: \"total\"`. Solo tiene efecto visible al combinar varias series vía onChartReady." },
    ...PRESET_HEADER_PROPS,
    ...PRESET_STATE_PROPS,
  ],
  choose: {
    when: ["Se comparan cantidades entre días, barberos o servicios."],
    instead: [
      { need: "Es un ranking con nombres largos", use: "bar-list" },
      { need: "Es una tendencia en el tiempo", use: "line-chart" },
      { need: "Son partes de un total", use: "composition-donut" },
    ],
  },
  guidelines: {
    do: [
      "Usa barras para comparar categorías discretas; para evolución en el tiempo prefiere LineChart.",
      "Pasa `horizontal` cuando las etiquetas superan dos palabras o hay más de seis categorías.",
      "Ordena los datos por valor cuando el objetivo es un ranking.",
    ],
    dont: [
      "No mezcles unidades distintas en una misma serie; el eje de valores es único.",
      "No dependas del color para distinguir categorías: la etiqueta del eje es el identificador.",
    ],
  },
  related: ["line-chart", "donut-chart", "chart-card", "echart", "card"],
  visual: barChartVisual,
});
