import * as React from "react";
import { ChartLegend, SegmentDonut, WaffleChart, goldCss } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { chartLegendVisual } from "./visuals/legendVisuals";

const CLIENTELA = [
  { id: "ok", label: "Al día", value: 142, color: goldCss(1) },
  { id: "due", label: "Le toca", value: 48, color: goldCss(0) },
  { id: "late", label: "Tarde", value: 31, color: goldCss(2) },
  { id: "lost", label: "Perdido", value: 22, color: "var(--color-negative)" },
];

const COMENTARIOS = [
  { id: "positive", label: "Positivos", value: 72, color: goldCss(0) },
  { id: "mixed", label: "De los dos", value: 12, color: goldCss(1) },
  { id: "negative", label: "Negativos", value: 16, color: "var(--color-negative)" },
];

/** Debajo del anillo: pasar por una parte la destaca y tocarla abre su detalle. */
function UnderDonut({ align = "center" }: { align?: "start" | "center" | "end" }) {
  const [focus, setFocus] = React.useState<string | null>(null);
  const current = CLIENTELA.find((item) => item.id === focus);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <SegmentDonut segments={CLIENTELA} size={170} thickness={20} focusId={focus} onFocusChange={setFocus}>
        <span className="text-2xl font-semibold tabular-nums text-text-primary">{current?.value ?? 243}</span>
        <span className="text-xs text-text-muted">{current?.label ?? "clientes"}</span>
      </SegmentDonut>
      <ChartLegend align={align} className="w-full" items={CLIENTELA} focusId={focus} onFocusChange={setFocus} onSelect={() => undefined} />
    </div>
  );
}

/** Al lado de la cuadrícula: tocar una parte filtra y tocarla otra vez quita el filtro. */
function Filtering() {
  const [focus, setFocus] = React.useState<string | null>(null);
  const [active, setActive] = React.useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <WaffleChart segments={COMENTARIOS} size={180} focusId={focus ?? active} onFocusChange={setFocus} />
      <ChartLegend
        layout="stacked"
        className="w-40"
        aria-label="Filtrar por cómo suenan"
        items={COMENTARIOS.map((item) => ({ ...item, value: `${item.value} %`, hint: `· ${item.value * 2}` }))}
        focusId={focus}
        onFocusChange={setFocus}
        selectedId={active}
        onSelect={(id) => setActive(active === id ? null : id)}
      />
    </div>
  );
}

export const chartLegendEntry = defineEntry({
  id: "chart-legend",
  name: "ChartLegend",
  group: "charts",
  description:
    "La leyenda que también es el control de la gráfica: color, nombre y cifra de cada parte. Pasar por una la destaca; tocarla abre su detalle o filtra la pantalla. Es lo que se lee y se recorre con el teclado, porque la gráfica va `aria-hidden`.",
  importPath: 'import { ChartLegend } from "@/components/charts"',
  sourcePath: "src/components/charts/ChartLegend.tsx",
  status: "beta",
  tags: ["leyenda", "filtro", "gráfica", "reparto"],
  playground: definePlayground({
    controls: { align: { type: "select", label: "Alineación", default: "center", options: ["start", "center", "end"] } },
    render: ({ align }) => <UnderDonut align={align as "start" | "center" | "end"} />,
    code: ({ align }) => `<ChartLegend align="${align}" items={partes} focusId={focus} onFocusChange={setFocus} onSelect={abrirDetalle} />`,
  }),
  examples: [
    {
      id: "detail",
      title: "Abre el detalle",
      description: "En una línea, debajo de la gráfica. La porción y su nombre se destacan juntos.",
      code: `<SegmentDonut segments={partes} focusId={focus} onFocusChange={setFocus} />
<ChartLegend align="center" items={partes} focusId={focus} onFocusChange={setFocus} onSelect={abrirDetalle} />`,
      render: () => <UnderDonut />,
    },
    {
      id: "filter",
      title: "Filtra la pantalla",
      description: "Con selectedId cada parte se enciende y se apaga. En columna, la cifra va debajo del nombre.",
      code: `<ChartLegend
  layout="stacked"
  items={partes}
  selectedId={active}
  onSelect={(id) => setActive(active === id ? null : id)}
/>`,
      render: () => <Filtering />,
    },
    {
      id: "static",
      title: "Solo se lee",
      description: "Sin onSelect no hay botones. Con disabled, una parte vacía tampoco se toca.",
      code: `<ChartLegend items={[{ id: "good", label: "Gusta", color: "var(--color-brand)" }, { id: "bad", label: "Molesta", color: "var(--color-negative)" }]} />`,
      render: () => (
        <ChartLegend
          items={[
            { id: "good", label: "Gusta", color: "var(--color-brand)" },
            { id: "bad", label: "Molesta", color: "var(--color-negative)" },
          ]}
        />
      ),
    },
  ],
  props: [
    { name: "items", type: "{ id, label, color, value?, hint?, disabled? }[]", description: "Las partes, en el orden de la gráfica y con su mismo color. value y hint ya van escritos." },
    { name: "layout", type: '"inline" | "stacked"', default: '"inline"', description: "En una línea debajo de la gráfica, o en columna a su lado." },
    { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Hacia dónde se junta cuando va en una línea." },
    { name: "focusId / onFocusChange", type: "string | null / (id | null) => void", description: "La parte destacada, compartida con la gráfica. Responde al ratón y al teclado." },
    { name: "onSelect", type: "(id) => void", description: "Al tocar una parte. Sin esto solo se lee." },
    { name: "selectedId", type: "string | null", description: "La parte por la que se filtra. Pasarlo convierte cada parte en un botón de encendido." },
    { name: "aria-label", type: "string", description: "Qué partes son, para el lector de pantalla." },
    { name: "testId", type: "string", description: "Cada parte lleva {testId}-{id}." },
  ],
  choose: {
    when: ["Una gráfica de reparto (anillo, cuadrícula, línea por serie) necesita que se lean sus partes y que se puedan tocar."],
    instead: [
      { need: "El reparto va en una sola barra, con su leyenda puesta", use: "distribution-bar" },
      { need: "El anillo ya trae su leyenda", use: "composition-donut" },
      { need: "Se filtra por un criterio sin gráfica", use: "filter-panel" },
    ],
    pitfalls: ["Sin `onSelect` deja de ser botones: las partes ya no se destacan con el teclado.", "`selectedId={null}` no es lo mismo que no pasarlo: con `null` cada parte se enciende y se apaga."],
  },
  guidelines: {
    do: ["Usa el mismo color en la leyenda y en la gráfica.", "Marca con disabled las partes en cero: se leen, pero no abren un detalle vacío."],
    dont: ["No mezcles los dos usos en un tablero: o abre el detalle o filtra.", "No la pongas en BarList, DistributionBar ni CompositionDonut: ya traen la suya."],
  },
  visual: chartLegendVisual,
  related: ["segment-donut", "waffle-chart", "distribution-bar", "detail-drawer"],
});
