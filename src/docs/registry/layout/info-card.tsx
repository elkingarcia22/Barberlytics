import { InfoCard, InfoCardSkeleton, Stat } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { infoCardVisual } from "./visuals/boxVisuals";

function Stats() {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Visitas">18</Stat>
      <Stat label="Vuelve cada">24 días</Stat>
      <Stat label="Gasta">US$ 42</Stat>
    </div>
  );
}

export const infoCardEntry = defineEntry({
  id: "info-card",
  name: "InfoCard",
  group: "layout",
  description:
    "Un bloque de datos con su título: las secciones de una ficha y, en su versión con acento, las tarjetas de un tablero que no son una sola gráfica. Trae la misma caja para mientras carga y la cifra pequeña de dentro.",
  importPath: 'import { InfoCard, InfoCardSkeleton, Stat } from "@/components/layout"',
  sourcePath: "src/components/layout/InfoCard.tsx",
  status: "beta",
  tags: ["card", "skeleton"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      title: { type: "text", label: "Título", default: "Su ritmo" },
      description: { type: "text", label: "Descripción", default: "Los últimos doce meses" },
      accent: { type: "boolean", label: "De tablero", default: false },
    },
    render: ({ title, description, accent }) => (
      <InfoCard title={title} description={description || undefined} accent={accent}>
        <Stats />
      </InfoCard>
    ),
    code: ({ title, description, accent }) => `<InfoCard${accent ? " accent" : ""} title="${title}"${description ? ` description="${description}"` : ""}>
  <Stat label="Visitas">18</Stat>
</InfoCard>`,
  }),
  examples: [
    {
      id: "actions",
      title: "Con una acción",
      description: "La acción va a la derecha del título: un botón, una insignia.",
      layout: "stretch",
      code: `<InfoCard title="Su ritmo" actions={<Button size="sm" variant="outline">Ver detalle</Button>}>…</InfoCard>`,
      render: () => (
        <InfoCard title="Su ritmo" actions={<Button size="sm" variant="outline">Ver detalle</Button>}>
          <Stats />
        </InfoCard>
      ),
    },
    {
      id: "accent",
      title: "En un tablero",
      description: "El título pequeño con la barra de acento, para leerse junto a las cifras y las gráficas.",
      layout: "stretch",
      code: `<InfoCard accent title="Su ritmo" description="Los últimos doce meses">…</InfoCard>`,
      render: () => (
        <InfoCard accent title="Su ritmo" description="Los últimos doce meses" className="w-full">
          <Stats />
        </InfoCard>
      ),
    },
    {
      id: "loading",
      title: "Mientras carga",
      description: "Si el título ya se sabe se pinta de verdad: solo espera el contenido y nada salta al llegar.",
      layout: "stretch",
      code: `<InfoCardSkeleton title="Su ritmo" rows={2} />`,
      render: () => <InfoCardSkeleton title="Su ritmo" rows={2} className="w-full" />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "Qué hay en la tarjeta." },
    { name: "description", type: "string", description: "Una línea apagada bajo el título." },
    { name: "actions", type: "React.ReactNode", description: "A la derecha del título." },
    { name: "accent", type: "boolean", default: "false", description: "El título pequeño con la barra de acento de MetricCard, para las tarjetas de un tablero." },
    { name: "testId", type: "string", description: "`data-testid` de la tarjeta." },
    { name: "InfoCardSkeleton · title, rows, children", type: "string · number · ReactNode", description: "El título si se sabe, cuántas filas esperar o una silueta propia." },
    { name: "Stat · label, children", type: "string · ReactNode", description: "Una cifra pequeña con su nombre." },
    { name: "Stat · icon, hint, tone", type: 'ReactNode · string · "positive" | "warning" | "negative"', description: "Un icono antes del nombre, con qué se compara y el color cuando la cifra es una noticia." },
  ],
  choose: {
    when: ["Una sección de una ficha o de un tablero que junta varios datos bajo un título."],
    instead: [
      { need: "Es una sola cifra", use: "metric-card" },
      { need: "Es una gráfica", use: "chart-card" },
      { need: "Está dentro de un cajón", use: "panel-box" },
    ],
    pitfalls: ["`InfoCardSkeleton` no tiene `accent`: en un tablero, dibuja la espera dentro de la misma InfoCard."],
  },
  guidelines: {
    do: ["Usa `accent` cuando la tarjeta comparte pantalla con MetricCard y gráficas.", "Pon el esqueleto con el mismo título que la tarjeta."],
    dont: ["No metas una InfoCard dentro de otra: el borde lo pone la pieza pequeña.", "No la uses en un cajón: ahí están PanelCard e InlineList."],
  },
  visual: infoCardVisual,
  related: ["panel-card", "metric-card", "skeleton"],
});
