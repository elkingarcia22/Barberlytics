import { DashboardGrid, DashboardSection } from "@/components/blocks";
import { BarList, CompositionDonut } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";
import { defineEntry, definePlayground } from "../types";
import { DashboardScene, dashboardSectionVisual } from "./visuals/dashboardSectionVisuals";

const SERVICES = [{ id: "c", label: "Corte", value: 96 }, { id: "b", label: "Barba", value: 61 }, { id: "cb", label: "Corte y barba", value: 48 }];
const SOURCES = [{ id: "online", label: "En línea", value: 186 }, { id: "phone", label: "Por teléfono", value: 94 }, { id: "walk", label: "Sin cita", value: 51 }];
const SPLITS: Readonly<Record<string, readonly [string, string]>> = {
  "7 + 5": ["lg:col-span-7", "lg:col-span-5"],
  "8 + 4": ["lg:col-span-8", "lg:col-span-4"],
  "6 + 6": ["lg:col-span-6", "lg:col-span-6"],
};

export const dashboardSectionEntry = defineEntry({
  id: "dashboard-section",
  name: "DashboardSection",
  group: "blocks",
  description: "Un grupo de gráficas que responden la misma pregunta. Lleva su título liviano, su control si lo tiene y la rejilla de doce columnas (DashboardGrid), que en el celular es una.",
  importPath: 'import { DashboardGrid, DashboardSection } from "@/components/blocks"',
  sourcePath: "src/components/blocks/DashboardSection.tsx",
  status: "beta",
  tags: ["bloque", "tablero", "retícula", "gráficas"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      title: { type: "text", label: "Título", default: "Qué piden" },
      description: { type: "text", label: "Línea", default: "Los servicios y por dónde llegan" },
      split: { type: "select", label: "Reparto", options: Object.keys(SPLITS), default: "7 + 5" },
      loading: { type: "boolean", label: "Cargando", default: false },
    },
    render: ({ title, description, split, loading }) => {
      const [left, right] = SPLITS[split];
      return (
        <DashboardSection title={title} description={description}>
          <DashboardGrid loading={loading}>
            <div className={`min-w-0 ${left}`}>{loading ? <Skeleton className="h-56 rounded-2xl" /> : <BarList title="Servicios más pedidos" items={SERVICES} className="h-full" />}</div>
            <div className={`min-w-0 ${right}`}>{loading ? <Skeleton className="h-56 rounded-2xl" /> : <CompositionDonut title="Cómo reservaron" slices={SOURCES} />}</div>
          </DashboardGrid>
        </DashboardSection>
      );
    },
    code: ({ title, description, split, loading }) => `<DashboardSection title="${title}" description="${description}">
  <DashboardGrid${loading ? " loading" : ""}>
    <div className="min-w-0 ${SPLITS[split][0]}">${loading ? '<Skeleton className="h-56 rounded-2xl" />' : "<BarList … />"}</div>
    <div className="min-w-0 ${SPLITS[split][1]}">${loading ? '<Skeleton className="h-56 rounded-2xl" />' : "<CompositionDonut … />"}</div>
  </DashboardGrid>
</DashboardSection>`,
  }),
  examples: [
    {
      id: "board",
      title: "Cifras y un grupo",
      description: "El control de la sección cambia sus dos gráficas.",
      layout: "stretch",
      code: `<MetricRow label="Cómo va la clientela" items={cifras} />
<DashboardSection title="Qué piden" description="Los servicios y por dónde llegan" actions={<SegmentedControl … />}>
  <DashboardGrid>
    <div className="min-w-0 lg:col-span-7"><BarList … /></div>
    <div className="min-w-0 lg:col-span-5"><CompositionDonut … /></div>
  </DashboardGrid>
</DashboardSection>`,
      render: () => <DashboardScene />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "La pregunta que responde el grupo. Es también su nombre para el lector de pantalla." },
    { name: "description", type: "string", description: "Una línea, si el título no basta." },
    { name: "actions", type: "ReactNode", description: "A la derecha del título: el filtro o el enlace que vale para todo el grupo." },
    { name: "id", type: "string", description: "Para llegar con un enlace (`#ritmo`)." },
    { name: "loading", type: "boolean", default: "false", description: "De DashboardGrid: lo de dentro son siluetas y se anuncia una sola vez." },
    { name: "className", type: "string", description: "Clases de la sección o de la rejilla." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) de la sección o de la rejilla." },
    { name: "children", type: "ReactNode", description: "La rejilla, una tabla o una sola pieza. En la rejilla, tarjetas con `lg:col-span-*`." },
  ],
  choose: {
    when: ["Un tablero con más de un grupo de gráficas.", "Repartir tarjetas en una pantalla de datos."],
    instead: [
      { need: "Solo cifras", use: "metric-row" },
      { need: "Un bloque de datos con su borde", use: "info-card" },
      { need: "Una gráfica", use: "chart-card" },
      { need: "Un título dentro de un formulario", use: "form-section" },
    ],
    pitfalls: ["Las doce columnas empiezan en 1024 px. Por debajo, todo va en una.", "DashboardGrid no reparte sola: una tarjeta sin `lg:col-span-*` ocupa una columna de doce."],
  },
  guidelines: {
    do: ["Pon primero la sección que decide algo hoy.", "Envuelve cada gráfica en `min-w-0` para que se encoja."],
    dont: ["No abras una sección para una sola gráfica que ya trae su título."],
  },
  visual: dashboardSectionVisual,
  related: ["metric-row", "chart-card", "info-card", "section-header"],
});
