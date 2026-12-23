import * as React from "react";
import { DetailDrawer, DetailHero, DetailTabs, type DetailHeroProps, type DetailTab } from "@/components/blocks";
import { DeltaPill, MetricCard } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { SkeletonPanel } from "@/components/feedback";
import { PanelBox, PanelBoxHead, PanelSubpage } from "@/components/panel";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/**
 * La ficha de DetailDrawer: de «5 se están alejando» a quiénes son. El cajón real ocupa la pantalla, así
 * que en las tarjetas se dibuja quieto, con sus piezas de verdad (DetailHero, DetailTabs).
 */

const noop = () => undefined;
const LATE = ["Julián Torres", "Felipe Moreno", "Andrés Gómez"] as const;
const LOST = ["Camilo Díaz", "Mateo Rojas"] as const;

const HERO: DetailHeroProps = {
  eyebrow: "Pasaron su ritmo de siempre",
  value: "5 clientes",
  trend: <DeltaPill value={12} tone="negative" />,
  stats: [
    { label: "Dejan al año", value: "$ 2.700.000" },
    { label: "Promedio sin venir", value: "69 días" },
  ],
};

function People({ names, onOpen }: { names: readonly string[]; onOpen?: (name: string) => void }) {
  return (
    <ListItemGroup>
      {names.map((name) => (
        <ListItem key={name} size="sm" title={name} description="Con Mateo · hace 2 meses" onClick={onOpen ? () => onOpen(name) : undefined} />
      ))}
    </ListItemGroup>
  );
}

const tabsOf = (onOpen?: (name: string) => void): readonly DetailTab[] => [
  { id: "late", label: "Van tarde", count: LATE.length, body: <People names={LATE} onOpen={onOpen} /> },
  { id: "lost", label: "Se perdieron", count: LOST.length, body: <People names={LOST} onOpen={onOpen} /> },
];

interface FaceProps {
  hero?: boolean;
  tabs?: boolean;
  foot?: React.ReactNode;
  children?: React.ReactNode;
}

const DESTINATION = (
  <Button variant="outline">
    Ver en Seguimiento <ArrowRight />
  </Button>
);

/** El cajón quieto: la cabecera, el cuerpo y el pie con las piezas reales. */
function Face({ hero = true, tabs = true, foot = DESTINATION, children }: FaceProps) {
  return (
    <div className="flex w-[420px] flex-col rounded-2xl border border-border bg-surface text-left shadow-card">
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
        <div>
          <Heading level={4} as="p">Se están alejando</Heading>
          <Text size="sm" tone="muted">Toda la barbería · diciembre</Text>
        </div>
        <ThemaIcon name="close" size="sm" tone="muted" />
      </div>
      <div className="flex flex-col gap-stack px-5 pb-5">
        {hero && <DetailHero {...HERO} />}
        {children}
        {tabs && <DetailTabs tabs={tabsOf()} tab="late" onTab={noop} />}
      </div>
      {foot && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{foot}</div>}
    </div>
  );
}

const FULL = { width: 420, height: 555, scale: 0.42 } as const;

function PersonPage({ name, onBack }: { name: string; onBack: () => void }) {
  return (
    <PanelSubpage title={name} onBack={onBack}>
      <PanelBox>
        <PanelBoxHead title="Venía cada 24 días" description="La última, hace 2 meses con Mateo" />
      </PanelBox>
    </PanelSubpage>
  );
}

/** Tocar la cifra abre el cajón real. */
function DashboardScene() {
  const [open, setOpen] = React.useState(false);
  const [person, setPerson] = React.useState<string | null>(null);
  const close = () => {
    setOpen(false);
    setPerson(null);
  };
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <MetricCard label="Se están alejando" value="5" tone="negative" onOpen={() => setOpen(true)} openLabel="Ver quiénes se están alejando" />
      <MetricCard label="Volvieron este mes" value="38" />
      <DetailDrawer
        open={open}
        onClose={close}
        title="Se están alejando"
        description="Toda la barbería · diciembre"
        hero={HERO}
        tabs={tabsOf(setPerson)}
        subpage={person ? { title: person, onBack: () => setPerson(null), content: <PanelBox><PanelBoxHead title="Venía cada 24 días" description="La última, hace 2 meses con Mateo" /></PanelBox> } : null}
        destination={{ label: "Ver en Seguimiento", onSelect: close }}
      />
    </div>
  );
}

export const detailDrawerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El cajón entero o sus dos piezas sueltas. Toca una.",
    items: [
      { id: "drawer", label: "DetailDrawer", note: "De la cifra a las personas, con un botón a donde se trabaja.", code: '<DetailDrawer open={open} onClose={cerrar} title="Se están alejando" hero={hero} tabs={tabs} destination={destino} />', render: () => <Miniature {...FULL}><Face /></Miniature> },
      { id: "hero", label: "DetailHero", note: "Solo la cabeza, en un panel que ya existe.", code: '<DetailHero eyebrow="Pasaron su ritmo" value="5 clientes" trend={trend} stats={stats} />', render: () => <Miniature width={400} height={180} scale={0.7}><DetailHero {...HERO} /></Miniature> },
      { id: "tabs", label: "DetailTabs", note: "Cada lista en su pestaña, con cuántas trae.", code: "<DetailTabs tabs={tabs} tab={tab} onTab={setTab} />", render: () => <Miniature width={400} height={245} scale={0.65}><DetailTabs tabs={tabsOf()} tab="late" onTab={noop} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "De arriba abajo: qué se tocó, qué lo explica, quiénes son y a dónde ir.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "6%" }, { left: "0%", top: "26%" }, { left: "100%", top: "26%" }, { left: "0%", top: "52%" }, { left: "0%", top: "70%" }, { left: "100%", top: "94%" }]}>
        <Miniature width={420} height={555} scale={0.66}>
          <Face />
        </Miniature>
      </Pinned>
    ),
    marks: [
      "El título: lo mismo que decía la tarjeta, y de dónde sale.",
      "La cifra en grande, idéntica a la que se tocó.",
      "Hacia dónde va y hasta cuatro números que la explican.",
      "Las pestañas con su conteo. La que trae cero no sale.",
      "Las personas o los casos. Tocar uno abre su página aquí mismo.",
      "Un solo botón: la pantalla donde eso se trabaja.",
    ],
  },
  cases: {
    items: [
      { id: "single", label: "Una sola lista", note: "Sin tira de pestañas: no hay nada que elegir.", code: "tabs={[{ id, label, count: 3, body }]}", render: () => <Miniature width={420} height={505} scale={0.45}><Face tabs={false}><DetailTabs tabs={tabsOf().slice(0, 1)} tab={null} onTab={noop} /></Face></Miniature> },
      { id: "resolve", label: "Se resuelve aquí", note: "`actions` sustituye al destino: el siguiente paso del caso.", code: "<DetailDrawer actions={<Button>Marcar resuelta</Button>} … />", render: () => <Miniature {...FULL}><Face foot={<Button>Marcar resuelta</Button>} /></Miniature> },
      { id: "more", label: "Vive en varios sitios", note: "Los demás destinos van en el menú «⋮», no como otro botón.", code: "moreDestinations={[{ label: \"Ver en Retención\", onSelect }]}", render: () => <Miniature {...FULL}><Face foot={<><Button variant="outline" size="icon" aria-label="Más acciones"><ThemaIcon name="more" /></Button>{DESTINATION}</>} /></Miniature> },
    ],
  },
  states: {
    lead: "Lo que pasa dentro del mismo cajón.",
    items: [
      { id: "loading", label: "Cargando", note: "La cabecera se queda; el cuerpo es la silueta.", render: () => <Miniature {...FULL}><Face hero={false} tabs={false} foot={null}><SkeletonPanel /></Face></Miniature> },
      { id: "ready", label: "Con datos", render: () => <Miniature {...FULL}><Face /></Miniature> },
      { id: "subpage", label: "Una persona", note: "Otra página del mismo cajón, con su flecha para volver. Sin el botón del pie.", render: () => <Miniature {...FULL}><Face hero={false} tabs={false} foot={null}><PersonPage name="Julián Torres" onBack={noop} /></Face></Miniature> },
      { id: "empty", label: "Nadie", note: "`empty` dice por qué, en vez de una lista en blanco.", render: () => <Miniature width={420} height={300} scale={0.55}><Face hero={false} tabs={false}><DetailTabs tabs={[]} tab={null} onTab={noop} empty="Nadie se está alejando" /></Face></Miniature> },
    ],
  },
  inAction: { lead: "Desde un tablero: tocar la cifra, ver quiénes son y abrir a uno sin salir del cajón.", hint: "Toca «Se están alejando»", render: () => <DashboardScene /> },
  rules: [
    {
      title: "La cifra de adentro es la de afuera",
      bad: { note: "La tarjeta decía 5 y el cajón abre con otra cuenta.", render: () => <Miniature width={400} height={180} scale={0.7}><DetailHero {...HERO} eyebrow="Clientes sin venir" value="8 clientes" /></Miniature> },
      good: { note: "El mismo número y el mismo nombre: se sabe que es lo que se tocó.", render: () => <Miniature width={400} height={180} scale={0.7}><DetailHero {...HERO} /></Miniature> },
    },
    {
      title: "Un botón al pie",
      bad: { note: "Tres destinos en fila: hay que leerlos todos para seguir.", render: () => <Miniature {...FULL}><Face foot={<><Button variant="outline">Exportar</Button><Button variant="outline">Retención</Button><Button>Seguimiento</Button></>} /></Miniature> },
      good: { note: "El sitio donde se trabaja; lo demás, en «⋮».", render: () => <Miniature {...FULL}><Face /></Miniature> },
    },
    {
      title: "Listas en pestañas, no en pila",
      bad: { note: "Una lista debajo de otra: la segunda queda fuera de la vista.", render: () => <Miniature {...FULL}><Face hero={false} tabs={false}><Text size="sm" weight="semibold">Van tarde</Text><People names={LATE} /><Text size="sm" weight="semibold">Se perdieron</Text><People names={LOST} /></Face></Miniature> },
      good: { note: "Cada una a un toque, con cuántas trae.", render: () => <Miniature {...FULL}><Face hero={false} /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre el cajón sin salirse: cerrar, pestañas, filas y el botón del pie" },
    { key: "Flechas", does: "en las pestañas, pasan de una a otra" },
    { key: "Enter / Espacio", does: "en una fila, abre a esa persona en el mismo cajón" },
    { key: "Escape", does: "cierra y devuelve el foco a la cifra que se tocó" },
  ],
  checks: [
    { id: "same", title: "La misma cuenta", detail: "La cifra y las listas salen del mismo cálculo.", code: "value={`${clientes.length} clientes`}" },
    { id: "filters", title: "Los filtros viajan", detail: "Si se abrió desde un barbero, el destino abre con ese barbero.", code: "?barbero=mateo" },
    { id: "sub", title: "Nunca un cajón sobre otro", detail: "Lo que se abre desde una fila es `subpage`.", code: "subpage={{ title, onBack, content }}" },
    { id: "empty", title: "El vacío se explica", detail: "Cuando ninguna pestaña trae nada.", code: 'empty="Nadie se está alejando"' },
    { id: "open", title: "La tarjeta dice que abre", detail: "Con nombre propio para el lector de pantalla.", code: 'openLabel="Ver quiénes se están alejando"' },
  ],
  history: [
    { date: "22 dic 2026", title: "En pantalla chica, una pantalla con «Volver»", body: "Un detalle deja de ser una hoja." },
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Nace DetailDrawer", body: "Los cajones de detalle de Clientes, Retención y Fidelización comparten el mismo armazón." },
  ],
};
