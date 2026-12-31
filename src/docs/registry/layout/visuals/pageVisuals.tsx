import * as React from "react";
import { Header, PageShell } from "@/components/layout";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@/components/layout/Resizable";
import { Heading, Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { DemoButton, ShellFrame } from "../layoutDemo";
import { MOLD_HISTORY, Miniature, Pinned } from "./shared";

/** Las fichas de la página (PageShell), la cabecera clásica (Header) y los paneles que se reparten (Resizable). */

/* ── PageShell ─────────────────────────────────────────────────────────────────────────── */

type Width = "narrow" | "normal" | "wide" | "full";

const WIDTH_PX: Record<Width, string> = { narrow: "720 px", normal: "1140 px", wide: "1600 px", full: "sin límite" };

const SERVICES = ["Corte clásico · 45 min · $ 45.000", "Degradado · 50 min · $ 50.000", "Barba · 30 min · $ 30.000", "Corte + barba · 70 min · $ 68.000"] as const;

function PageContent({ width }: { width: Width }) {
  return (
    <>
      <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-center text-xs font-medium text-primary">maxWidth="{width}" · {WIDTH_PX[width]}</div>
      <div className="flex flex-col gap-1">
        <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide">Catálogo</Text>
        <p className="text-2xl font-bold text-text-primary">Servicios</p>
      </div>
      <div className="rounded-2xl border border-border/60 bg-surface shadow-card">
        {SERVICES.map((line) => <p key={line} className="border-b border-border/60 px-4 py-3 text-sm text-text-secondary last:border-b-0">{line}</p>)}
      </div>
    </>
  );
}

function Page({ width, height = 420 }: { width: Width; height?: number }) {
  return (
    <ShellFrame height={height}>
      <PageShell maxWidth={width} className="h-full">
        <PageContent width={width} />
      </PageShell>
    </ShellFrame>
  );
}

const PAGE_MINI = { width: 1700, height: 520, scale: 0.15 } as const;

export const pageShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Anchos",
    lead: "Los tres anchos del sistema y el lienzo entero. La guía azul es la columna. Toca uno.",
    items: [
      { id: "normal", label: "normal", note: "1140 px: la mayoría de las pantallas.", code: '<PageShell maxWidth="normal">', render: () => <Miniature {...PAGE_MINI}><Page width="normal" height={520} /></Miniature> },
      { id: "narrow", label: "narrow", note: "720 px: formularios y asistentes, que se leen de arriba abajo.", code: '<PageShell maxWidth="narrow">', render: () => <Miniature {...PAGE_MINI}><Page width="narrow" height={520} /></Miniature> },
      { id: "wide", label: "wide", note: "1600 px: tableros y tablas densas.", code: '<PageShell maxWidth="wide">', render: () => <Miniature {...PAGE_MINI}><Page width="wide" height={520} /></Miniature> },
      { id: "full", label: "full", note: "Sin límite: lienzos como el calendario.", code: '<PageShell maxWidth="full">', render: () => <Miniature {...PAGE_MINI}><Page width="full" height={520} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Un <main> que hace su propio scroll, con el padding de página y la columna centrada.",
    render: () => (
      <Pinned pins={[{ left: "2%", top: "4%" }, { left: "10%", top: "30%" }, { left: "50%", top: "8%" }, { left: "50%", top: "40%" }]}>
        <Miniature width={1000} height={420} scale={0.5}><Page width="narrow" /></Miniature>
      </Pinned>
    ),
    marks: [
      "El <main>: flex-1 y overflow-y-auto, el único scroll vertical de la vista.",
      "El padding de página (`p-page`), que sigue a la densidad elegida.",
      "La columna con su ancho máximo, centrada con mx-auto.",
      "Las secciones, separadas por el token `space-section`.",
    ],
  },
  rules: [
    {
      title: "El ancho, por nombre",
      bad: { note: "Un max-w propio: esta pantalla queda descuadrada frente a las demás.", render: () => <Miniature {...RULE_MINI}><OwnWidthPage /></Miniature> },
      good: { note: "maxWidth=\"narrow\": la columna se centra como en todas.", render: () => <Miniature {...RULE_MINI}><Page width="narrow" height={520} /></Miniature> },
    },
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "Toda la página metida en una tarjeta, y la lista en otra.", render: () => <Miniature {...RULE_MINI}><BoxedPage /></Miniature> },
      good: { note: "La página no dibuja marco: lo pone la lista.", render: () => <Miniature {...RULE_MINI}><Page width="narrow" height={520} /></Miniature> },
    },
  ],
  inAction: { lead: "La misma pantalla de Servicios con cada ancho: el límite se nota cuando el marco es más ancho que la columna.", hint: "Cambia el ancho", render: () => <PageScene /> },
  checks: [
    { id: "one-main", title: "Un solo <main>", detail: "PageShell ya lo es: no metas otro dentro.", code: "<PageShell>…</PageShell>" },
    { id: "width", title: "Ancho por nombre", detail: "Usa narrow, normal o wide; nunca un max-w propio de página.", code: 'maxWidth="narrow"' },
    { id: "scroll", title: "Un solo scroll", detail: "Que nada más dentro haga scroll vertical de página.", code: "overflow-y-auto" },
    { id: "header", title: "Empieza por su título", detail: "La primera sección es el PageHeader con el h1.", code: "<PageHeader title=\"Servicios\" />" },
    { id: "reflow", title: "Sin scroll lateral a 320 px", detail: "El contenido se recoloca; nada se sale del ancho.", code: "resize_window 320" },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Se recorre con el teclado", body: "Si se desborda y no tiene nada enfocable dentro, entra en el orden de Tab." }, { date: "22 sep 2026", title: "Anchos del sistema", body: "narrow, normal y wide se suman a los anchos de compatibilidad; el aire entre secciones sale del token." }, { date: "20 sep 2026", title: "Nace PageShell", body: "El <main> con scroll propio y columna centrada." }],
};

const WIDTHS: readonly Width[] = ["narrow", "normal", "wide", "full"];

function PageScene() {
  const [width, setWidth] = React.useState<Width>("normal");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {WIDTHS.map((item) => <DemoButton key={item} active={item === width} onClick={() => setWidth(item)}>{item}</DemoButton>)}
      </div>
      <Page width={width} height={360} />
    </div>
  );
}

/* ── Header ────────────────────────────────────────────────────────────────────────────── */

const HEADER_MINI = { width: 960, height: 80, scale: 0.3 } as const;

function HeaderBox({ children }: { children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-xl border border-border/60 bg-surface">{children}</div>;
}

export const headerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La franja de 80 px de un shell clásico. Toca una.",
    items: [
      { id: "title", label: "Solo título", note: "Sin migas, el título ocupa la altura entera.", code: '<Header title="Clientes" />', render: () => <Miniature {...HEADER_MINI}><HeaderBox><Header title="Clientes" /></HeaderBox></Miniature> },
      { id: "description", label: "Con descripción", note: "Una línea bajo el título que dice qué hay.", code: '<Header title="Clientes" description="1.284 activos · 38 hoy" />', render: () => <Miniature {...HEADER_MINI}><HeaderBox><Header title="Clientes" description="1.284 activos · 38 hoy" /></HeaderBox></Miniature> },
      { id: "crumbs", label: "Con migas", note: "`breadcrumbs`: el último se marca como actual.", code: '<Header title="Servicios" breadcrumbs={["Catálogo", "Servicios"]} />', render: () => <Miniature {...HEADER_MINI}><HeaderBox><Header title="Servicios" description="12 en el catálogo" breadcrumbs={["Catálogo", "Servicios"]} /></HeaderBox></Miniature> },
    ],
  },
  anatomy: {
    lead: "Identidad a la izquierda y, a la derecha, el buscador y la campana de muestra.",
    render: () => (
      <Pinned pins={[{ left: "6%", top: "22%" }, { left: "6%", top: "52%" }, { left: "6%", top: "80%" }, { left: "72%", top: "50%" }, { left: "95%", top: "50%" }]}>
        <Miniature width={960} height={80} scale={0.64}><HeaderBox><Header title="Servicios" description="12 en el catálogo" breadcrumbs={["Catálogo", "Servicios"]} /></HeaderBox></Miniature>
      </Pinned>
    ),
    marks: ["Las migas (Breadcrumbs), solo si se pasan.", "El título: es el <h1> de la pantalla.", "La descripción, en una línea.", "El buscador: una muestra, no un campo de verdad.", "Las notificaciones, con su punto."],
  },
  rules: [
    {
      title: "Un h1 por pantalla",
      bad: { note: "«Clientes» en la cabecera y otra vez como título de la página.", render: () => <HeaderOverPage repeated /> },
      good: { note: "La cabecera es el h1; la página empieza por su sección.", render: () => <HeaderOverPage repeated={false} /> },
    },
    {
      title: "Descripción de una línea",
      bad: { note: "Un párrafo bajo el título se corta y empuja la franja.", render: () => <Miniature {...HEADER_RULE}><HeaderBox><Header title="Clientes" description="Aquí están todos los clientes que han venido a cualquiera de las sucursales desde que abrió la barbería" /></HeaderBox></Miniature> },
      good: { note: "Lo que hay, con cifras.", render: () => <Miniature {...HEADER_RULE}><HeaderBox><Header title="Clientes" description="1.284 activos · 38 hoy" /></HeaderBox></Miniature> },
    },
    {
      title: "Migas solo si hay camino",
      bad: { note: "Una miga que repite el título no lleva a ninguna parte.", render: () => <Miniature {...HEADER_RULE}><HeaderBox><Header title="Clientes" description="1.284 activos" breadcrumbs={["Clientes"]} /></HeaderBox></Miniature> },
      good: { note: "Sin migas en una raíz; con ellas, el camino real.", render: () => <Miniature {...HEADER_RULE}><HeaderBox><Header title="Servicios" description="12 en el catálogo" breadcrumbs={["Catálogo", "Servicios"]} /></HeaderBox></Miniature> },
    },
  ],
  inAction: { lead: "Una sola fuente para la cabecera: la sección elegida le da título, descripción y migas.", hint: "Cambia de sección", render: () => <HeaderScene /> },
  checks: [
    { id: "h1", title: "Un h1 por pantalla", detail: "El título del Header es el h1: no pongas otro en la página.", code: '<Header title="Clientes" />' },
    { id: "source", title: "De la navegación", detail: "Título, descripción y migas salen de la misma entrada que marca el menú.", code: "title={item.label}" },
    { id: "shell", title: "No con AppHeader", detail: "Pertenecen a shells distintos: el AdminShell usa AppHeader.", code: "<AdminShell>…</AdminShell>" },
    { id: "mock", title: "Buscador de muestra", detail: "Lo de la derecha es decorativo: no lo uses como búsqueda real.", code: "<GlobalSearch />" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Cabe en el teléfono", body: "El margen es el de la pantalla y el campo de búsqueda solo sale en escritorio." }, { date: "20 sep 2026", title: "Nace Header", body: "La cabecera del shell clásico, con migas, título y descripción." }],
};

const SECTIONS = [
  { id: "clientes", title: "Clientes", description: "1.284 activos · 38 hoy", breadcrumbs: ["Atender", "Clientes"] },
  { id: "servicios", title: "Servicios", description: "12 en el catálogo", breadcrumbs: ["Catálogo", "Servicios"] },
  { id: "nomina", title: "Nómina", description: "Semana del 9 al 15 de diciembre", breadcrumbs: ["Dinero", "Nómina"] },
] as const;

function HeaderScene() {
  const [id, setId] = React.useState<string>(SECTIONS[0].id);
  const section = SECTIONS.find((item) => item.id === id) ?? SECTIONS[0];
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((item) => <DemoButton key={item.id} active={item.id === id} onClick={() => setId(item.id)}>{item.title}</DemoButton>)}
      </div>
      <div className="w-full overflow-x-auto">
        <div className="min-w-[760px]"><HeaderBox><Header title={section.title} description={section.description} breadcrumbs={[...section.breadcrumbs]} /></HeaderBox></div>
      </div>
    </div>
  );
}

/* ── Resizable ─────────────────────────────────────────────────────────────────────────── */

const CLIENTS = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres"] as const;

function ClientList({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={cn("flex h-full flex-col gap-1 overflow-auto text-sm", compact ? "p-2" : "p-3")}>
      {CLIENTS.map((name, index) => (
        <li key={name} className={cn("truncate rounded-md px-2 py-1", index === 0 ? "bg-primary/10 font-medium text-primary" : "text-text-secondary")}>{name}</li>
      ))}
    </ul>
  );
}

function ClientDetail({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("flex h-full flex-col gap-1 overflow-auto", compact ? "p-2" : "p-4")}>
      <Text size="sm" weight="medium">Santiago Pérez</Text>
      <Text size="xs" tone="secondary">Viene cada 3 semanas · 14 visitas · su barbero es Mateo.</Text>
    </div>
  );
}

function Split({ direction = "horizontal", withGrip = false, collapsible = false, defaultSize = 38, minSize = 20, className }: { direction?: "horizontal" | "vertical"; withGrip?: boolean; collapsible?: boolean; defaultSize?: number; minSize?: number; className?: string }) {
  return (
    <ResizableGroup direction={direction} stackUnder={0} className={cn("rounded-xl border border-border bg-surface", className ?? "h-[120px] w-[260px]")}>
      <ResizablePanel defaultSize={defaultSize} minSize={minSize} maxSize={70} collapsible={collapsible}>
        <ClientList compact />
      </ResizablePanel>
      <ResizableHandle withGrip={withGrip} aria-label="Repartir lista y ficha" />
      <ResizablePanel defaultSize={100 - defaultSize} minSize={25}>
        <ClientDetail compact />
      </ResizablePanel>
    </ResizableGroup>
  );
}

export const resizableVisual: DocVisual = {
  variants: {
    lead: "Paneles que se reparten el espacio. Arrastra el asa, o llévala con las flechas. Toca uno.",
    items: [
      { id: "horizontal", label: "Horizontal", note: "Lista y ficha lado a lado: el caso de siempre.", code: "<ResizableGroup><ResizablePanel defaultSize={38} minSize={20} />…</ResizableGroup>", render: () => <Split /> },
      { id: "grip", label: "Con tirador", note: "`withGrip` dibuja el tirador: se ve que el borde se arrastra.", code: "<ResizableHandle withGrip />", render: () => <Split withGrip /> },
      { id: "vertical", label: "Vertical", note: "`direction=\"vertical\"` apila los paneles.", code: '<ResizableGroup direction="vertical">', render: () => <Split direction="vertical" withGrip className="h-[140px] w-[220px]" /> },
      { id: "collapsible", label: "Plegable", note: "`collapsible`: por debajo de la mitad de su mínimo, el panel se pliega a 0.", code: "<ResizablePanel collapsible minSize={20} />", render: () => <Split withGrip collapsible defaultSize={30} /> },
    ],
  },
  anatomy: {
    lead: "El grupo guarda el reparto en porcentajes; cada panel lo recibe como flex-basis.",
    render: () => (
      <Pinned pins={[{ left: "18%", top: "12%" }, { left: "38%", top: "88%" }, { left: "38%", top: "50%" }, { left: "70%", top: "12%" }]}>
        <Split withGrip className="h-[180px] w-[420px]" />
      </Pinned>
    ),
    marks: [
      "El primer panel, con su `minSize` y `maxSize`.",
      "El asa: role=\"separator\" enfocable, con aria-valuenow y su orientación.",
      "El tirador (`withGrip`), la pista de que se arrastra.",
      "El segundo panel, que se topa en su propio mínimo.",
    ],
  },
  states: {
    lead: "Dónde puede quedar el reparto. Se recorren solos.",
    items: [
      { id: "default", label: "Por defecto", note: "El reparto de `defaultSize`; el doble clic en el asa vuelve aquí.", render: () => <Split withGrip className="h-[150px] w-full max-w-sm" /> },
      { id: "min", label: "En su mínimo", note: "La lista no baja de `minSize`: Home la lleva ahí.", render: () => <Split withGrip defaultSize={20} className="h-[150px] w-full max-w-sm" /> },
      { id: "max", label: "En su máximo", note: "Ni más que `maxSize`: End la lleva ahí.", render: () => <Split withGrip defaultSize={70} className="h-[150px] w-full max-w-sm" /> },
    ],
  },
  rules: [
    {
      title: "Cada panel con su mínimo",
      bad: { note: "Sin minSize la lista se arrastra hasta no leerse.", render: () => <Split defaultSize={8} minSize={4} withGrip /> },
      good: { note: "Con minSize={20} la lista nunca baja de lo legible.", render: () => <Split defaultSize={20} withGrip /> },
    },
    {
      title: "Que se vea que se arrastra",
      bad: { note: "Una raya sin tirador: nadie sospecha que se mueve.", render: () => <Split /> },
      good: { note: "withGrip dibuja el tirador.", render: () => <Split withGrip /> },
    },
  ],
  inAction: { lead: "La ficha de clientes en recepción: abre más la lista cuando buscas, más la ficha cuando lees.", hint: "Arrastra el asa o usa las flechas", render: () => <Split withGrip collapsible className="h-[260px] w-full max-w-xl" /> },
  keyboard: [
    { key: "← / →", does: "mueve el asa 2 puntos (↑ / ↓ si es vertical)" },
    { key: "Home", does: "lleva el panel a su mínimo (por teclado nunca se pliega)" },
    { key: "End", does: "lleva el panel a su máximo" },
    { key: "Doble clic", does: "devuelve el reparto por defecto" },
  ],
  checks: [
    { id: "min", title: "Cada panel con minSize", detail: "Así ninguno desaparece por accidente al arrastrar.", code: "<ResizablePanel minSize={20} />" },
    { id: "height", title: "Altura definida", detail: "Los porcentajes se calculan contra el alto del grupo.", code: 'className="h-full"' },
    { id: "label", title: "El asa con nombre", detail: "aria-label dice qué reparte: el separador solo no lo cuenta.", code: 'aria-label="Repartir lista y ficha"' },
    { id: "collapse", title: "Plegado con vuelta", detail: "Si es `collapsible`, que haya cómo abrirlo: doble clic o un botón.", code: "onDoubleClick" },
    { id: "storage", title: "Recordar cuando sirva", detail: "`storageKey` guarda el reparto al soltar, no en cada frame.", code: 'storageKey="clientes-split"' },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "23 dic 2026", title: "Se apila en pantalla chica", body: "Con menos de 480 px de ancho, los paneles en fila van uno encima del otro. `stackUnder` cambia la medida." }, { date: "22 sep 2026", title: "Nace Resizable", body: "Paneles sin dependencias, con asa accesible por teclado." }],
};

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

const RULE_MINI = { width: 1000, height: 520, scale: 0.26 } as const;
const HEADER_RULE = { width: 900, height: 80, scale: 0.3 } as const;

/** La página a lo ancho con su propia columna escrita a mano: queda pegada a la izquierda. */
function OwnWidthPage() {
  return (
    <ShellFrame height={520}>
      <PageShell maxWidth="full" className="h-full">
        <div className="flex max-w-md flex-col gap-6">
          <PageContent width="full" />
        </div>
      </PageShell>
    </ShellFrame>
  );
}

/** La página entera dentro de una tarjeta con borde. */
function BoxedPage() {
  return (
    <ShellFrame height={520}>
      <PageShell maxWidth="narrow" className="h-full">
        <div className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-6 shadow-card">
          <PageContent width="narrow" />
        </div>
      </PageShell>
    </ShellFrame>
  );
}

/** La cabecera y el arranque de la página; con `repeated`, la página vuelve a titularse. */
function HeaderOverPage({ repeated }: { repeated: boolean }) {
  return (
    <div className="flex w-[270px] flex-col gap-2">
      <Miniature {...HEADER_RULE}><HeaderBox><Header title="Clientes" description="1.284 activos · 38 hoy" /></HeaderBox></Miniature>
      <div className="flex flex-col gap-1 px-1">
        {repeated ? <Heading level={2}>Clientes</Heading> : <Heading level={5}>Vienen hoy</Heading>}
        <Text size="sm" tone="secondary">Julián Torres · Fade bajo · 10:30</Text>
        <Text size="sm" tone="secondary">Santiago Pérez · Corte + barba · 11:15</Text>
      </div>
    </div>
  );
}
