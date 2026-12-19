import * as React from "react";
import { Button } from "@/components/ui/button";
import { DataListViews } from "@/components/blocks";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { ThemaTabs } from "@/components/navigation";
import { SegmentedControl } from "@/components/selection";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { CodeBlock } from "../../components/CodeBlock";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { DecisionPicker, type DecisionItem } from "./DecisionPicker";
import { BARBER_OPTIONS, CLIENTS } from "./patrones/data";
import { Code, DemoScreen, PatternPage, PeopleList, RuleRows, ScreenAnatomy, Sketch, SketchRows, type AnatomyPart } from "./patrones/kit";

const PAGE_TABS = [
  { id: "seguimiento", label: "Seguimiento" },
  { id: "lista", label: "Lista" },
  { id: "metricas", label: "Métricas" },
];
const PANEL_TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "visitas", label: "Visitas", count: 14 },
];
const TABLE_VIEWS = [
  { id: "hacer", label: "Por hacer", count: 6 },
  { id: "resultados", label: "Resultados", count: 28 },
];
const LENSES = [
  { value: "clientes", label: "Clientes" },
  { value: "dinero", label: "Dinero" },
];

function PageTabs() {
  const [tab, setTab] = React.useState("seguimiento");
  return <ThemaTabs variant="page" tabs={PAGE_TABS} activeTabId={tab} onTabChange={setTab} className="mb-0" />;
}
function PanelTabs() {
  const [tab, setTab] = React.useState("resumen");
  return <ThemaTabs tabs={PANEL_TABS} activeTabId={tab} onTabChange={setTab} className="mb-0" />;
}
function TableViews() {
  const [view, setView] = React.useState("hacer");
  return <DataListViews views={TABLE_VIEWS} value={view} onChange={setView} label="Vistas" />;
}
function ChartLens() {
  const [lens, setLens] = React.useState("clientes");
  return <SegmentedControl size="sm" options={LENSES} value={lens} onChange={setLens} ariaLabel="Qué se mide" />;
}

const DECISIONS: readonly DecisionItem[] = [
  { id: "page", when: "Cambia toda la pantalla del módulo", use: "Pestañas de página, una ruta por pestaña.", href: "#/components/thema-tabs", preview: <PageTabs /> },
  { id: "panel", when: "Cambia lo que muestra un panel o un cajón", use: "Pestañas de vista, con su conteo.", href: "#/components/thema-tabs", preview: <PanelTabs /> },
  { id: "table", when: "Es la misma tabla con otro recorte", use: "Las vistas de la tabla, en su cabecera.", href: "#/components/data-list-block", preview: <TableViews /> },
  { id: "chart", when: "Es la misma gráfica con otra medida", use: "Un segmentado pequeño en la cabecera de la gráfica.", href: "#/components/segmented-control", preview: <ChartLens /> },
  {
    id: "record",
    when: "Se abre un registro de la lista",
    use: "Un cajón, no otra pestaña.",
    href: "#/guides/detalle",
    preview: (
      <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface p-3 shadow-premium">
        <PanelCard>
          <PanelCardHead eyebrow="Va tarde" title="Julián Mora" lead="47 días sin venir; su ritmo es de 25" />
        </PanelCard>
      </div>
    ),
  },
];

const PARTS: readonly AnatomyPart[] = [
  { id: "crumbs", title: "Migas", text: "Dónde estás. Las pone el marco de la app.", className: "col-span-12 h-8" },
  { id: "title", title: "Título y descripción", text: "El nombre del módulo y una línea. No cambian con la pestaña.", className: "col-span-8 h-14" },
  { id: "actions", title: "Acciones", text: "Lo que se crea o configura del módulo entero.", className: "col-span-4 h-14" },
  { id: "tabs", title: "Pestañas de página", text: "De dos a cinco. La primera es lo que se hace cada día.", className: "col-span-12 h-11" },
  { id: "content", title: "La pestaña", text: "Una sola tarea. Dentro, a lo sumo un segmentado; nunca otra tira de pestañas.", className: "col-span-12 h-40" },
];

/** Un módulo en pequeño: la dirección cambia con lo que se toca y el barbero elegido pasa de una pestaña a otra. */
function ModuleDemo() {
  const [tab, setTab] = React.useState("lista");
  const [barber, setBarber] = React.useState<string | null>(null);
  const url = `barberlytics.com/clientes${tab === "seguimiento" ? "" : `/${tab}`}${barber ? `?barbero=${barber.split(" ")[0].toLowerCase()}` : ""}`;
  const people = CLIENTS.filter((client) => !barber || client.barber === barber).filter((client) => tab !== "seguimiento" || client.rhythm !== "onTime");
  return (
    <DemoScreen url={url}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-bold tracking-tight text-text-primary">Clientes</p>
          <p className="text-sm text-text-secondary">Quién viene, quién va tarde y a quién llamar.</p>
        </div>
        <Button size="sm">Nuevo cliente</Button>
      </div>
      <ThemaTabs variant="page" tabs={PAGE_TABS} activeTabId={tab} onTabChange={setTab} className="mb-0" />
      <div className="w-full max-w-60">
        <SingleSelect options={[{ value: "todos", label: "Todos los barberos" }, ...BARBER_OPTIONS]} value={barber ?? "todos"} onValueChange={(value) => setBarber(value && value !== "todos" ? value : null)} aria-label="Barbero" />
      </div>
      {tab === "metricas" ? (
        <PanelCard>
          <PanelCardHead eyebrow={barber ?? "Toda la barbería"} title={`${people.filter((client) => client.rhythm === "onTime").length} de ${people.length} al día`} lead="El barbero elegido vino contigo desde la otra pestaña" />
        </PanelCard>
      ) : (
        <PeopleList people={people.slice(0, 4)} />
      )}
    </DemoScreen>
  );
}

const URL_NAMES = [
  { name: <Code>desde · hasta</Code>, text: "El periodo, como fecha." },
  { name: <Code>barbero · sede · servicio</Code>, text: "Los filtros que comparten los módulos. Con el mismo nombre, un enlace los lleva de uno a otro." },
  { name: <Code>vista</Code>, text: "Cuál recorte de la tabla está puesto." },
  { name: <Code>ver · caso</Code>, text: "El registro abierto en un cajón. Al cerrarlo se quita." },
  { name: "El valor de siempre", text: "No se escribe. Una dirección corta es la pantalla tal como abre." },
];

const RULES: readonly DosCase[] = [
  {
    title: "Una sola tira de pestañas",
    bad: {
      note: "Pestañas dentro de pestañas: no se sabe cuál manda.",
      node: (
        <Sketch>
          <ThemaTabs variant="page" tabs={PAGE_TABS} activeTabId="metricas" onTabChange={() => undefined} className="mb-0" />
          <ThemaTabs tabs={PANEL_TABS} activeTabId="resumen" onTabChange={() => undefined} className="mb-0" />
          <SketchRows />
        </Sketch>
      ),
    },
    good: {
      note: "Dentro de la pestaña, un segmentado pequeño en la tarjeta que cambia.",
      node: (
        <Sketch>
          <ThemaTabs variant="page" tabs={PAGE_TABS} activeTabId="metricas" onTabChange={() => undefined} className="mb-0" />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-text-primary">Clientela por mes</span>
            <SegmentedControl size="sm" options={LENSES} value="clientes" ariaLabel="Qué se mide" />
          </div>
          <SketchRows />
        </Sketch>
      ),
    },
  },
  {
    title: "El registro no es una pestaña",
    bad: {
      note: "Una pestaña por cliente abierto: la tira crece y tapa el módulo.",
      node: (
        <Sketch>
          <ThemaTabs variant="page" tabs={[PAGE_TABS[1], { id: "a", label: "Andrés" }, { id: "j", label: "Julián" }]} activeTabId="j" onTabChange={() => undefined} className="mb-0" />
          <SketchRows />
        </Sketch>
      ),
    },
    good: {
      note: "Se abre en un cajón sobre la lista; la pestaña no cambia.",
      node: (
        <Sketch>
          <ThemaTabs variant="page" tabs={PAGE_TABS} activeTabId="lista" onTabChange={() => undefined} className="mb-0" />
          <SketchRows count={4} />
          <div className="absolute inset-y-2 right-2 w-1/2 rounded-xl border border-border/60 bg-surface p-3 shadow-premium">
            <PanelCard>
              <PanelCardHead eyebrow="Va tarde" title="Julián Mora" />
            </PanelCard>
          </div>
        </Sketch>
      ),
    },
  },
];

const CODE = `// Una ruta por pestaña; lo demás va en la dirección con useUrlState
const url = useUrlState({ vista: "hacer" });          // el valor por defecto no se escribe
const barbero = url.get("barbero");

<ModuleShell
  breadcrumbs={["Clientes"]}
  title="Clientes"
  description="Quién viene y a quién llamar"
  tabs={TABS}
  tab={tab}
  onTabChange={(id) => navigate({ pathname: RUTAS[id], search: filtrosComunes })}
  forbidden={puede ? undefined : "Esto lo ve quien administra la barbería"}
>
  <Pantalla />
</ModuleShell>

// Cambia un filtro y cierra el registro abierto, en un solo paso
url.setMany({ barbero: "mateo", ver: null });`;

const BRIEF =
  "Módulo en Vaho: ModuleShell de @/components/blocks (breadcrumbs, title, description, tabs, tab, onTabChange, forbidden) con una ruta por pestaña (2 a 5); arriba de la pantalla, las cifras en MetricRow y, si la lista se reparte en grupos, FilterTiles encima. Dentro de una pestaña no hay otra tira: vistas de una tabla = DataListBlock views; panel o cajón = ThemaTabs view con count; lente de una gráfica = SegmentedControl sm en la cabecera de la gráfica; abrir un registro = cajón con ?ver=. Todo lo que cambia lo que se ve va en la URL con useUrlState, en español y corto (desde, hasta, barbero, sede, vista, ver, caso), sin escribir el valor por defecto. Los filtros comunes pasan de una pestaña a otra.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "cual-usar", title: "Qué control para cada cambio", lead: "Depende de cuánto cambia en la pantalla.", content: <DecisionPicker items={DECISIONS} label="Qué cambia" /> },
      { id: "en-vivo", title: "Un módulo en vivo", lead: "Elige un barbero y cambia de pestaña. Fíjate en la dirección: guarda lo que se ve y lo lleva contigo.", content: <ModuleDemo /> },
      { id: "anatomia", title: "De qué se compone", content: <ScreenAnatomy parts={PARTS} label="Partes del módulo" /> },
    ],
  },
  {
    id: "direccion",
    label: "La dirección",
    sections: [{ id: "nombres", title: "Nombres en la dirección", lead: "Los mismos en todo el producto. Así una vista se comparte con un enlace y «atrás» funciona.", content: <RuleRows rows={URL_NAMES} /> }],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-modulo", title: "Pestañas y dirección", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** Cómo se parte un módulo en pestañas, qué control cambia cada cosa y qué se guarda en la dirección. */
export function ModuloPage() {
  return <PatternPage title="Módulo y sus pestañas" lead="Cómo se reparte un módulo y qué control cambia cada cosa." pieces="ModuleShell · MetricRow · useUrlState" brief={BRIEF} groups={GROUPS} link={{ href: "#/components/module-shell", label: "Ficha de ModuleShell" }} />;
}
