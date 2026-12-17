import * as React from "react";
import { SegmentDonut, goldCss } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { segmentDonutVisual } from "./visuals/compositionVisuals";

const SEGMENTS = [
  { id: "ok", label: "Al día", value: 14, color: goldCss(1) },
  { id: "due", label: "Le toca", value: 6, color: goldCss(0) },
  { id: "late", label: "Tarde", value: 8, color: goldCss(2) },
  { id: "lost", label: "Perdido", value: 7, color: "var(--color-negative)" },
];

/** El anillo con su leyenda al lado, compartiendo la porción destacada. */
function DonutWithLegend({ size }: { size: number }) {
  const [focus, setFocus] = React.useState<string | null>(null);
  const total = SEGMENTS.reduce((sum, segment) => sum + segment.value, 0);
  const current = SEGMENTS.find((segment) => segment.id === focus);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <SegmentDonut segments={SEGMENTS} size={size} focusId={focus} onFocusChange={setFocus}>
        <span className="text-3xl font-semibold tabular-nums text-text-primary">{current?.value ?? total}</span>
        <span className="text-xs text-text-muted">{current?.label ?? "clientes"}</span>
      </SegmentDonut>
      <ul className="flex flex-col gap-1">
        {SEGMENTS.map((segment) => (
          <li key={segment.id}>
            <button type="button" className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-surface-muted" onMouseEnter={() => setFocus(segment.id)} onMouseLeave={() => setFocus(null)} onFocus={() => setFocus(segment.id)} onBlur={() => setFocus(null)}>
              <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: segment.color }} />
              {segment.label} · {segment.value}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const CODE = `const [focus, setFocus] = useState<string | null>(null);

<SegmentDonut
  segments={[{ id: "ok", value: 14, color: goldCss(1) }, { id: "lost", value: 7, color: "var(--color-negative)" }]}
  focusId={focus}
  onFocusChange={setFocus}
  onSelect={(id) => abrir(id)}
>
  <span>44</span>
  <span>clientes</span>
</SegmentDonut>`;

export const segmentDonutEntry = defineEntry({
  id: "segment-donut",
  name: "SegmentDonut",
  group: "charts",
  description:
    "Un anillo partido en porciones con el color que diga quien lo usa, en SVG: sigue al tema y admite `color-mix` y la escala dorada (`goldCss`), que el canvas de CompositionDonut no entiende. Es la parte visual de un reparto cuya leyenda pone la pantalla: comparten la porción destacada (`focusId`) y el centro lleva lo que se le pase.",
  importPath: 'import { SegmentDonut } from "@/components/charts"',
  sourcePath: "src/components/charts/SegmentDonut.tsx",
  status: "beta",
  tags: ["dona", "anillo", "reparto", "leyenda"],
  playground: definePlayground({
    controls: { size: { type: "select", label: "Tamaño", default: "208", options: ["160", "208", "256"] } },
    render: ({ size }) => <DonutWithLegend size={Number(size)} />,
    code: () => CODE,
  }),
  examples: [
    {
      id: "legend",
      title: "Con su leyenda al lado",
      description: "Pasar por una fila de la leyenda destaca su porción y el centro dice sus cifras. La leyenda son botones: es el control accesible; el anillo va `aria-hidden`.",
      code: CODE,
      render: () => <DonutWithLegend size={208} />,
    },
  ],
  props: [
    { name: "segments", type: "{ id, value, color }[]", description: "Las porciones, en orden. Las de valor 0 no se pintan." },
    { name: "size", type: "number", default: "208", description: "Diámetro en píxeles." },
    { name: "thickness", type: "number", default: "26", description: "Grosor del anillo." },
    { name: "half", type: "boolean", default: "false", description: "Medio anillo, de izquierda a derecha: para un avance (cuánto va resuelto)." },
    { name: "focusId", type: "string | null", description: "La porción destacada: se engrosa y las demás se atenúan." },
    { name: "onFocusChange", type: "(id | null) => void", description: "Al pasar el ratón por una porción, o al salir." },
    { name: "onSelect", type: "(id) => void", description: "Al tocar una porción." },
    { name: "children", type: "ReactNode", description: "El centro del anillo." },
  ],
  guidelines: {
    do: ["Ponle al lado una leyenda con botones que compartan `focusId`: ahí se lee el dato.", "Usa los colores con los que el producto ya nombra cada parte (los de la ficha, la escala dorada)."],
    dont: ["No lo uses solo, sin leyenda: el anillo no se lee con lector de pantalla.", "No pases de unas 7 porciones: para más, una tabla o BarList."],
  },
  related: ["composition-donut", "donut-chart", "progress-ring"],
  visual: segmentDonutVisual,
});
