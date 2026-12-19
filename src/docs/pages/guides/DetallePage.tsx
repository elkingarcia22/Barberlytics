import * as React from "react";
import { toast } from "sonner";
import { DetailDrawer, type DetailTab } from "@/components/blocks";
import { BarList, DeltaPill, MetricCard } from "@/components/charts";
import { PanelCard, PanelCardHead, PanelQuestion } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../../components/CodeBlock";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { CLIENTS, money, type DemoClient, type Rhythm } from "./patrones/data";
import { DemoScreen, PatternPage, PeopleList, RuleRows, ScreenAnatomy, Sketch, SketchRows, type AnatomyPart } from "./patrones/kit";

const LATE = CLIENTS.filter((client) => client.rhythm !== "onTime");
const yearOf = (people: readonly DemoClient[]) => people.reduce((sum, client) => sum + client.perYear, 0);
const BARBERS = [...new Set(CLIENTS.map((client) => client.barber))].map((name) => ({ id: name, label: name, value: LATE.filter((client) => client.barber === name).length }));

function ClientPage({ client }: { client: DemoClient }) {
  return (
    <div className="flex flex-col gap-4">
      <PanelCard tone="warning">
        <PanelCardHead eyebrow="Sin venir" title={`${client.days} días`} lead={`Su barbero es ${client.barber}`} />
      </PanelCard>
      <PanelQuestion title="Qué deja al año">
        <p className="text-sm text-text-secondary">{money(client.perYear)}, si vuelve a su ritmo de siempre.</p>
      </PanelQuestion>
    </div>
  );
}

/** La cifra, la gráfica y el cajón que comparten: todo lo que se toca abre el mismo, con su recorte. */
function DetailDemo() {
  const [scope, setScope] = React.useState<{ barber: string | null } | null>(null);
  const [client, setClient] = React.useState<DemoClient | null>(null);
  const people = LATE.filter((item) => !scope?.barber || item.barber === scope.barber);
  const tabOf = (rhythm: Rhythm, label: string): DetailTab => {
    const list = people.filter((item) => item.rhythm === rhythm);
    return { id: rhythm, label, count: list.length, body: <PeopleList people={list} onOpen={setClient} /> };
  };
  const close = () => {
    setScope(null);
    setClient(null);
  };
  return (
    <DemoScreen>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <MetricCard label="Se están alejando" value={LATE.length} delta={12} deltaLabel="12 % más" deltaTone="negative" caption="frente al mes pasado" tone="negative" onOpen={() => setScope({ barber: null })} openLabel="Ver quiénes se están alejando" />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <BarList title="Con quién se cortaban" description="Toca un barbero" items={BARBERS} onItemClick={(id) => setScope({ barber: id })} />
        </div>
      </div>
      <DetailDrawer
        open={scope !== null}
        onClose={close}
        title="Se están alejando"
        description={scope?.barber ? `${scope.barber} · diciembre` : "Toda la barbería · diciembre"}
        hero={{
          eyebrow: "Pasaron su ritmo de siempre",
          value: `${people.length} clientes`,
          tone: "warning",
          trend: <DeltaPill value={12} label="12 % más" tone="negative" />,
          stats: [
            { label: "Dejan al año", value: money(yearOf(people)) },
            { label: "Promedio sin venir", value: `${Math.round(people.reduce((sum, item) => sum + item.days, 0) / Math.max(1, people.length))} días` },
          ],
        }}
        tabs={[tabOf("late", "Van tarde"), tabOf("lost", "Se perdieron")]}
        empty="Nadie se está alejando"
        subpage={client ? { title: client.name, onBack: () => setClient(null), content: <ClientPage client={client} /> } : null}
        destination={{ label: "Ver en Seguimiento", onSelect: () => toast("Abriría Seguimiento con el mismo barbero y periodo") }}
      />
    </DemoScreen>
  );
}

const PARTS: readonly AnatomyPart[] = [
  { id: "title", title: "Título y de dónde sale", text: "Lo mismo que decía la tarjeta, con su periodo y su recorte.", className: "col-span-12 h-12" },
  { id: "hero", title: "La cifra", text: "La misma que se tocó, hacia dónde va y de dos a cuatro números que la explican.", className: "col-span-12 h-24" },
  { id: "tabs", title: "Pestañas con conteo", text: "Una por parte. Las vacías no salen y con una sola no hay pestañas.", className: "col-span-12 h-10" },
  { id: "list", title: "Quiénes son", text: "Personas o casos. Tocar uno abre su página en el mismo cajón.", className: "col-span-12 h-28" },
  { id: "footer", title: "Un solo botón", text: "A la pantalla donde eso se trabaja, con los mismos filtros.", className: "col-span-12 h-11" },
];

const TRUTHS = [
  { name: "Siempre un cajón", text: "Tocar un dato no saca de la pantalla. Se mira, se cierra y se sigue donde se estaba." },
  { name: "Nunca un cajón sobre otro", text: "Lo que se abre desde una fila es una página del mismo cajón, con su flecha para volver." },
  { name: "Un solo botón al pie", text: "Va a la pantalla donde se trabaja. Si lo mismo vive en otra pantalla más, esa va en el menú «⋮» (moreDestinations). Dentro de una página del cajón no sale." },
  { name: "La cifra coincide", text: "Si la tarjeta dice 6, en el cajón hay 6. Salen del mismo cálculo." },
  { name: "Los filtros viajan", text: "Si se abrió desde Mateo en diciembre, Seguimiento abre con Mateo y diciembre." },
];

const panel = "absolute inset-y-2 right-2 w-3/5 rounded-xl border border-border/60 bg-surface p-3 shadow-premium";

const RULES: readonly DosCase[] = [
  {
    title: "El segundo nivel va dentro",
    bad: {
      note: "Un cajón encima de otro: hay que cerrar dos para volver.",
      node: (
        <Sketch className="h-72">
          <SketchRows count={5} />
          <div className={panel}><p className="text-sm font-semibold text-text-primary">Se están alejando</p></div>
          <div className="absolute inset-y-6 right-2 w-2/5 rounded-xl border border-border/60 bg-surface p-3 shadow-premium"><p className="text-sm font-semibold text-text-primary">Julián Mora</p></div>
        </Sketch>
      ),
    },
    good: {
      note: "El mismo cajón cambia de página y la flecha devuelve a la lista.",
      node: (
        <Sketch className="h-72">
          <SketchRows count={5} />
          <div className={panel}>
            <p className="text-xs text-text-muted">← Se están alejando</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">Julián Mora</p>
          </div>
        </Sketch>
      ),
    },
  },
  {
    title: "Un destino, no tres",
    bad: {
      note: "Tres botones iguales al pie: ninguno dice qué sigue.",
      node: (
        <Sketch>
          <SketchRows />
          <div className="flex justify-end gap-2"><Button size="sm">Ver lista</Button><Button size="sm">Exportar</Button><Button size="sm">Seguimiento</Button></div>
        </Sketch>
      ),
    },
    good: {
      note: "Uno, con el nombre de la pantalla a la que lleva.",
      node: (
        <Sketch>
          <SketchRows />
          <div className="flex justify-end"><Button size="sm" variant="outline">Ver en Seguimiento</Button></div>
        </Sketch>
      ),
    },
  },
];

const CODE = `const [detalle, setDetalle] = useState<Detalle | null>(null);
const [cliente, setCliente] = useState<Cliente | null>(null);

<MetricCard label="Se están alejando" value={27} onOpen={() => setDetalle({ barbero: null })} openLabel="Ver quiénes" />

<DetailDrawer
  open={detalle !== null}
  onClose={cerrar}
  title="Se están alejando"
  description="Toda la barbería · diciembre"
  hero={{ eyebrow: "Pasaron su ritmo", value: "27 clientes", trend: <DeltaPill value={12} tone="negative" />, stats }}
  tabs={[
    { id: "tarde", label: "Van tarde", count: tarde.length, body: <Personas items={tarde} onOpen={setCliente} /> },
    { id: "perdidos", label: "Se perdieron", count: perdidos.length, body: <Personas items={perdidos} onOpen={setCliente} /> },
  ]}
  empty="Nadie se está alejando"
  subpage={cliente && { title: cliente.name, onBack: () => setCliente(null), content: <Cliente id={cliente.id} /> }}
  destination={{ label: "Ver en Seguimiento", onSelect: () => navigate(\`/clientes/seguimiento?\${filtros}\`) }}
/>

// Si el caso se resuelve ahí mismo, el pie lleva sus salidas en orden
<DetailDrawer … actions={<ActionFooter actions={[agendar, escribir, dejarParaLuego, noInsistir]} />} />`;

const BRIEF =
  "Del dato al detalle en Vaho: tocar una cifra (MetricCard onOpen) o una gráfica (onItemClick, onSliceClick, useChartClick) abre DetailDrawer de @/components/blocks. hero = la misma cifra, su tendencia y 2 a 4 stats; tabs = una por parte, con count (las vacías no salen); body = ListItem de personas o casos; subpage = lo que se abre desde una fila, en el mismo cajón; destination = un único botón a la pantalla donde se trabaja, con los mismos filtros; los demás sitios van en moreDestinations (menú «⋮»). Si el caso se resuelve ahí mismo, actions lleva un ActionFooter con las salidas en orden. Nunca un cajón sobre otro y nunca navegar directo desde la gráfica.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "en-vivo", title: "Tócalo", lead: "Toca la cifra o un barbero. En el cajón, abre una persona y vuelve.", content: <DetailDemo /> },
      { id: "anatomia", title: "De qué se compone el cajón", content: <ScreenAnatomy parts={PARTS} label="Partes del cajón" /> },
      { id: "principios", title: "Lo que siempre se cumple", content: <RuleRows rows={TRUTHS} /> },
    ],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-detalle", title: "Una cifra y su cajón", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** Tocar una cifra o una gráfica abre su detalle en un cajón, y desde ahí se va a donde se trabaja. */
export function DetallePage() {
  return <PatternPage title="Del dato al detalle" lead="Tocar una cifra o una gráfica abre lo que hay detrás, sin salir de la pantalla." pieces="DetailDrawer · MetricCard" brief={BRIEF} groups={GROUPS} link={{ href: "#/components/detail-drawer", label: "Ficha de DetailDrawer" }} />;
}
