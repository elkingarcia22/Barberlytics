import * as React from "react";
import { DetailDrawer, DetailHero, DetailTabs } from "@/components/blocks";
import { DeltaPill, MetricCard } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { defineEntry, definePlayground } from "../types";
import { detailDrawerVisual } from "./visuals/detailDrawerVisuals";

const LATE = ["Julián Mora", "Felipe Moreno", "Daniel Vargas"];
const LOST = ["Carlos Rojas", "Tomás Mejía"];

function People({ names, onOpen }: { names: readonly string[]; onOpen?: (name: string) => void }) {
  return (
    <ListItemGroup>
      {names.map((name) => (
        <ListItem key={name} size="sm" title={name} description="Con Mateo Ruiz" onClick={onOpen ? () => onOpen(name) : undefined} />
      ))}
    </ListItemGroup>
  );
}

const tabsOf = (onOpen?: (name: string) => void) => [
  { id: "late", label: "Van tarde", count: LATE.length, body: <People names={LATE} onOpen={onOpen} /> },
  { id: "lost", label: "Se perdieron", count: LOST.length, body: <People names={LOST} onOpen={onOpen} /> },
];

const HERO = {
  eyebrow: "Pasaron su ritmo de siempre",
  value: "5 clientes",
  trend: <DeltaPill value={12} tone="negative" />,
  stats: [
    { label: "Dejan al año", value: "$2.700.000" },
    { label: "Promedio sin venir", value: "69 días" },
  ],
};

function FullDemo() {
  const [open, setOpen] = React.useState(false);
  const [person, setPerson] = React.useState<string | null>(null);
  return (
    <div className="w-full max-w-sm">
      <MetricCard label="Se están alejando" value="5" tone="negative" onOpen={() => setOpen(true)} openLabel="Ver quiénes se están alejando" />
      <DetailDrawer
        open={open}
        onClose={() => {
          setOpen(false);
          setPerson(null);
        }}
        title="Se están alejando"
        description="Toda la barbería · diciembre"
        hero={HERO}
        tabs={tabsOf(setPerson)}
        subpage={person ? { title: person, onBack: () => setPerson(null), content: <p className="text-sm text-text-secondary">Aquí va lo suyo, en el mismo cajón.</p> } : null}
        destination={{ label: "Ver en Seguimiento", onSelect: () => setOpen(false) }}
      />
    </div>
  );
}

function TabsDemo() {
  const [tab, setTab] = React.useState<string | null>(null);
  return (
    <div className="w-full max-w-md">
      <DetailTabs tabs={tabsOf()} tab={tab} onTab={setTab} />
    </div>
  );
}

export const detailDrawerEntry = defineEntry({
  id: "detail-drawer",
  name: "DetailDrawer",
  group: "blocks",
  description:
    "El cajón que se abre al tocar una cifra o una gráfica. Arriba va el mismo número y lo que lo explica. Después, las personas o los casos en pestañas con su conteo. Al pie, un solo botón a la pantalla donde se trabaja. Lo que se abre desde una fila es otra página del mismo cajón.",
  importPath: 'import { DetailDrawer, DetailHero, DetailTabs } from "@/components/blocks"',
  sourcePath: "src/components/blocks/DetailDrawer.tsx",
  status: "beta",
  tags: ["bloque", "cajón", "detalle", "gráficas"],
  playground: definePlayground({
    layout: "start",
    controls: {
      eyebrow: { type: "text", label: "Qué es", default: "Pasaron su ritmo de siempre" },
      value: { type: "text", label: "Cifra", default: "5 clientes" },
      tone: { type: "select", label: "Tono", options: ["primary", "success", "warning", "danger"], default: "primary" },
      withTabs: { type: "boolean", label: "Con listas", default: true },
    },
    render: ({ eyebrow, value, tone, withTabs }) => (
      <div className="flex w-full max-w-md flex-col gap-stack">
        <DetailHero {...HERO} eyebrow={eyebrow} value={value} tone={tone as "primary"} />
        {withTabs && <TabsDemo />}
      </div>
    ),
    code: ({ eyebrow, value, tone, withTabs }) => `<DetailDrawer
  open={open}
  onClose={cerrar}
  title="Se están alejando"
  hero={{ eyebrow: "${eyebrow}", value: "${value}"${tone === "primary" ? "" : `, tone: "${tone}"`}, trend, stats }}${withTabs ? "\n  tabs={tabs}" : ""}
  destination={{ label: "Ver en Seguimiento", onSelect: irASeguimiento }}
/>`,
  }),
  examples: [
    {
      id: "full",
      title: "De la cifra al detalle",
      description: "Toca la cifra, cambia de pestaña y abre a una persona.",
      layout: "start",
      code: `<DetailDrawer
  open={open}
  onClose={cerrar}
  title="Se están alejando"
  description="Toda la barbería · diciembre"
  hero={{ eyebrow: "Pasaron su ritmo de siempre", value: "5 clientes", trend, stats }}
  tabs={[{ id: "late", label: "Van tarde", count: 3, body: <Personas /> }, …]}
  subpage={persona && { title: persona, onBack: volver, content: <Persona /> }}
  destination={{ label: "Ver en Seguimiento", onSelect: irASeguimiento }}
/>`,
      render: () => <FullDemo />,
    },
    {
      id: "hero",
      title: "Solo la cabeza",
      description: "DetailHero sirve suelta en un panel que ya existe.",
      layout: "start",
      code: `<DetailHero eyebrow="Pasaron su ritmo de siempre" value="5 clientes" trend={trend} stats={stats} tone="warning" />`,
      render: () => (
        <div className="w-full max-w-md">
          <DetailHero {...HERO} tone="warning" />
        </div>
      ),
    },
    {
      id: "tabs",
      title: "Solo las pestañas",
      description: "Esconden las vacías y, si queda una, no pintan la tira.",
      layout: "start",
      code: `<DetailTabs tabs={tabs} tab={tab} onTab={setTab} empty="Nadie por ahora" />`,
      render: () => <TabsDemo />,
    },
  ],
  props: [
    { name: "open", type: "boolean", description: "Si el cajón está abierto." },
    { name: "onClose", type: "() => void", description: "Al cerrarlo, por la X, Escape o un toque fuera." },
    { name: "title", type: "string", description: "Lo mismo que decía la tarjeta que se tocó." },
    { name: "description", type: "string", description: "De dónde sale: periodo, sucursal o campaña." },
    { name: "hero", type: "DetailHeroProps", description: "La cifra, su tendencia y hasta cuatro números que la explican. El que está mal lleva tone negative." },
    { name: "tabs", type: "DetailTab[]", description: "Una por parte, con su conteo. Las que traen cero no salen." },
    { name: "tab / onTabChange", type: "string | null / (tab) => void", description: "La pestaña abierta. Sin tab la guarda el cajón." },
    { name: "empty", type: "string", description: "Qué decir si ninguna pestaña trae nada." },
    { name: "destination", type: "{ label, onSelect }", description: "El único botón del pie. No sale dentro de una subpágina." },
    { name: "moreDestinations", type: "{ label, onSelect, icon? }[]", description: "Otros sitios donde vive lo mismo. Van en el menú «⋮», al lado del botón." },
    { name: "moreLabel", type: "string", default: '"Más acciones"', description: "El nombre del menú «⋮» para el lector de pantalla." },
    { name: "actions", type: "ReactNode", description: "El pie de un caso que se resuelve ahí mismo, como atender una queja. Sustituye a destination y sí sale en una subpágina." },
    { name: "subpage", type: "{ title, onBack, content } | null", description: "Lo que se abrió desde una fila, en el mismo cajón." },
    { name: "loading", type: "boolean", default: "false", description: "La cabecera se queda y el cuerpo es la silueta." },
    { name: "leading", type: "React.ReactNode", description: "Avatar o icono a la izquierda del título." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) del cuerpo del detalle." },
  ],
  choose: {
    when: ["Se toca una cifra o una gráfica y hay que explicar de dónde sale."],
    instead: [
      { need: "Se edita un registro", use: "drawer-shell" },
      { need: "La cifra se entiende con una frase", use: "tooltip" },
    ],
    pitfalls: ["Bajo 1024 px y en la app es una pantalla con «Volver» o «Atrás», no una hoja: un detalle se lee, no se despacha.", "Las pestañas en cero no salen: si todas lo están, se ve `empty`.", "`actions` sustituye a `destination`: no se pintan los dos."],
  },
  guidelines: {
    do: ["Saca la cifra y la lista del mismo cálculo: si la tarjeta dice 5, adentro hay 5.", "Lleva los filtros al destino: si se abrió desde un barbero, la otra pantalla abre con ese barbero."],
    dont: ["No abras otro cajón desde una fila: usa subpage."],
  },
  visual: detailDrawerVisual,
  related: ["metric-card", "drawer-shell", "panel-subpage", "data-list-block"],
});
