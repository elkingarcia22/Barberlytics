import * as React from "react";
import { BarList, CompositionDonut, MetricCard, SparklineChart } from "@/components/charts";
import { InfoCard } from "@/components/layout";
import { AppliedFilter } from "@/components/filters";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../components/CodeBlock";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { CLIENTS, RHYTHM_LABEL, type Rhythm } from "./patrones/data";
import { DemoScreen, PatternPage, PeopleList, RuleRows, ScreenAnatomy, Sketch, type AnatomyPart } from "./patrones/kit";

const PARTS: readonly AnatomyPart[] = [
  { id: "scope", title: "Alcance", text: "Periodo, sede y barbero. Manda sobre todo lo de abajo.", className: "col-span-12 h-11" },
  { id: "m1", title: "Cifras", text: "Tres o cuatro. Responden «¿vamos bien?» antes de bajar.", className: "col-span-12 h-16" },
  { id: "main", title: "La gráfica principal", text: "Ocho columnas para lo que cambia con el tiempo.", className: "col-span-8 h-32" },
  { id: "side", title: "Su vecina", text: "Cuatro columnas y otra forma: un reparto, un ranking.", className: "col-span-4 h-32" },
  { id: "rest", title: "El detalle por grupo", text: "Filas que suman doce: 7 + 5, 6 + 6 o 4 + 4 + 4.", className: "col-span-12 h-20" },
];

const SPANS = {
  "12": ["lg:col-span-12"],
  "8+4": ["lg:col-span-8", "lg:col-span-4"],
  "7+5": ["lg:col-span-7", "lg:col-span-5"],
  "6+6": ["lg:col-span-6", "lg:col-span-6"],
  "4+4+4": ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
} as const;
type SpanId = keyof typeof SPANS;
const SPAN_OPTIONS = (Object.keys(SPANS) as SpanId[]).map((value) => ({ value, label: value }));

const WEEKS = [62, 58, 71, 69, 78, 74, 83, 88].map((value, index) => ({ label: `Semana ${index + 1}`, value }));
const SERVICES = [
  { id: "clasico", label: "Corte clásico", value: 142 },
  { id: "barba", label: "Corte y barba", value: 98 },
  { id: "fade", label: "Fade", value: 67 },
  { id: "afeitado", label: "Afeitado", value: 24 },
];

function VisitsTile() {
  return (
    <InfoCard title="Visitas por semana" description="De 62 a 88 en dos meses" className="h-full">
      <SparklineChart data={WEEKS} height={150} trend="positive" ariaLabel="Visitas por semana, de 62 a 88" />
    </InfoCard>
  );
}
function ServicesTile() {
  return <BarList title="Servicios más pedidos" items={SERVICES} className="h-full" />;
}
function SourceTile() {
  return (
    <CompositionDonut
      title="Cómo reservaron"
      slices={[
        { id: "online", label: "En línea", value: 186 },
        { id: "phone", label: "Por teléfono", value: 94 },
        { id: "walk", label: "Sin cita", value: 51 },
      ]}
    />
  );
}
const TILES = [VisitsTile, ServicesTile, SourceTile] as const;

function GridDemo() {
  const [span, setSpan] = React.useState<SpanId>("8+4");
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl options={SPAN_OPTIONS} value={span} onChange={(value) => setSpan(value as SpanId)} ariaLabel="Reparto de la fila" />
      <DemoScreen>
        <div className="grid gap-4 lg:grid-cols-12">
          {SPANS[span].map((className, index) => {
            const Tile = TILES[index];
            return (
              <div key={index} className={cn("min-w-0", className)}>
                <Tile />
              </div>
            );
          })}
        </div>
      </DemoScreen>
    </div>
  );
}

function FiguresDemo() {
  return (
    <DemoScreen>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Clientes al día" value="64 %" delta={6} deltaLabel="+6 puntos" deltaTone="positive" caption="frente al mes pasado" tone="positive" />
        <MetricCard label="Van tarde" value="27" delta={12} deltaLabel="12 % más" deltaTone="negative" caption="frente al mes pasado" tone="negative" />
        <MetricCard label="Visitas del mes" value="331" caption="lo normal para diciembre" />
      </div>
    </DemoScreen>
  );
}

const RHYTHMS: readonly Rhythm[] = ["onTime", "late", "lost"];
const countOf = (rhythm: Rhythm) => CLIENTS.filter((client) => client.rhythm === rhythm).length;

/** La gráfica que filtra: tocar una parte deja solo esa; tocarla otra vez, la quita. */
function FilteringChartDemo() {
  const [rhythm, setRhythm] = React.useState<Rhythm | null>(null);
  const toggle = (id: string) => setRhythm((current) => (current === id ? null : (id as Rhythm)));
  const people = CLIENTS.filter((client) => !rhythm || client.rhythm === rhythm);
  return (
    <DemoScreen>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <CompositionDonut
            title="Cómo está la clientela"
            description="Toca una parte"
            center={{ value: people.length, label: rhythm ? RHYTHM_LABEL[rhythm].toLowerCase() : "clientes" }}
            slices={RHYTHMS.map((id) => ({ id, label: RHYTHM_LABEL[id], value: countOf(id), tone: id === "onTime" ? "positive" : id === "late" ? "warning" : "negative" }))}
            onSliceClick={toggle}
          />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <InfoCard title="Quiénes son" actions={rhythm ? <AppliedFilter label="Ritmo" value={RHYTHM_LABEL[rhythm]} onRemove={() => setRhythm(null)} /> : undefined}>
            <PeopleList people={people.slice(0, 4)} />
          </InfoCard>
        </div>
      </div>
    </DemoScreen>
  );
}

const SHAPES = [
  { name: "Cambia con el tiempo", text: "Línea o área. Si es solo la tendencia, una mini gráfica dentro de la cifra." },
  { name: "Quién va primero", text: "Barras horizontales con el nombre completo." },
  { name: "Partes de un total", text: "Anillo, con cinco partes como mucho. Con más, barras." },
  { name: "Dos dimensiones a la vez", text: "Mapa de calor: día por hora, estrellas por mes." },
  { name: "Un solo número", text: "MetricCard. Una gráfica de un dato no dice más que el dato." },
];

const RULES: readonly DosCase[] = [
  {
    title: "Cada vecina, otra forma",
    bad: {
      note: "Dos rankings iguales: parecen la misma gráfica.",
      node: (
        <div className="grid w-[640px] grid-cols-2 gap-4">
          <BarList title="Servicios" items={SERVICES.slice(0, 3)} />
          <BarList title="Días con más visitas" items={[{ id: "s", label: "Sábado", value: 96 }, { id: "v", label: "Viernes", value: 82 }, { id: "j", label: "Jueves", value: 51 }]} />
        </div>
      ),
    },
    good: {
      note: "El ranking queda en barras; el reparto, en un anillo.",
      node: (
        <div className="grid w-[640px] grid-cols-2 gap-4">
          <BarList title="Servicios" items={SERVICES.slice(0, 3)} />
          <SourceTile />
        </div>
      ),
    },
  },
  {
    title: "El tono dice si va bien o mal",
    bad: {
      note: "Un color por tarjeta para adornar: el rojo ya no avisa de nada.",
      node: (
        <div className="grid w-[640px] grid-cols-3 gap-3">
          <MetricCard label="Visitas" value="331" tone="negative" />
          <MetricCard label="Servicios" value="12" tone="warning" />
          <MetricCard label="Barberos" value="5" tone="positive" />
        </div>
      ),
    },
    good: {
      note: "Neutras casi todas; con color, solo la que pide mirar.",
      node: (
        <div className="grid w-[640px] grid-cols-3 gap-3">
          <MetricCard label="Visitas" value="331" />
          <MetricCard label="Van tarde" value="27" tone="negative" />
          <MetricCard label="Barberos" value="5" />
        </div>
      ),
    },
  },
  {
    title: "Una tarjeta, un mensaje",
    bad: {
      note: "Tarjetas dentro de una tarjeta: cuatro bordes para dos datos.",
      node: (
        <Sketch>
          <p className="text-sm font-semibold text-text-primary">Clientela</p>
          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="Al día" value="64 %" />
            <MetricCard label="Tarde" value="27" />
          </div>
        </Sketch>
      ),
    },
    good: {
      note: "Los datos van sueltos dentro de la tarjeta.",
      node: (
        <Sketch>
          <p className="text-sm font-semibold text-text-primary">Clientela</p>
          <dl className="grid grid-cols-2 gap-3">
            {[["Al día", "64 %"], ["Van tarde", "27"]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-text-muted">{label}</dt>
                <dd className="text-2xl font-bold tabular-nums text-text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </Sketch>
      ),
    },
  },
];

const CODE = `// Cifras primero; luego filas que suman 12 en pantallas grandes
<MetricRow
  label="Cómo va la clientela"
  loading={query.isPending}
  items={[
    { label: "Van tarde", value: "27", tone: "negative", onOpen: () => setDetalle("tarde"), openLabel: "Ver quiénes van tarde" },
    { label: "Volvieron", value: "38", tone: "positive" },
  ]}
/>

<DashboardSection title="Qué piden" description="Los servicios y por dónde llegan">
  <DashboardGrid>
    <div className="min-w-0 lg:col-span-8"><ChartCard title="Visitas por semana" option={…} /></div>
    <div className="min-w-0 lg:col-span-4"><CompositionDonut title="Cómo reservaron" slices={…} /></div>
  </DashboardGrid>
</DashboardSection>

// La gráfica que filtra: tocar pone el filtro, tocar otra vez lo quita
<CompositionDonut slices={…} onSliceClick={(id) => url.set("ritmo", id === ritmo ? null : id)} />`;

const BRIEF =
  "Tablero en Vaho: FilterBar de alcance, 3 o 4 cifras en MetricRow y grupos en DashboardSection con DashboardGrid, de 12 columnas en lg (12 · 8+4 · 7+5 · 6+6 · 4+4+4); en el celular todo a una columna. Vecinas con formas distintas: tiempo = línea o área, ranking = BarList, reparto = CompositionDonut (hasta 5 partes), dos dimensiones = HeatmapMatrix. Gráficas en ChartCard, datos en InfoCard, nunca tarjeta dentro de tarjeta. El tono de una cifra dice si va bien o mal; si no, neutra. Tocar una cifra o una gráfica abre DetailDrawer; si la gráfica filtra el tablero, tocar otra vez quita el filtro y el filtro se ve como AppliedFilter.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "anatomia", title: "De qué se compone", lead: "De arriba abajo: de qué se habla, cómo va y por qué.", content: <ScreenAnatomy parts={PARTS} label="Partes del tablero" /> },
      { id: "reticula", title: "La retícula", lead: "Doce columnas en pantalla grande, una en el celular. Elige un reparto.", content: <GridDemo /> },
      { id: "cifras", title: "Las cifras", lead: "El color dice si el número es bueno o malo. Si no es ni lo uno ni lo otro, va neutra.", content: <FiguresDemo /> },
      { id: "filtra", title: "La gráfica que filtra", lead: "Tocar una parte deja solo esa. Tocarla otra vez, o quitar el chip, vuelve a todo.", content: <FilteringChartDemo /> },
      { id: "formas", title: "Qué forma para qué pregunta", content: <RuleRows rows={SHAPES} /> },
    ],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-tablero", title: "Un tablero", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** Cómo se arma un tablero: las cifras, la retícula de doce columnas y la gráfica que filtra. */
export function TablerosPage() {
  return <PatternPage title="Tableros y cifras" lead="Qué va arriba, cómo se reparte la retícula y qué forma tiene cada gráfica." pieces="MetricRow · DashboardSection · ChartCard" brief={BRIEF} groups={GROUPS} link={{ href: "#/guides/detalle", label: "Del dato al detalle" }} />;
}
