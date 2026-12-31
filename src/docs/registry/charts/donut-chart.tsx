import { Download } from "@/icons/glyphs/Download";
import { DonutChart } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { PRESET_HEADER_PROPS, PRESET_STATE_PROPS } from "./preset-props";
import { PRESET_STATES, dataSnippet, presetStateAttrs, presetStateProps, toSeries } from "./_shared";
import { ThemedChart } from "./themed";
import { donutChartVisual } from "./visuals/presetVisuals";

const VARIANTS = ["donut", "pie"] as const;

const FORMAS_DE_PAGO = toSeries(["Tarjeta", "Efectivo", "Transferencia", "Saldo a favor"], [46, 31, 18, 5]);
const CANALES = toSeries(["Reserva en línea", "Por teléfono", "Sin cita"], [58, 27, 15]);
const ERROR_MESSAGE = "No se pudo calcular la distribución.";

const PAGOS_SNIPPET = dataSnippet("formasDePago", FORMAS_DE_PAGO);

export const donutChartEntry = defineEntry({
  id: "donut-chart",
  name: "DonutChart",
  group: "charts",
  description:
    "Preset de dona o pastel sobre ChartCard para composiciones parte-todo: formas de pago, canal de la reserva, ventas por sucursal. Funciona mejor con dos a ocho categorías y usa la paleta semántica del tema; se remonta al cambiar de tema en esta docs.",
  importPath: 'import { DonutChart } from "@/components/charts"',
  sourcePath: "src/components/charts/DonutChart.tsx",
  status: "stable",
  tags: ["echarts"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "donut" },
      seriesName: { type: "text", default: "Pagos" },
      height: { type: "number", label: "height (px)", default: 280, min: 200, max: 420, step: 20 },
      state: { type: "select", label: "Estado", options: PRESET_STATES, default: "datos" },
    },
    layout: "stretch",
    render: ({ variant, seriesName, height, state }) => (
      <ThemedChart>
        <DonutChart
          title="Formas de pago"
          description="Cuentas de diciembre"
          data={FORMAS_DE_PAGO}
          seriesName={seriesName}
          height={height}
          variant={variant as (typeof VARIANTS)[number]}
          {...presetStateProps(state, ERROR_MESSAGE)}
        />
      </ThemedChart>
    ),
    code: ({ variant, seriesName, height, state }) => `${PAGOS_SNIPPET}

<DonutChart
  title="Formas de pago"
  description="Cuentas de diciembre"
  data={formasDePago}
  seriesName="${seriesName}"
  height={${height}}${variant !== "donut" ? `\n  variant="${variant}"` : ""}${presetStateAttrs(state, ERROR_MESSAGE)}
/>`,
  }),
  examples: [
    {
      id: "donut",
      title: "Dona",
      description: "La variante por defecto. Cuatro categorías toman los cuatro primeros colores del tema: brand, positive, warning y negative.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${PAGOS_SNIPPET}

<DonutChart
  title="Formas de pago"
  description="Cuentas de diciembre"
  data={formasDePago}
  seriesName="Pagos"
  height={280}
/>`,
      render: () => (
        <ThemedChart>
          <DonutChart title="Formas de pago" description="Cuentas de diciembre" data={FORMAS_DE_PAGO} seriesName="Pagos" height={280} />
        </ThemedChart>
      ),
    },
    {
      id: "pie",
      title: "Pastel",
      description: "Con `variant=\"pie\"` el radio interior es cero. Reserva esta forma para muy pocas categorías.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `${dataSnippet("canales", CANALES)}

<DonutChart
  title="Cómo se agendaron"
  data={canales}
  seriesName="Citas"
  height={260}
  variant="pie"
/>`,
      render: () => (
        <ThemedChart>
          <DonutChart title="Cómo se agendaron" data={CANALES} seriesName="Citas" height={260} variant="pie" />
        </ThemedChart>
      ),
    },
    {
      id: "with-actions",
      title: "Con acciones y resumen",
      description: "El summary enumera los porcentajes para que la composición sea legible sin ver el lienzo.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<DonutChart
  title="Formas de pago"
  data={formasDePago}
  seriesName="Pagos"
  height={260}
  actions={<Button variant="ghost" size="icon-sm" aria-label="Descargar"><Download /></Button>}
  summary="Tarjeta 46 %, efectivo 31 %, transferencia 18 %, saldo a favor 5 %."
  footer="Porcentaje sobre 412 cuentas cobradas"
/>`,
      render: () => (
        <ThemedChart>
          <DonutChart
            title="Formas de pago"
            data={FORMAS_DE_PAGO}
            seriesName="Pagos"
            height={260}
            actions={
              <Button variant="ghost" size="icon-sm" aria-label="Descargar">
                <Download />
              </Button>
            }
            summary="Tarjeta 46 %, efectivo 31 %, transferencia 18 %, saldo a favor 5 %."
            footer="Porcentaje sobre 412 cuentas cobradas"
          />
        </ThemedChart>
      ),
    },
  ],
  props: [
    { name: "data", type: "DonutChartData[]", description: "Arreglo de `{ label, value }`. Cada entrada es un sector; ECharts calcula el porcentaje." },
    { name: "variant", type: '"donut" | "pie"', default: '"donut"', description: "Dona con radio 40–70 % o pastel completo." },
    ...PRESET_HEADER_PROPS,
    ...PRESET_STATE_PROPS,
  ],
  choose: {
    when: ["Se analiza un reparto de dos a ocho partes, con detalle al pasar por encima."],
    instead: [
      { need: "Es un resumen de tablero", use: "composition-donut" },
      { need: "Son muchas categorías", use: "bar-list" },
      { need: "Cambia en el tiempo", use: "line-chart" },
    ],
  },
  guidelines: {
    do: [
      "Limita la composición a ocho categorías; agrupa el resto en «Otros».",
      "Ordena los sectores de mayor a menor para que la lectura sea inmediata.",
      "Incluye los porcentajes en el summary o el footer: la dona no los muestra por defecto.",
    ],
    dont: [
      "No compares dos donas entre sí para ver cambios en el tiempo; usa barras o líneas.",
      "No lo uses cuando los valores son muy parecidos: los sectores se vuelven indistinguibles.",
    ],
  },
  related: ["bar-chart", "chart-card", "echart", "card"],
  visual: donutChartVisual,
});
