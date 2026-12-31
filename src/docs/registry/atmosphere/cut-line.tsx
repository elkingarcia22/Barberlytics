import { CutLine } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { defineEntry, definePlayground } from "../types";
import { Stage } from "./fixtures";
import { cutLineVisual } from "./visuals/craftVisuals";

const CUT_WIDTHS: Record<string, string> = { "Toda la sección": "max-w-none", "Columna de lectura": "max-w-sm" };
const CUT_SPACES = ["my-4", "my-8", "my-section"] as const;

export const cutLineEntry = defineEntry({
  id: "cut-line",
  name: "CutLine",
  group: "atmosphere",
  description:
    "Separador entre secciones: unas tijeras cruzan la página y dejan la línea continua convertida en línea de puntos. La continua se recorta con clip-path y las tijeras viajan con transform hasta el ancho que mide el propio componente. Arranca la primera vez que entra en pantalla; con prefers-reduced-motion queda en su estado final, ya cortada.",
  importPath: 'import { CutLine } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/CutLine.tsx",
  status: "stable",
  tags: ["barbería", "separador", "clip-path", "reveal"],
  playground: definePlayground({
    controls: {
      width: { type: "select", label: "Ancho", options: Object.keys(CUT_WIDTHS), default: "Toda la sección" },
      space: { type: "select", label: "Aire", options: [...CUT_SPACES], default: "my-8" },
    },
    layout: "stretch",
    render: ({ width, space }) => (
      <Stage>
        <div className={`p-card ${CUT_WIDTHS[width] ?? ""}`}>
          <Heading level={4}>01 · Quién eres aquí</Heading>
          <CutLine key={`${width}-${space}`} className={space} />
          <Heading level={4}>02 · El camino</Heading>
        </div>
      </Stage>
    ),
    code: ({ width, space }) => {
      const column = CUT_WIDTHS[width] === "max-w-sm";
      const line = `<CutLine className="${space}" />`;
      return column ? `<div className="max-w-sm">\n  ${line}\n</div>` : line;
    },
  }),
  examples: [
    {
      id: "between-sections",
      title: "Entre dos secciones",
      description: "Ocupa el ancho de su contenedor; el padding lateral lo pone la página, como con cualquier separador.",
      layout: "stretch",
      code: `<Section id="papeles">…</Section>
<CutLine />
<Section id="camino">…</Section>`,
      render: () => (
        <Stage>
          <div className="space-y-stack p-card">
            <div>
              <Heading level={3}>01 · Quién eres aquí</Heading>
              <Text variant="muted">Los cuatro papeles del early adopter.</Text>
            </div>
            <CutLine />
            <div>
              <Heading level={3}>02 · El camino</Heading>
              <Text variant="muted">Las etapas de construcción y cuál es la actual.</Text>
            </div>
          </div>
        </Stage>
      ),
    },
  ],
  props: [{ name: "className", type: "string", description: "Márgenes verticales o ancho; el alto es fijo (2.5rem) para que la línea no salte." }],
  choose: {
    when: ["Una portada pasa de una sección a otra con un gesto de marca."],
    instead: [
      { need: "Es una pantalla de trabajo o una tarjeta", use: "separator" },
    ],
  },
  guidelines: {
    do: ["Úsalo como regla entre secciones grandes, una vez entre cada par.", "Déjale aire: el corte se lee cuando hay espacio arriba y abajo."],
    dont: ["No lo uses dentro de cards ni de listas: para eso está Separator.", "No lo pongas encima del pliegue: espera al scroll y ahí nadie lo ve moverse."],
  },
  related: ["separator", "reveal", "marquee"],
  visual: cutLineVisual,
});
