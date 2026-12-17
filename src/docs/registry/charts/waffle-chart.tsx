import { WaffleChart, goldCss } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { waffleChartVisual } from "./visuals/compositionVisuals";

const SEGMENTS = [
  { id: "positive", label: "Positivos", value: 72, color: goldCss(0) },
  { id: "mixed", label: "De los dos", value: 12, color: goldCss(1) },
  { id: "negative", label: "Negativos", value: 25, color: "var(--color-negative)" },
];

function WaffleWithLegend({ size }: { size: number }) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <WaffleChart segments={SEGMENTS} size={size} />
      <ul className="flex flex-col gap-2 text-sm">
        {SEGMENTS.map((segment) => (
          <li key={segment.id} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: segment.color }} />
            {segment.label} · {segment.value}
          </li>
        ))}
      </ul>
    </div>
  );
}

const CODE = `<WaffleChart
  segments={[
    { id: "positive", value: 72, color: goldCss(0) },
    { id: "mixed", value: 12, color: goldCss(1) },
    { id: "negative", value: 25, color: "var(--color-negative)" },
  ]}
  focusId={focus}
  onFocusChange={setFocus}
  onSelect={(id) => filtrar(id)}
/>`;

export const waffleChartEntry = defineEntry({
  id: "waffle-chart",
  name: "WaffleChart",
  group: "charts",
  description:
    "Un reparto como cuadrícula de cien celdas, cada una el 1 %: se cuenta con los ojos («casi una de cada cuatro»). Las celdas siempre suman cien. Es la parte visual; la leyenda la pone la pantalla y comparten la parte destacada (`focusId`).",
  importPath: 'import { WaffleChart } from "@/components/charts"',
  sourcePath: "src/components/charts/WaffleChart.tsx",
  status: "beta",
  tags: ["cuadrícula", "reparto", "porcentaje", "waffle"],
  playground: definePlayground({
    controls: { size: { type: "select", label: "Tamaño", default: "200", options: ["160", "200", "240"] } },
    render: ({ size }) => <WaffleWithLegend size={Number(size)} />,
    code: () => CODE,
  }),
  examples: [{ id: "legend", title: "Con su leyenda al lado", description: "La leyenda dice la cifra exacta; la cuadrícula, la proporción.", code: CODE, render: () => <WaffleWithLegend size={200} /> }],
  props: [
    { name: "segments", type: "{ id, value, color }[]", description: "Las partes, en el orden en que se pintan." },
    { name: "side", type: "number", default: "10", description: "Celdas por lado; 10 da cien celdas." },
    { name: "size", type: "number", default: "200", description: "Ancho y alto en píxeles." },
    { name: "focusId", type: "string | null", description: "La parte destacada; las demás se atenúan." },
    { name: "onFocusChange", type: "(id | null) => void", description: "Al pasar el ratón por una parte, o al salir." },
    { name: "onSelect", type: "(id) => void", description: "Al tocar una parte." },
  ],
  guidelines: {
    do: ["Úsalo para dos a cuatro partes de un total, con su leyenda al lado.", "Alterna con el anillo en un tablero que ya tiene varios."],
    dont: ["No lo uses sin leyenda: va `aria-hidden` y no dice cifras.", "No lo uses para comparar periodos: para eso, una línea o barras apiladas."],
  },
  related: ["segment-donut", "distribution-bar", "composition-donut"],
  visual: waffleChartVisual,
});
