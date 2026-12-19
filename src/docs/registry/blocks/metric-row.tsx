import { MetricRow } from "@/components/blocks";
import { defineEntry, definePlayground } from "../types";
import { metricRowVisual, NUMBERS, NumbersScene } from "./visuals/metricRowVisuals";

export const metricRowEntry = defineEntry({
  id: "metric-row",
  name: "MetricRow",
  group: "blocks",
  description: "La fila de cifras de una pantalla. Decide las columnas según cuántas hay, se salta las que no tocan y sirve igual cargando que con datos.",
  importPath: 'import { MetricRow } from "@/components/blocks"',
  sourcePath: "src/components/blocks/MetricRow.tsx",
  status: "beta",
  tags: ["bloque", "cifras", "kpi", "tablero"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      count: { type: "number", label: "Cuántas", default: 3, min: 1, max: 5, step: 1 },
      loading: { type: "boolean", label: "Cargando", default: false },
      stacked: { type: "boolean", label: "Apiladas", default: false },
    },
    render: ({ count, loading, stacked }) => <MetricRow label="Cómo va la clientela" items={NUMBERS.slice(0, count)} loading={loading} stacked={stacked} />,
    code: ({ count, loading, stacked }) => `<MetricRow
  label="Cómo va la clientela"${loading ? "\n  loading" : ""}${stacked ? "\n  stacked" : ""}
  items={[
${NUMBERS.slice(0, count).map((item) => `    { label: "${item.label}", value: "${item.value}", caption: "${item.caption}", icon: "${item.icon}" },`).join("\n")}
  ]}
/>`,
  }),
  examples: [
    {
      id: "open",
      title: "Cifras que se abren",
      description: "Toca una: su detalle sale en un cajón.",
      layout: "stretch",
      code: `<MetricRow
  label="Cómo va la clientela"
  items={cifras.map((cifra) => ({ ...cifra, onOpen: () => abrir(cifra), openLabel: \`Ver: \${cifra.label}\` }))}
/>`,
      render: () => <NumbersScene />,
    },
    {
      id: "query",
      title: "Con una consulta",
      description: "Los títulos y los iconos no esperan a los datos.",
      layout: "stretch",
      code: `<MetricRow
  label="Resultados"
  loading={query.isPending}
  items={[
    { label: "Volvieron", icon: "refresh", value: data?.volvieron },
    { label: "Nuevos", icon: "users", value: data?.nuevos },
    puedeVerDinero && { label: "Cobrado", icon: "chart", value: data && formatMoney(data.cobrado) },
  ]}
/>`,
      render: () => <MetricRow loading label="Resultados" items={[{ label: "Volvieron", icon: "refresh" }, { label: "Nuevos", icon: "users" }, { label: "Cobrado", icon: "chart" }]} />,
    },
  ],
  props: [
    { name: "label", type: "string", description: "Qué cuentan juntas estas cifras, para el lector de pantalla." },
    { name: "items", type: "(MetricRowItem | false | null | undefined)[]", description: "En orden. Cada una acepta todo lo de MetricCard (`label`, `value`, `caption`, `icon`, `tone`, `delta`, `chart`, `onOpen`…). Las vacías se saltan." },
    { name: "loading", type: "boolean", default: "false", description: "Mismas tarjetas y mismos títulos, con la cifra en silueta." },
    { name: "stacked", type: "boolean", default: "false", description: "En pantalla grande, una debajo de otra: para ir al lado de una gráfica." },
    { name: "className", type: "string", description: "Clases de la fila, como `lg:col-span-4` dentro de un tablero." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`)." },
  ],
  choose: {
    when: ["Dos o más cifras juntas que se leen de un vistazo, arriba de un tablero o de una lista."],
    instead: [
      { need: "Una sola cifra, dentro de otra cosa", use: "metric-card" },
      { need: "Comparar muchas categorías", use: "bar-list" },
      { need: "Las cifras que explican otra, en un cajón", use: "detail-drawer" },
    ],
    pitfalls: ["Las columnas dependen del ancho de la ventana, no del hueco: dentro de media página usa `stacked`.", "Si todas las entradas están vacías no pinta nada, ni el hueco."],
  },
  guidelines: {
    do: ["Deja la primera para la cifra que decide el día.", "Si una lleva tendencia, que la lleven todas."],
    dont: ["No repitas en la fila el dato que ya cuenta la gráfica de abajo."],
  },
  visual: metricRowVisual,
  related: ["metric-card", "dashboard-section", "detail-drawer", "module-shell"],
});
