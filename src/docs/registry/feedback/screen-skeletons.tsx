import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer } from "@/components/feedback";
import { BarListSkeleton } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { screenSkeletonsVisual } from "./visuals/screenSkeletonVisuals";

export const screenSkeletonsEntry = defineEntry({
  id: "screen-skeletons",
  name: "ScreenSkeletons",
  group: "feedback",
  description:
    "Las siluetas de trozos de pantalla que se repiten: los avisos de un módulo, la fila de filtros, un cajón con pestañas. Llevan el marco real de lo que va a llegar, así cambia el contenido y no la caja.",
  importPath: 'import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer } from "@/components/feedback"',
  sourcePath: "src/components/feedback/ScreenSkeletons.tsx",
  status: "beta",
  tags: ["skeleton", "loading"],
  playground: definePlayground({
    layout: "start",
    controls: {
      tabs: { type: "number", label: "Pestañas", default: 2, min: 1, max: 4 },
      body: { type: "select", label: "Debajo", options: ["list", "form"], default: "list" },
      rows: { type: "number", label: "Filas", default: 4, min: 1, max: 8 },
    },
    render: ({ tabs, body, rows }) => (
      <div className="w-full max-w-md">
        <SkeletonTabbedDrawer tabs={tabs} body={body as "list" | "form"} rows={rows} />
      </div>
    ),
    code: ({ tabs, body, rows }) => `<SkeletonTabbedDrawer tabs={${tabs}} body="${body}" rows={${rows}} />`,
  }),
  examples: [
    {
      id: "attention",
      title: "Los avisos de un módulo",
      layout: "stretch",
      code: `<SkeletonAttentionCenter />`,
      render: () => <SkeletonAttentionCenter className="w-full" />,
    },
    {
      id: "filters",
      title: "La fila de filtros",
      layout: "stretch",
      code: `<SkeletonFilterRow count={3} />`,
      render: () => <SkeletonFilterRow count={3} className="w-full" />,
    },
    {
      id: "bar-list",
      title: "Una lista de barras",
      description: "Vive con las gráficas (`@/components/charts`) y pinta el título de verdad.",
      layout: "stretch",
      code: `<BarListSkeleton title="Por qué no volvieron" />`,
      render: () => <BarListSkeleton title="Por qué no volvieron" />,
    },
  ],
  props: [
    { name: "SkeletonFilterRow · count", type: "number", description: "Cuántos filtros hay en la fila." },
    { name: "SkeletonTabbedDrawer · tabs, body, rows", type: 'number · "list" | "form" · number', default: '2 · "list" · 6', description: "Cuántas pestañas, qué hay debajo y cuántas filas." },
    { name: "className", type: "string", description: "Clases extra del contenedor." },
  ],
  choose: {
    when: ["Carga un trozo de pantalla que se repite: avisos, filtros, un cajón con pestañas."],
    instead: [
      { need: "Es una sola pieza", use: "skeleton" },
      { need: "Es una acción en curso", use: "spinner" },
    ],
    pitfalls: ["`BarListSkeleton` vive con las gráficas: se importa de `@/components/charts`."],
  },
  guidelines: {
    do: ["Pasa la silueta a `QueryBoundary skeleton=` para que cargando, vacío y error ocupen el mismo sitio."],
    dont: ["No dibujes otra silueta en el módulo si una de estas tiene la misma forma."],
  },
  visual: screenSkeletonsVisual,
  related: ["skeleton", "spinner", "info-card"],
});
