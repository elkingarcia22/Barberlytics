import { MetricRow, MetricSummary } from "@/components/blocks";
import { MetricStrip } from "@/components/blocks/MetricSummary";
import { defineEntry, definePlayground } from "../types";
import { NUMBERS } from "./visuals/metricRowVisuals";
import { metricSummaryVisual, StripOverList } from "./visuals/metricSummaryVisuals";

export const metricSummaryEntry = defineEntry({
  id: "metric-summary",
  name: "MetricSummary",
  group: "blocks",
  description: "Las cifras que acompañan a una lista. En computador son la fila de tarjetas; en el teléfono, una línea que se toca y abre las tarjetas en una hoja, o nada si ya están en Métricas.",
  importPath: 'import { MetricSummary } from "@/components/blocks"',
  sourcePath: "src/components/blocks/MetricSummary.tsx",
  status: "beta",
  tags: ["bloque", "cifras", "kpi", "móvil", "lista", "resumen"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      phone: { type: "boolean", label: "En el teléfono", default: true },
      count: { type: "number", label: "Cuántas", default: 3, min: 1, max: 4, step: 1 },
      loading: { type: "boolean", label: "Cargando", default: false },
    },
    render: ({ phone, count, loading }) =>
      phone ? (
        <div className="mx-auto w-full max-w-[343px]">
          <MetricStrip label="La clientela" items={NUMBERS.slice(0, count)} loading={loading} />
        </div>
      ) : (
        <MetricRow label="La clientela" items={NUMBERS.slice(0, count)} loading={loading} />
      ),
    code: ({ count, loading }) => `<MetricSummary
  label="La clientela"${loading ? "\n  loading" : ""}
  items={[
${NUMBERS.slice(0, count).map((item) => `    { label: "${item.label}", value: "${item.value}", caption: "${item.caption}", icon: "${item.icon}" },`).join("\n")}
  ]}
/>`,
  }),
  examples: [
    {
      id: "list",
      title: "Encima de una lista",
      description: "Toca la línea: las tarjetas salen en una hoja y la lista no se mueve.",
      layout: "stretch",
      code: `<MetricSummary label="La clientela" items={cifras} className="mb-section" />
<DataListBlock … />`,
      render: () => <StripOverList />,
    },
    {
      id: "auto",
      title: "Se adapta sola",
      description: "Tarjetas en computador y línea por debajo de 1024 px: la pantalla no pregunta nada.",
      layout: "stretch",
      code: `<MetricSummary label="La clientela" loading={query.isPending} items={cifras} />`,
      render: () => <MetricSummary label="La clientela" items={NUMBERS.slice(0, 3)} />,
    },
  ],
  props: [
    { name: "label", type: "string", description: "Qué cuentan juntas estas cifras. Es también el título de la hoja." },
    { name: "title", type: "string", description: "El título de la hoja, si debe ser otro que `label`." },
    { name: "items", type: "(MetricRowItem | false | null | undefined)[]", description: "Las mismas de MetricRow, en orden. Las vacías se saltan. En la línea salen `value` y `label`; el resto, en la hoja." },
    { name: "phone", type: '"strip" | "none"', default: '"strip"', description: "En pantalla chica: las tres primeras en una línea, o nada. `none` cuando el módulo ya las enseña en Métricas." },
    { name: "loading", type: "boolean", default: "false", description: "Los nombres se quedan y la cifra va en silueta." },
    { name: "className", type: "string", description: "Clases de la fila o de la línea." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`)." },
  ],
  choose: {
    when: ["Hay una lista debajo y es a lo que se viene.", "Las cifras dan contexto, pero nadie decide solo con ellas."],
    instead: [
      { need: "Un tablero: las cifras son la pantalla", use: "metric-row" },
      { need: "Cifras que filtran la lista al tocarlas", use: "filter-tiles" },
      { need: "Un tablero largo con varios temas", use: "dashboard-parts" },
    ],
    pitfalls: ["En la línea no cabe el cambio ni la ayuda: si el dato se entiende mal sin ellos, usa `metric-row`.", "En la línea salen las tres primeras: ordénalas por importancia. Las demás están en la hoja."],
  },
  guidelines: {
    do: ["Nombres de dos o tres palabras: en 320 px se parten en dos líneas.", "Pon antes lo que hay que atender, y la lista justo debajo.", "Usa `phone=\"none\"` si el módulo tiene su pantalla de Métricas: en el teléfono la lista es lo primero."],
    dont: ["No la uses para esconder la cifra que decide el día."],
  },
  visual: metricSummaryVisual,
  related: ["metric-row", "data-list-block", "dashboard-parts", "drawer-shell"],
});
