import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { KpiCard } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { dataSnippet, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { kpiCardVisual } from "./visuals/metricVisuals";

const TRENDS = ["positive", "negative", "neutral"] as const;

const SEMANAS = ["Semana 1", "Semana 2", "Semana 3", "Semana 4", "Semana 5", "Semana 6"];
const CORTES = ["Corte 1", "Corte 2", "Corte 3", "Corte 4", "Corte 5"];
const VENTAS_SEMANA = toSeries(SEMANAS, [4_100_000, 4_350_000, 4_200_000, 4_700_000, 4_880_000, 5_470_000]);
const CITAS_SEMANA = toSeries(SEMANAS, [140, 148, 144, 151, 153, 165]);
const NO_VINO_SEMANA = toSeries(SEMANAS, [5, 4, 6, 5, 6, 9]);
const VUELVEN_CORTE = toSeries(CORTES, [58, 60, 59, 61, 63]);

const CITAS_SNIPPET = dataSnippet("citasPorSemana", CITAS_SEMANA);

export const kpiCardEntry = defineEntry({
  id: "kpi-card",
  name: "KpiCard",
  group: "charts",
  description:
    "Tarjeta de indicador para dashboards: título, valor grande siempre en texto, delta coloreado por tendencia y un sparkline opcional como contexto visual. El valor nunca depende del canvas, así que la tarjeta es legible aunque el gráfico no cargue; el sparkline se remonta al cambiar de tema en esta docs.",
  importPath: 'import { KpiCard } from "@/components/charts"',
  sourcePath: "src/components/charts/KpiCard.tsx",
  status: "stable",
  tags: ["echarts", "card"],
  playground: definePlayground({
    controls: {
      title: { type: "text", default: "Citas" },
      value: { type: "text", default: "165" },
      delta: { type: "text", default: "+8 %" },
      trend: { type: "select", options: TRENDS, default: "positive" },
      description: { type: "text", default: "frente a la semana pasada" },
      withSparkline: { type: "boolean", label: "Con sparkline", default: true },
    },
    layout: "center",
    render: ({ title, value, delta, trend, description, withSparkline }) => (
      <ThemedChart>
        <KpiCard
          className="w-full max-w-xs"
          title={title}
          value={value}
          delta={delta || undefined}
          trend={trend as (typeof TRENDS)[number]}
          description={description || undefined}
          sparklineData={withSparkline ? CITAS_SEMANA : undefined}
        />
      </ThemedChart>
    ),
    code: ({ title, value, delta, trend, description, withSparkline }) =>
      `${withSparkline ? `${CITAS_SNIPPET}\n\n` : ""}<KpiCard
  title="${title}"
  value="${value}"${delta ? `\n  delta="${delta}"` : ""}
  trend="${trend}"${description ? `\n  description="${description}"` : ""}${withSparkline ? "\n  sparklineData={citasPorSemana}" : ""}
/>`,
  }),
  examples: [
    {
      id: "dashboard-row",
      title: "Fila de indicadores",
      description: "Tres o cuatro KpiCard en una cuadrícula abren casi todo dashboard. La tendencia colorea solo el delta.",
      layout: "stretch",
      frameClassName: "min-h-[220px]",
      code: `<div className="grid gap-4 md:grid-cols-3">
  <KpiCard title="Ventas" value="$5.470.000" delta="+12 %" trend="positive" description="frente a la semana pasada" sparklineData={ventasPorSemana} />
  <KpiCard title="Citas" value={165} delta="+8 %" trend="positive" sparklineData={citasPorSemana} />
  <KpiCard title="No vino" value={9} delta="+3" trend="negative" sparklineData={noVinoPorSemana} />
</div>`,
      render: () => (
        <ThemedChart>
          <div className="grid gap-4 md:grid-cols-3">
            <KpiCard title="Ventas" value="$5.470.000" delta="+12 %" trend="positive" description="frente a la semana pasada" sparklineData={VENTAS_SEMANA} />
            <KpiCard title="Citas" value={165} delta="+8 %" trend="positive" sparklineData={CITAS_SEMANA} />
            <KpiCard title="No vino" value={9} delta="+3" trend="negative" sparklineData={NO_VINO_SEMANA} />
          </div>
        </ThemedChart>
      ),
    },
    {
      id: "plain",
      title: "Sin sparkline",
      description: "Cuando no hay serie histórica la tarjeta sigue funcionando: valor, delta y descripción bastan.",
      layout: "stretch",
      frameClassName: "min-h-[160px]",
      code: `<div className="grid gap-4 md:grid-cols-2">
  <KpiCard title="Metas activas" value={14} description="En 5 barberos" />
  <KpiCard title="Cumplimiento" value="72 %" delta="Sin cambio" trend="neutral" description="frente a noviembre" />
</div>`,
      render: () => (
        <div className="grid gap-4 md:grid-cols-2">
          <KpiCard title="Metas activas" value={14} description="En 5 barberos" />
          <KpiCard title="Cumplimiento" value="72 %" delta="Sin cambio" trend="neutral" description="frente a noviembre" />
        </div>
      ),
    },
    {
      id: "with-actions",
      title: "Con acciones y footer",
      description: "Las acciones van a la derecha del título; el footer, separado por una línea, sirve para la fecha de corte o un enlace al detalle.",
      layout: "center",
      frameClassName: "min-h-[260px]",
      code: `<KpiCard
  className="max-w-xs"
  title="Clientes que vuelven"
  value="63 %"
  delta="+2 puntos"
  trend="positive"
  description="Este mes"
  sparklineData={vuelvenPorCorte}
  actions={<Button variant="ghost" size="icon-xs" aria-label="Más opciones"><EllipsisVertical /></Button>}
  footer="Corte al 9 de diciembre"
/>`,
      render: () => (
        <ThemedChart>
          <KpiCard
            className="w-full max-w-xs"
            title="Clientes que vuelven"
            value="63 %"
            delta="+2 puntos"
            trend="positive"
            description="Este mes"
            sparklineData={VUELVEN_CORTE}
            actions={
              <Button variant="ghost" size="icon-xs" aria-label="Más opciones">
                <EllipsisVertical />
              </Button>
            }
            footer="Corte al 9 de diciembre"
          />
        </ThemedChart>
      ),
    },
  ],
  props: [
    { name: "title", type: "string", description: "Título en texto secundario. Obligatorio; es también el ariaLabel por defecto del valor." },
    { name: "value", type: "string | number", description: "El valor principal, ya formateado (separadores, unidad, símbolo). Siempre visible como texto." },
    { name: "delta", type: "string", description: "Variación frente al periodo anterior, p. ej. «+8,5 %». Se colorea según `trend`." },
    { name: "trend", type: '"positive" | "negative" | "neutral"', default: '"neutral"', description: "Color del delta (status-positive, status-negative o muted) y opacidad del sparkline." },
    { name: "description", type: "string", description: "Aclaración corta bajo el valor: contra qué se compara o qué periodo cubre." },
    { name: "sparklineData", type: "SparklineDatum[]", description: "Serie para el sparkline de 40 px con tooltip. Si falta o está vacía no se renderiza." },
    { name: "actions", type: "React.ReactNode", description: "Acciones a la derecha del título (menú, enlace)." },
    { name: "footer", type: "React.ReactNode", description: "Contenido bajo una línea divisoria: fecha de corte, enlace al detalle." },
    { name: "ariaLabel", type: "string", default: "title", description: "Etiqueta accesible del valor principal." },
    { name: "className", type: "string", description: "Clases para la Card." },
  ],
  choose: {
    when: ["Un indicador suelto lleva su valor, su cambio y, si ayuda, una línea pequeña."],
    instead: [
      { need: "Es una fila de indicadores del tablero", use: "metric-card" },
      { need: "Son cifras sin tarjeta", use: "metric-row" },
    ],
  },
  guidelines: {
    do: [
      "Formatea el valor antes de pasarlo: «$5.470.000», «165», «63 %». La tarjeta no formatea.",
      "Elige `trend` por lo que significa el cambio, no por su signo: más clientes que no vinieron es negativo.",
      "Mantén la misma altura en una fila pasando o no `sparklineData` a todas las tarjetas.",
    ],
    dont: [
      "No pongas el dato clave solo en el sparkline; el valor en texto es la información, la línea es contexto.",
      "No uses más de cuatro o cinco KpiCard seguidas; a partir de ahí el ojo deja de priorizar.",
    ],
  },
  related: ["sparkline-chart", "chart-card", "card"],
  visual: kpiCardVisual,
});
