import { DashboardParts } from "@/components/blocks";
import { DashboardPartTabs } from "@/components/blocks/DashboardParts";
import { defineEntry, definePlayground } from "../types";
import { DEMO_PARTS, dashboardPartsVisual, PartsScene } from "./visuals/dashboardPartsVisuals";

export const dashboardPartsEntry = defineEntry({
  id: "dashboard-parts",
  name: "DashboardParts",
  group: "blocks",
  description: "Un tablero largo, por temas. En computador salen todos, uno debajo de otro; en el teléfono se ve uno a la vez, con sus pestañas encima.",
  importPath: 'import { DashboardParts } from "@/components/blocks"',
  sourcePath: "src/components/blocks/DashboardParts.tsx",
  status: "beta",
  tags: ["bloque", "tablero", "gráficas", "móvil", "pestañas"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      phone: { type: "boolean", label: "En el teléfono", default: true },
      count: { type: "number", label: "Cuántas partes", default: 3, min: 1, max: 3, step: 1 },
    },
    render: ({ phone, count }) =>
      phone ? (
        <div className="mx-auto w-full max-w-[343px]">
          <DashboardPartTabs parts={DEMO_PARTS.slice(0, count)} />
        </div>
      ) : (
        <div className="flex flex-col gap-section">
          {DEMO_PARTS.slice(0, count).map((part) => (
            <div key={part.id}>{part.content}</div>
          ))}
        </div>
      ),
    code: ({ count }) => `<DashboardParts
  parts={[
${DEMO_PARTS.slice(0, count).map((part) => `    { id: "${part.id}", label: "${part.label}", content: <DashboardSection title="…">…</DashboardSection> },`).join("\n")}
  ]}
/>`,
  }),
  examples: [
    {
      id: "pulse",
      title: "Debajo de las cifras",
      description: "Las cifras responden primero; cada tema, en su pestaña.",
      layout: "stretch",
      code: `<MetricRow label="Cómo va" items={cifras} />
<DashboardParts
  parts={[
    { id: "opiniones", label: "Opiniones", content: <Opiniones /> },
    { id: "volvieron", label: "Volvieron", content: <Volvieron /> },
    puedeVerCampanas && { id: "campanas", label: "Campañas", content: <Campanas /> },
  ]}
/>`,
      render: () => <PartsScene />,
    },
    {
      id: "auto",
      title: "Se adapta sola",
      description: "Entero en computador y por pestañas por debajo de 1024 px.",
      layout: "stretch",
      code: `<DashboardParts parts={partes} />`,
      render: () => (
        <div className="flex w-full flex-col gap-section">
          <DashboardParts parts={DEMO_PARTS} />
        </div>
      ),
    },
  ],
  props: [
    { name: "parts", type: "(DashboardPart | false | null | undefined)[]", description: "En orden, cada una con `id`, `label` (una o dos palabras) y `content`. La que no toca por permiso va en `false`." },
    { name: "defaultPart", type: "string", description: "Con cuál abre en el teléfono. Sin ella, la primera." },
    { name: "part", type: "string", description: "La abierta, si la decide la pantalla: un enlace que lleva a una de ellas." },
    { name: "onPartChange", type: "(id: string) => void", description: "Avisa al cambiar de pestaña. Va con `part`." },
    { name: "className", type: "string", description: "Clases del conjunto en el teléfono. En computador no envuelve nada." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`)." },
  ],
  choose: {
    when: ["Un tablero con dos o más temas que en el teléfono pasa de tres pantallas de alto."],
    instead: [
      { need: "Un solo grupo de gráficas", use: "dashboard-section" },
      { need: "Las pestañas de un módulo", use: "module-shell" },
      { need: "Pocas cifras encima de una lista", use: "metric-summary" },
    ],
    pitfalls: ["En el teléfono solo está montada la parte abierta: un ancla (`#ritmo`) dentro de otra no se encuentra. Usa `part`.", "Dentro de una parte, DashboardSection no repite su título: ya lo dice la pestaña."],
  },
  guidelines: {
    do: ["Deja fuera, arriba, las cifras que responden de un vistazo.", "Pon primero el tema que se mira todos los días."],
    dont: ["No metas en una parte algo que haya que atender hoy: puede que nadie la abra."],
  },
  visual: dashboardPartsVisual,
  related: ["dashboard-section", "metric-row", "metric-summary", "thema-tabs"],
});
