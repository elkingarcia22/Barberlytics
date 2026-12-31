import * as React from "react";
import { AdminShell, ShellAgentPanelSlot, ShellConfigContext, ShellHeaderSlot, ShellRailSlot, resolveShellConfig, type NavEntry, type NavRoot, type ShellConfigOverrides, type ShellMode } from "@/components/app-shell";
import { AgentView } from "@/components/app-shell/AgentView";
import { AppHeader } from "@/components/app-shell/AppHeader";
import { AppSidebar } from "@/components/app-shell/AppSidebar";
import { BrandMark } from "@/components/app-shell/BrandMark";
import { SidebarIconRail } from "@/components/app-shell/SidebarIconRail";
import { ShellHeaderSlotProvider } from "@/components/app-shell/shellHeaderSlot";
import { ActionRailShell, RailButton, RailPrimaryAction } from "@/components/action-rail";
import { Heading, Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon, iconComponent } from "@/icons";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { ShellFrame } from "../layoutDemo";
import { BRANCHES, BRANCH_LABELS, ROLES, USER } from "./menuVisuals";
import { MOLD_HISTORY, Miniature, Pinned } from "./shared";

/**
 * Las fichas del marco de la aplicación: AdminShell, AppSidebar, SidebarIconRail, AppHeader y AgentView,
 * con la navegación, la cuenta y las sucursales de una barbería. Las miniaturas pintan el marco real a su
 * tamaño y lo encogen.
 */

/* ── Datos de la barbería ──────────────────────────────────────────────────────────────── */

export const BARBER_NAV: readonly NavEntry[] = [
  { kind: "item", id: "inicio", label: "Métricas", icon: iconComponent("barbershop") },
  { kind: "item", id: "calendario", label: "Calendario", icon: iconComponent("appointment") },
  { kind: "item", id: "clientes", label: "Clientes", icon: iconComponent("users") },
  {
    kind: "item",
    id: "catalogo",
    label: "Catálogo",
    icon: iconComponent("scissors"),
    children: [
      { id: "servicios", label: "Servicios", description: "Lo que se agenda por tiempo" },
      { id: "productos", label: "Productos", description: "Lo que se vende por unidades" },
    ],
  },
  { kind: "item", id: "equipo", label: "Equipo", icon: iconComponent("mustache") },
  { kind: "group", label: "Dinero" },
  { kind: "item", id: "transacciones", label: "Transacciones", icon: iconComponent("cashRegister") },
  { kind: "item", id: "nomina", label: "Nómina", icon: iconComponent("payroll") },
  { kind: "item", id: "gastos", label: "Gastos", icon: iconComponent("expense") },
];

const SUGGESTIONS = [
  "¿Qué huecos quedan libres hoy en Chapinero?",
  "¿Quién no ha vuelto en más de 6 semanas?",
  "Resume lo que facturó cada barbero esta semana.",
  "Prepara un mensaje para los que faltaron el sábado.",
] as const;

/** La búsqueda (⌘K) y los procesos se apagan: la doc ya tiene los suyos y no deben duplicarse. */
export const BARBER_SHELL: ShellConfigOverrides = {
  user: USER,
  brand: { productName: "El Corte", tagline: "Barbería", display: "isologo" },
  navigation: BARBER_NAV,
  activeNavId: "calendario",
  companies: BRANCHES,
  workspaceLabels: BRANCH_LABELS,
  showWorkspaceUsage: false,
  companyMenuLinks: [],
  roles: ROLES,
  agentSuggestions: SUGGESTIONS,
  chrome: { search: false, processes: false },
};

const AGENT_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, mode: "agent" };
const NARROW_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, contentWidth: "narrow" };
const PROMO_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, promo: { title: "Reserva en línea", description: "Que tus clientes agenden solos desde Instagram.", cta: "Activarla" } };
const NO_SWITCH_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, chrome: { ...BARBER_SHELL.chrome, modeSwitch: false } };
const MINIMAL_HEADER_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, chrome: { ...BARBER_SHELL.chrome, news: false, help: false } };

const METRICS = [
  { label: "Citas hoy", value: "38", delta: "+4 vs. el martes" },
  { label: "Facturado", value: "$ 1,9 M", delta: "+12 %" },
  { label: "Sillas ocupadas", value: "86 %", delta: "+3 pt" },
  { label: "Sin cita", value: "7", delta: "−2" },
] as const;

const AGENDA = ["9:00 · Santiago Pérez · Corte clásico · Mateo", "9:45 · Andrés Gómez · Barba · Daniela", "10:30 · Mateo Rojas · Degradado · Camilo", "11:15 · Julián Torres · Corte + barba · Mateo"] as const;

function BarberDashboard({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {METRICS.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
            <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide" truncate>{metric.label}</Text>
            <p className="mt-2 text-2xl font-bold tabular-nums text-text-primary">{metric.value}</p>
            <Text size="xs" tone="secondary">{metric.delta}</Text>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-border/60 bg-surface shadow-card">
        {AGENDA.slice(0, rows).map((line) => (
          <p key={line} className="border-b border-border/60 px-4 py-3 text-sm text-text-secondary last:border-b-0">{line}</p>
        ))}
      </div>
    </div>
  );
}

const RAIL_ACTIONS = (
  <ActionRailShell
    persistent={
      <>
        <RailButton icon={<ThemaIcon name="filter" size="sm" />} label="Filtrar" onClick={() => undefined} />
        <RailButton icon={<ThemaIcon name="download" size="sm" />} label="Exportar" onClick={() => undefined} />
        <RailPrimaryAction icon={<ThemaIcon name="plus" size="sm" />} label="Nueva cita" />
      </>
    }
  />
);

function AppScreen({ withPanel = false }: { withPanel?: boolean }) {
  return (
    <>
      <ShellHeaderSlot>
        <span className="truncate text-sm font-semibold text-text-primary">Agenda de hoy</span>
        <Badge variant="secondary">Chapinero</Badge>
      </ShellHeaderSlot>
      <div className="flex h-full flex-col gap-3 overflow-y-auto">
        <BarberDashboard rows={4} />
      </div>
      <ShellRailSlot>{RAIL_ACTIONS}</ShellRailSlot>
      {withPanel && (
        <ShellAgentPanelSlot>
          <aside className="flex h-full w-72 flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
            <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide">Cita</Text>
            <Text weight="semibold">10:30 · Mateo Rojas</Text>
            <Text size="sm" tone="secondary">Degradado con Camilo · 45 min</Text>
          </aside>
        </ShellAgentPanelSlot>
      )}
    </>
  );
}

const SHELL_W = 1100;
const SHELL_H = 620;

function MiniShell({ config = BARBER_SHELL, scroll = true, children, scale = 0.22 }: { config?: ShellConfigOverrides; scroll?: boolean; children: React.ReactNode; scale?: number }) {
  return (
    <Miniature width={SHELL_W} height={SHELL_H} scale={scale}>
      <ShellFrame height={SHELL_H}>
        <AdminShell config={config} scrollContent={scroll} showFooter={false}>{children}</AdminShell>
      </ShellFrame>
    </Miniature>
  );
}

/* ── AdminShell ────────────────────────────────────────────────────────────────────────── */

export const adminShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo marco para todas las pantallas; lo que cambia es cómo lo usa cada una. Toca uno.",
    items: [
      { id: "dashboard", label: "Tablero", note: "`scrollContent` (por defecto): el marco hace el scroll y la pantalla solo pone su contenido.", code: "<AdminShell config={config}><Metricas /></AdminShell>", render: () => <MiniShell><BarberDashboard /></MiniShell> },
      { id: "app", label: "Pantalla tipo app", note: "`scrollContent={false}`: la pantalla lleva su scroll, su identidad en la cabecera y su barra flotante.", code: "<AdminShell scrollContent={false}><ShellHeaderSlot>…</ShellHeaderSlot>…<ShellRailSlot>…</ShellRailSlot></AdminShell>", render: () => <MiniShell scroll={false}><AppScreen /></MiniShell> },
      { id: "panel", label: "Con panel lateral", note: "ShellAgentPanelSlot: el panel es hermano de la columna y la estrecha, no la tapa.", code: "<ShellAgentPanelSlot><aside className=\"w-72\">…</aside></ShellAgentPanelSlot>", render: () => <MiniShell scroll={false}><AppScreen withPanel /></MiniShell> },
      { id: "agent", label: "Modo agente", note: "`mode=\"agent\"`: la columna pasa a la portada del agente y el menú al historial.", code: '<AdminShell config={{ mode: "agent", onAgentPrompt }} />', render: () => <MiniShell config={AGENT_SHELL}><BarberDashboard /></MiniShell> },
      { id: "narrow", label: "Formulario", note: "`contentWidth: \"narrow\"` (720 px): el marco pone el ancho; la pantalla no escribe su max-w.", code: '<AdminShell config={{ contentWidth: "narrow" }}>', render: () => <MiniShell config={NARROW_SHELL}><BarberDashboard rows={2} /></MiniShell> },
    ],
  },
  anatomy: {
    lead: "Un h-dvh con margen de 8 px: menú, cabecera, columna y tres anclas para lo que pone cada pantalla.",
    render: () => (
      <Pinned pins={[{ left: "5%", top: "40%" }, { left: "40%", top: "6%" }, { left: "35%", top: "11%" }, { left: "45%", top: "45%" }, { left: "45%", top: "90%" }, { left: "86%", top: "45%" }]}>
        <MiniShell scroll={false} scale={0.5}><AppScreen withPanel /></MiniShell>
      </Pinned>
    ),
    marks: [
      "AppSidebar: rail de 64 px fijo y panel de 240 px que se aparta (se pliega solo a los dos segundos).",
      "AppHeader: búsqueda, novedades, ayuda, notificaciones y la cuenta.",
      "ShellHeaderSlot: la identidad de la pantalla junto a la cabecera (nombre, estado).",
      "La columna de contenido, con el ancho de `contentWidth`.",
      "ShellRailSlot: la barra flotante, fuera del scroll.",
      "ShellAgentPanelSlot: el panel lateral, que cede ancho a la columna.",
    ],
  },
  rules: [
    {
      title: "El ancho lo pone el marco",
      bad: { note: "La pantalla escribe su max-w: queda pegada a la izquierda.", render: () => <MiniShell><div className="max-w-sm"><BarberDashboard rows={2} /></div></MiniShell> },
      good: { note: "contentWidth: \"narrow\" y la columna se centra sola.", render: () => <MiniShell config={NARROW_SHELL}><BarberDashboard rows={2} /></MiniShell> },
    },
    {
      title: "El panel cede ancho, no tapa",
      bad: { note: "La cita encima de la agenda: tapa las citas que hay que ver.", render: () => <MiniShell scroll={false}><OverlayScreen /></MiniShell> },
      good: { note: "En ShellAgentPanelSlot la columna se estrecha y todo se ve.", render: () => <MiniShell scroll={false}><AppScreen withPanel /></MiniShell> },
    },
    {
      title: "El nombre de la pantalla, en la cabecera",
      bad: { note: "Un título grande dentro de la columna empuja la agenda hacia abajo.", render: () => <MiniShell scroll={false}><TitledScreen /></MiniShell> },
      good: { note: "ShellHeaderSlot lo pone junto a la cabecera, en una línea.", render: () => <MiniShell scroll={false}><AppScreen /></MiniShell> },
    },
  ],
  inAction: { lead: "La agenda del día: la barra flotante se queda abajo y abrir una cita estrecha la columna.", hint: "Abre y cierra el panel de la cita", render: () => <AdminScene /> },
  keyboard: [
    { key: "Tab", does: "recorre menú, cabecera, contenido y barra flotante, en ese orden" },
    { key: "Enter / Espacio", does: "activa la opción, el botón o la sección con el foco" },
    { key: "Escape", does: "cierra el menú, el popover o el cajón que esté abierto" },
  ],
  checks: [
    { id: "width", title: "El ancho lo pone el marco", detail: "Cambia `contentWidth`; ninguna pantalla escribe su propio max-w de página.", code: 'config={{ contentWidth: "wide" }}' },
    { id: "scroll", title: "Un solo scroll", detail: "Con tabla y barra, `scrollContent={false}` y la barra en ShellRailSlot.", code: "<AdminShell scrollContent={false}>" },
    { id: "panel", title: "Panel que cede ancho", detail: "Lo lateral va en ShellAgentPanelSlot, no como overlay encima.", code: "<ShellAgentPanelSlot>…</ShellAgentPanelSlot>" },
    { id: "landmarks", title: "Regiones con nombre", detail: "Menú en <nav>, cabecera en <header>, contenido en <main>: el lector salta entre ellas.", code: "<main>…</main>" },
    { id: "mobile", title: "A 375 px", detail: "La cabecera queda en título, búsqueda, avisos y avatar; Clipper está en el centro del menú de abajo.", code: "resize_window 375" },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Saltar al contenido", body: "Lo primero del Tab lleva a la pantalla sin recorrer el menú, y todo control del marco enseña su foco." }, { date: "22 dic 2026", title: "Clipper en el menú de abajo", body: "En pantalla chica, Clipper es la pestaña del centro y ya no hay botones suyos sueltos. `config.mobileTabs` admite `onSelect` y `dot`." }, { date: "15 dic 2026", title: "Vapor y vidrio", body: "El halo de fondo y el vidrio llegan a todas las pantallas desde el marco." }, { date: "20 sep 2026", title: "Nace AdminShell", body: "Sidebar plegable, cabecera, pie y las anclas por portal." }],
};

function AdminScene() {
  const [open, setOpen] = React.useState(false);
  return (
    <ShellFrame wholeShell height={520}>
      <AdminShell config={BARBER_SHELL} scrollContent={false} showFooter={false}>
        <ShellHeaderSlot>
          <span className="truncate text-sm font-semibold text-text-primary">Agenda de hoy</span>
          <Badge variant="secondary">Chapinero</Badge>
        </ShellHeaderSlot>
        <div className="flex h-full flex-col gap-3 overflow-y-auto">
          <Button className="self-start" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)}>
            {open ? "Cerrar la cita" : "Abrir la cita de 10:30"}
          </Button>
          <BarberDashboard />
        </div>
        <ShellRailSlot>{RAIL_ACTIONS}</ShellRailSlot>
        {open && (
          <ShellAgentPanelSlot>
            <aside className="flex h-full w-72 flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
              <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide">Cita</Text>
              <Text weight="semibold">10:30 · Mateo Rojas</Text>
              <Text size="sm" tone="secondary">Degradado con Camilo · 45 min · $ 45.000</Text>
              <Button variant="outline" size="sm" className="mt-auto self-start" onClick={() => setOpen(false)}>Cerrar</Button>
            </aside>
          </ShellAgentPanelSlot>
        )}
      </AdminShell>
    </ShellFrame>
  );
}

/* ── AppSidebar ────────────────────────────────────────────────────────────────────────── */

const noop = () => undefined;

function Sidebar({ config = BARBER_SHELL, collapsed = false, mode = "workspace", height = 560 }: { config?: ShellConfigOverrides; collapsed?: boolean; mode?: ShellMode; height?: number }) {
  return (
    <ShellFrame height={height} config={config}>
      <div className="flex h-full bg-background p-2">
        <AppSidebar collapsed={collapsed} mobileOpen={false} mode={mode} onModeChange={noop} onToggleCollapse={noop} onOpenFeedback={noop} />
      </div>
    </ShellFrame>
  );
}

const SIDEBAR_MINI = { width: 280, height: 560, scale: 0.26 } as const;

export const appSidebarVisual: DocVisual = {
  variants: {
    lead: "El menú de la barbería, según el modo y lo que el producto encienda. Toca uno.",
    items: [
      { id: "workspace", label: "Workspace", note: "La marca, el segmentado y el menú de lo diario: calendario, clientes, catálogo.", code: '<AppSidebar mode="workspace" collapsed={false} … />', render: () => <Miniature {...SIDEBAR_MINI}><Sidebar /></Miniature> },
      { id: "agent", label: "Clipper", note: "`mode=\"agent\"`: el árbol se cambia por el historial de chats.", code: '<AppSidebar mode="agent" … />', render: () => <Miniature {...SIDEBAR_MINI}><Sidebar mode="agent" /></Miniature> },
      { id: "promo", label: "Con tarjeta", note: "`config.promo`: apagada por defecto; una pantalla la enciende a propósito.", code: 'promo: { title: "Reserva en línea", description: "…", cta: "Activarla" }', render: () => <Miniature {...SIDEBAR_MINI}><Sidebar config={PROMO_SHELL} /></Miniature> },
      { id: "collapsed", label: "Plegado", note: "`collapsed`: el panel se aparta y queda el rail de 64 px con tooltips.", code: "<AppSidebar collapsed … />", render: () => <Miniature {...SIDEBAR_MINI}><Sidebar collapsed /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Dos capas: un rail que no se mueve y un panel de 240 px que se desliza por encima.",
    render: () => (
      <Pinned pins={[{ left: "30%", top: "6%" }, { left: "50%", top: "14%" }, { left: "50%", top: "45%" }, { left: "70%", top: "90%" }]}>
        <Miniature width={280} height={560} scale={0.6}><Sidebar /></Miniature>
      </Pinned>
    ),
    marks: [
      "La marca: con `config.settings` abre WorkspaceMenu; sin ellos es solo identidad.",
      "El segmentado Workspace / Clipper.",
      "El árbol: raíces que navegan, secciones en acordeón y grupos con rótulo.",
      "El pie: Novedades (solo en móvil) y Comentarios; arriba, el botón de plegar.",
    ],
  },
  states: {
    lead: "Lo controla AdminShell; el sidebar solo lo pinta. Se recorren solos.",
    items: [
      { id: "open", label: "Desplegado", note: "Las etiquetas a la vista: lo que se ve al entrar.", render: () => <Miniature width={280} height={480} scale={0.45}><Sidebar height={480} /></Miniature> },
      { id: "collapsed", label: "Plegado", note: "El panel se aparta; el icono activo sigue encendido.", render: () => <Miniature width={280} height={480} scale={0.45}><Sidebar height={480} collapsed /></Miniature> },
      { id: "agent", label: "Agente", note: "El historial de chats en vez del árbol.", render: () => <Miniature width={280} height={480} scale={0.45}><Sidebar height={480} mode="agent" /></Miniature> },
    ],
  },
  rules: [
    {
      title: "Dónde estás, siempre marcado",
      bad: { note: "Sin nodo activo el menú no dice en qué pantalla estás.", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar config={NO_CURRENT_SHELL} /></Miniature> },
      good: { note: "activeNavId enciende «Calendario».", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar /></Miniature> },
    },
    {
      title: "Pocas raíces; lo demás, en secciones",
      bad: { note: "Todo suelto en una lista larga: el día a día se pierde.", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar config={FLAT_SHELL} /></Miniature> },
      good: { note: "Lo diario arriba; catálogo y dinero agrupados.", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar /></Miniature> },
    },
    {
      title: "La tarjeta, solo a propósito",
      bad: { note: "Un anuncio fijo resta sitio al menú en todas las pantallas.", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar config={PROMO_SHELL} /></Miniature> },
      good: { note: "Apagada por defecto: el menú respira.", render: () => <Miniature {...SIDEBAR_RULE}><Sidebar /></Miniature> },
    },
  ],
  inAction: { lead: "Moverse por la barbería: plegar, volver a abrir y entrar a una sección.", hint: "Pliega el menú o elige una sección", render: () => <SidebarScene /> },
  keyboard: [
    { key: "Tab", does: "recorre marca, segmentado, cada entrada del menú y el pie" },
    { key: "Enter / Espacio", does: "navega, abre el acordeón de una sección o pliega el panel" },
  ],
  checks: [
    { id: "controlled", title: "Controlado desde fuera", detail: "`collapsed` y `mode` los lleva AdminShell; la cabecera móvil también los cambia.", code: "collapsed={collapsed}" },
    { id: "icons", title: "Cada raíz con icono", detail: "Plegado, el icono es lo único que se ve; el nombre va en tooltip.", code: 'icon: iconComponent("appointment")' },
    { id: "depth", title: "Dos niveles en acordeón", detail: "El tercero va en drill, no en otro acordeón.", code: "children: [{ id, label, children }]" },
    { id: "current", title: "Dónde estás", detail: "El nodo activo se marca (aria-current) también con el panel plegado.", code: 'activeNavId: "calendario"' },
    { id: "mobile", title: "Cajón en móvil", detail: "Por debajo de lg es un cajón; ciérralo tras navegar (`onCloseMobile`).", code: "onCloseMobile={close}" },
  ],
  history: [{ date: "31 dic 2026", title: "La marca puede hacer una sola cosa", body: "Con `config.brandAction`, tocar la marca hace eso y no despliega el menú de ajustes. En la app abre Personalización, y la configuración va en el árbol. Una entrada raíz admite `onSelect` (abre algo encima en vez de navegar) y `trailing` (un detalle al final de la fila)." }, { date: "31 dic 2026", title: "Se cierra deslizando", body: "En pantalla chica, el menú se cierra al empujarlo hacia la izquierda, además de tocar fuera." }, MOLD_HISTORY, { date: "28 dic 2026", title: "Un control junto al rótulo de un grupo", body: "Un grupo del árbol admite `action`, por ejemplo un filtro de lo que cuelga debajo, y una fila hija admite `badge`. Con `badgeIcon` la marca es un icono que sale al pasar por la fila, con su texto al pasar por él." }, { date: "24 dic 2026", title: "El agente se llama Clipper", body: "El conmutador y el rail dicen «Clipper» en vez de «Agente IA», igual que el botón y el panel." }, { date: "24 dic 2026", title: "Se nota cuál está elegido", body: "El conmutador entre trabajo y Clipper va en una sola línea, con el elegido en color de marca, el mismo para los dos." }, { date: "23 dic 2026", title: "Un solo menú para el teclado", body: "El rail o el panel que no se ve queda inerte, igual que una sección plegada. Plegar con el teclado lleva el foco al botón de desplegar." }, { date: "29 sep 2026", title: "La marca abre los ajustes", body: "Con `config.settings`, la marca es el disparador de WorkspaceMenu." }, { date: "20 sep 2026", title: "Rail fijo y panel deslizante", body: "Plegar deja de encoger el panel: lo aparta y descubre el rail." }],
};

function SidebarScene() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [current, setCurrent] = React.useState("calendario");
  const config = React.useMemo<ShellConfigOverrides>(() => ({ ...BARBER_SHELL, activeNavId: current, onNavigate: (id) => setCurrent(id) }), [current]);
  const label = BARBER_NAV.flatMap((entry) => (entry.kind === "item" ? [entry, ...(entry.children ?? [])] : [])).find((entry) => entry.id === current)?.label;
  return (
    <ShellFrame height={480} config={config}>
      <div className="flex h-full gap-2 bg-background p-2">
        <AppSidebar collapsed={collapsed} mobileOpen={false} mode="workspace" onModeChange={noop} onToggleCollapse={() => setCollapsed((value) => !value)} onOpenFeedback={noop} />
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-border/70">
          <Text weight="semibold">{label ?? current}</Text>
          <Text size="sm" tone="muted">{collapsed ? "Plegado: pasa por los iconos" : "Desplegado"}</Text>
        </div>
      </div>
    </ShellFrame>
  );
}

/* ── SidebarIconRail ───────────────────────────────────────────────────────────────────── */

function holdsCurrent(item: NavRoot, currentNodeId: string): boolean {
  if (item.id === currentNodeId) return true;
  return (item.children ?? []).some((child) => child.id === currentNodeId || (child.children ?? []).some((leaf) => leaf.id === currentNodeId));
}

function Rail({ current = "calendario", mode = "workspace", config = BARBER_SHELL, onSelect = noop, holds = holdsCurrent, nav = BARBER_NAV }: { current?: string; mode?: ShellMode; config?: ShellConfigOverrides; onSelect?: (id: string) => void; holds?: (item: NavRoot, currentNodeId: string) => boolean; nav?: readonly NavEntry[] }) {
  const value = React.useMemo(() => resolveShellConfig(config), [config]);
  return (
    <ShellConfigContext.Provider value={value}>
      <SidebarIconRail className="h-full rounded-2xl border" navigation={nav} currentNodeId={current} holdsCurrent={holds} onSelectRoot={(item) => onSelect(item.id)} onSelectNode={onSelect} mode={mode} onModeChange={noop} onExpand={noop} onOpenFeedback={noop} brandMark={<BrandMark />} brandLabel="El Corte" />
    </ShellConfigContext.Provider>
  );
}

function MiniRail({ scale = 0.27, ...props }: React.ComponentProps<typeof Rail> & { scale?: number }) {
  return (
    <Miniature width={72} height={540} scale={scale}>
      <div className="h-full bg-background p-1"><Rail {...props} /></div>
    </Miniature>
  );
}

export const sidebarIconRailVisual: DocVisual = {
  variants: {
    lead: "Lo que queda a la vista con el menú plegado: siempre 64 px. Toca uno.",
    items: [
      { id: "workspace", label: "Workspace", note: "Marca, conmutador apilado y los iconos de cada sección.", code: '<SidebarIconRail mode="workspace" currentNodeId="calendario" … />', render: () => <MiniRail /> },
      { id: "inside", label: "Activo dentro de una sección", note: "En «Servicios» se enciende «Catálogo»: `holdsCurrent` mira hijos y nietos.", code: '<SidebarIconRail currentNodeId="servicios" holdsCurrent={holdsCurrent} … />', render: () => <MiniRail current="servicios" /> },
      { id: "agent", label: "Clipper", note: "El conmutador marca el agente.", code: '<SidebarIconRail mode="agent" … />', render: () => <MiniRail mode="agent" /> },
      { id: "no-switch", label: "Sin conmutador", note: "`chrome.modeSwitch: false`: de la marca directo a la navegación.", code: "resolveShellConfig({ chrome: { modeSwitch: false } })", render: () => <MiniRail config={NO_SWITCH_SHELL} /> },
    ],
  },
  anatomy: {
    lead: "Una columna que nunca cambia de ancho: así los iconos no viajan mientras el panel se desliza.",
    render: () => (
      <Pinned pins={[{ left: "50%", top: "8%" }, { left: "50%", top: "17%" }, { left: "50%", top: "45%" }, { left: "50%", top: "62%" }, { left: "50%", top: "93%" }]}>
        <Miniature width={72} height={540} scale={0.6}><div className="h-full bg-background p-1"><Rail /></div></Miniature>
      </Pinned>
    ),
    marks: [
      "Expandir menú y la marca del producto.",
      "El conmutador Workspace / Clipper, apilado.",
      "Las raíces: navegan al pulsar; la activa se enciende.",
      "Una sección con hijos («Catálogo»): abre su árbol a la derecha; los grupos son separadores.",
      "Feedback, al pie.",
    ],
  },
  rules: [
    {
      title: "La sección se enciende desde dentro",
      bad: { note: "En «Servicios» y ningún icono encendido: ¿dónde estoy?", render: () => <MiniRail current="servicios" holds={onlyItself} scale={RAIL_RULE_SCALE} /> },
      good: { note: "holdsCurrent mira los hijos: se enciende «Catálogo».", render: () => <MiniRail current="servicios" scale={RAIL_RULE_SCALE} /> },
    },
    {
      title: "Pocas raíces",
      bad: { note: "Once iconos sueltos: ninguno se reconoce sin su tooltip.", render: () => <MiniRail nav={FLAT_NAV} scale={RAIL_RULE_SCALE} /> },
      good: { note: "Las raíces de lo diario; el resto vive en su sección.", render: () => <MiniRail scale={RAIL_RULE_SCALE} /> },
    },
  ],
  inAction: { lead: "Con el menú plegado: pasa por «Catálogo» y elige un servicio sin abrir el panel.", hint: "Pasa el puntero por los iconos", render: () => <RailScene /> },
  keyboard: [
    { key: "Tab", does: "recorre los iconos de arriba abajo" },
    { key: "Enter / Espacio", does: "navega a una raíz o abre el árbol de una sección" },
    { key: "↑ / ↓", does: "recorre el árbol abierto" },
    { key: "→ / ←", does: "abre o cierra el submenú de un subnivel" },
    { key: "Escape", does: "cierra el árbol y vuelve al icono" },
  ],
  checks: [
    { id: "label", title: "Cada icono con nombre", detail: "El tooltip y el aria-label dicen la sección: el icono solo no basta.", code: 'label: "Calendario"' },
    { id: "holds", title: "El mismo holdsCurrent", detail: "Panel y rail encienden la misma raíz.", code: "holdsCurrent={holdsCurrent}" },
    { id: "width", title: "No animes su ancho", detail: "Mide 64 px siempre; lo que se mueve es el panel.", code: "w-16" },
    { id: "chrome", title: "Apaga piezas con chrome", detail: "Nada de ocultar con CSS: `chrome.modeSwitch: false`.", code: "chrome: { modeSwitch: false }" },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "El agente se llama Clipper", body: "El conmutador y el rail dicen «Clipper» en vez de «Agente IA», igual que el botón y el panel." }, { date: "24 dic 2026", title: "Se nota cuál está elegido", body: "El conmutador entre trabajo y Clipper va en una sola línea, con el elegido en color de marca, el mismo para los dos." }, { date: "20 sep 2026", title: "Nace el rail", body: "El menú lateral pasa a rail fijo con panel deslizante; las secciones abren su árbol al pasar el puntero." }],
};

function RailScene() {
  const [current, setCurrent] = React.useState("calendario");
  return (
    <div className="flex h-[440px] items-stretch gap-4">
      <Rail current={current} onSelect={setCurrent} />
      <div className="flex w-56 flex-col justify-center gap-1">
        <Text size="sm" tone="muted">Estás en</Text>
        <Text key={current} weight="semibold" className="dos-rise capitalize">{current}</Text>
      </div>
    </div>
  );
}

/* ── AppHeader ─────────────────────────────────────────────────────────────────────────── */

function Header({ config = BARBER_SHELL, slot }: { config?: ShellConfigOverrides; slot?: React.ReactNode }) {
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const value = React.useMemo(() => resolveShellConfig(config), [config]);
  return (
    <ShellConfigContext.Provider value={value}>
      <ShellHeaderSlotProvider value={host}>
        <AppHeader onSlotRef={setHost} />
        {slot && <ShellHeaderSlot>{slot}</ShellHeaderSlot>}
      </ShellHeaderSlotProvider>
    </ShellConfigContext.Provider>
  );
}

const SLOT = (
  <>
    <span className="truncate text-sm font-semibold text-text-primary">Agenda de hoy</span>
    <Badge variant="secondary">Chapinero</Badge>
  </>
);

const HEADER_MINI = { width: 900, height: 64, scale: 0.34 } as const;

export const appHeaderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La franja de 56 px; a la izquierda lo de la pantalla, a la derecha lo de siempre. Toca uno.",
    items: [
      { id: "slot", label: "Con identidad de la pantalla", note: "La pantalla portala su nombre y su estado con ShellHeaderSlot.", code: "<ShellHeaderSlot><span>Agenda de hoy</span><Badge>Chapinero</Badge></ShellHeaderSlot>", render: () => <Miniature {...HEADER_MINI}><div className="bg-background p-1"><Header slot={SLOT} /></div></Miniature> },
      { id: "plain", label: "Sin identidad", note: "Sin slot el hueco queda vacío: la navegación ya dice dónde estás.", code: "<AppHeader onSlotRef={setHost} … />", render: () => <Miniature {...HEADER_MINI}><div className="bg-background p-1"><Header /></div></Miniature> },
      { id: "minimal", label: "Mínima", note: "`chrome.news` y `chrome.help` apagados: notificaciones y cuenta.", code: "chrome: { news: false, help: false }", render: () => <Miniature {...HEADER_MINI}><div className="bg-background p-1"><Header config={MINIMAL_HEADER_SHELL} slot={SLOT} /></div></Miniature> },
    ],
  },
  anatomy: {
    lead: "De izquierda a derecha: lo de la pantalla y, cerrando la fila, la cuenta.",
    render: () => (
      <Pinned pins={[{ left: "10%", top: "50%" }, { left: "66%", top: "50%" }, { left: "77%", top: "50%" }, { left: "86%", top: "50%" }]}>
        <Miniature width={900} height={64} scale={0.68}><div className="bg-background p-1"><Header slot={SLOT} /></div></Miniature>
      </Pinned>
    ),
    marks: [
      "El hueco de la pantalla (ShellHeaderSlot), recibido por `onSlotRef`.",
      "Novedades y ayuda. En pantalla chica, la ayuda está en la hoja del avatar.",
      "Notificaciones, con su popover que se abre desde el botón.",
      "AccountMenu: la persona, la sucursal y el rol en una sola puerta.",
    ],
  },
  rules: [
    {
      title: "Identidad de una línea",
      bad: { note: "Migas, nombre largo y dos insignias: la franja se atasca.", render: () => <Miniature {...HEADER_RULE}><div className="bg-background p-1"><Header slot={CROWDED_SLOT} /></div></Miniature> },
      good: { note: "Nombre y estado; nada más.", render: () => <Miniature {...HEADER_RULE}><div className="bg-background p-1"><Header slot={SLOT} /></div></Miniature> },
    },
    {
      title: "Las acciones, en la barra",
      bad: { note: "«Nueva cita» en la cabecera duplica la barra flotante.", render: () => <Miniature {...HEADER_RULE}><div className="bg-background p-1"><Header slot={ACTION_SLOT} /></div></Miniature> },
      good: { note: "La cabecera dice dónde estás; crear vive en la barra.", render: () => <Miniature {...HEADER_RULE}><div className="bg-background p-1"><Header slot={SLOT} /></div></Miniature> },
    },
  ],
  inAction: { lead: "La pantalla cuenta su estado en la cabecera: publicar la agenda cambia la insignia.", hint: "Publica la agenda", render: () => <HeaderScene /> },
  keyboard: [
    { key: "Tab", does: "recorre el hueco de la pantalla, cada botón y la cuenta" },
    { key: "Enter / Espacio", does: "abre el popover o el menú con el foco" },
    { key: "Escape", does: "cierra el popover y devuelve el foco a su botón" },
  ],
  checks: [
    { id: "state", title: "El slot en estado, no en ref", detail: "Guarda el elemento de `onSlotRef` con useState: el slot llega después del primer render.", code: "const [host, setHost] = React.useState<HTMLDivElement | null>(null)" },
    { id: "short", title: "Identidad de una línea", detail: "Nombre, estado y autosave; nada de migas ni botones grandes.", code: "<ShellHeaderSlot>…</ShellHeaderSlot>" },
    { id: "names", title: "Botones con nombre", detail: "Los de solo icono llevan aria-label: «Notificaciones», «Ayuda».", code: 'aria-label="Notificaciones"' },
    { id: "mobile", title: "A 375 px", detail: "Quedan el título entero, la búsqueda, las notificaciones y el avatar con la sucursal y el rol.", code: "resize_window 375" },
  ],
  history: [{ date: "31 dic 2026", title: "Leídas y no leídas", body: "Las notificaciones se separan en dos pestañas, con cuántas hay en cada una. Abre en «No leídas», donde está «Marcar todo como leído»." }, MOLD_HISTORY, { date: "28 dic 2026", title: "Búsqueda y avisos junto al avatar en el celular", body: "La búsqueda y las notificaciones salen de la hoja de la cuenta y quedan a un toque. Ayuda, procesos y comentarios pasan al menú, encima de «Enviar comentarios».", breaking: "`accountRows` de la configuración ahora es `menuRows`, y `AccountSheetRow` es `ShellMenuRow`." }, { date: "28 dic 2026", title: "Sucursal y rol a la vista en el celular", body: "En pantalla chica, el avatar lleva al lado la sucursal y el rol activos, como en el escritorio. Al tocarlo se abre la cuenta, donde cada uno se cambia en su propia fila." }, { date: "22 dic 2026", title: "Otra cabecera en pantalla chica", body: "Por debajo de 1024 px queda en «Atrás», título, avatar y «⋯». Lo que salió está en la hoja del avatar.", breaking: "`onToggleSidebar` y `onOpenNews` ya no existen en AppHeader: quítalas." }, { date: "16 dic 2026", title: "Skeleton al cargar", body: "Las notificaciones muestran su silueta mientras llegan." }, { date: "20 sep 2026", title: "Nace AppHeader", body: "La franja del AdminShell con el hueco de identidad de la pantalla." }],
};

function HeaderScene() {
  const [published, setPublished] = React.useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="w-full rounded-xl bg-background p-1">
        <Header
          slot={
            <>
              <span className="truncate text-sm font-semibold text-text-primary">Agenda del sábado</span>
              <Badge key={String(published)} variant={published ? "positive" : "secondary"} className="dos-rise">{published ? "Publicada" : "Borrador"}</Badge>
            </>
          }
        />
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => setPublished((value) => !value)}>
        {published ? "Volver a borrador" : "Publicar la agenda"}
      </Button>
    </div>
  );
}

/* ── AgentView ─────────────────────────────────────────────────────────────────────────── */

function Agent({ config = BARBER_SHELL, height = 560 }: { config?: ShellConfigOverrides; height?: number }) {
  const value = React.useMemo(() => resolveShellConfig(config), [config]);
  return (
    <ShellConfigContext.Provider value={value}>
      <div className="h-full bg-background" style={{ height }}>
        <AgentView />
      </div>
    </ShellConfigContext.Provider>
  );
}

const OWN_SUGGESTIONS: ShellConfigOverrides = { ...BARBER_SHELL, user: { name: "Camilo Ruiz", email: "camilo@elcorte.co" }, agentSuggestions: ["¿Cuántos cortes llevo esta semana?", "¿Quién me pidió para el sábado?", "¿Cuánto llevo de comisión?", "Recuérdame a los que no vuelven."] };

export const agentViewVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La portada del agente: todo sale de ShellConfig. Toca una.",
    items: [
      { id: "owner", label: "Para el dueño", note: "Saluda con el primer nombre y propone preguntas del negocio.", code: "resolveShellConfig({ user, agentSuggestions, onAgentPrompt })", render: () => <Miniature width={1000} height={560} scale={0.27}><Agent /></Miniature> },
      { id: "barber", label: "Para el barbero", note: "Otra persona, otras sugerencias: las de su silla.", code: 'agentSuggestions: ["¿Cuántos cortes llevo esta semana?", …]', render: () => <Miniature width={1000} height={560} scale={0.27}><Agent config={OWN_SUGGESTIONS} /></Miniature> },
      { id: "short", label: "En poco alto", note: "Se centra y hace scroll si no cabe; las sugerencias bajan a dos columnas.", code: '<div className="h-[360px]"><AgentView /></div>', render: () => <Miniature width={640} height={360} scale={0.42}><Agent height={360} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Un saludo, la tarjeta del prompt con el borde de IA y cuatro sugerencias que rellenan el campo.",
    render: () => (
      <Pinned pins={[{ left: "50%", top: "22%" }, { left: "16%", top: "42%" }, { left: "83%", top: "52%" }, { left: "50%", top: "76%" }]}>
        <Miniature width={1000} height={560} scale={0.55}><Agent /></Miniature>
      </Pinned>
    ),
    marks: [
      "El saludo, con el primer nombre de `config.user` y el degradado de IA.",
      "El campo del prompt: Enter hace salto de línea, no envía.",
      "Enviar: llama a `onAgentPrompt` con el texto recortado y vacía el campo.",
      "Las sugerencias: al tocarlas rellenan el campo y lo enfocan; no envían solas.",
    ],
  },
  rules: [
    {
      title: "Sugerencias que son peticiones",
      bad: { note: "«Huecos», «Ventas»: palabras sueltas que no se pueden enviar tal cual.", render: () => <Miniature {...AGENT_RULE}><Agent config={TERSE_SUGGESTIONS} /></Miniature> },
      good: { note: "Preguntas enteras: tocarlas ya es el prompt.", render: () => <Miniature {...AGENT_RULE}><Agent /></Miniature> },
    },
    {
      title: "Las de quien la usa",
      bad: { note: "Al barbero le propone lo que facturó cada barbero: no es su pregunta.", render: () => <Miniature {...AGENT_RULE}><Agent config={BARBER_WITH_OWNER} /></Miniature> },
      good: { note: "Para Camilo, lo de su silla: cortes, comisión, el sábado.", render: () => <Miniature {...AGENT_RULE}><Agent config={OWN_SUGGESTIONS} /></Miniature> },
    },
  ],
  inAction: { lead: "Preguntarle al agente desde la barbería: una sugerencia rellena el campo y «Enviar» lo manda.", hint: "Toca una sugerencia y envía", render: () => <AgentScene /> },
  keyboard: [
    { key: "Tab", does: "recorre el campo, «Agregar», «Enviar» y las cuatro sugerencias" },
    { key: "Enter / Espacio", does: "en un botón, envía o elige la sugerencia" },
    { key: "Enter (en el campo)", does: "hace un salto de línea" },
  ],
  checks: [
    { id: "callback", title: "Conecta onAgentPrompt", detail: "Sin él, enviar solo vacía el campo.", code: "onAgentPrompt: (prompt) => askAgent(prompt)" },
    { id: "four", title: "Cuatro sugerencias completas", detail: "Peticiones enteras: son el prompt tal cual.", code: 'agentSuggestions: ["¿Quién no ha vuelto en 6 semanas?", …]' },
    { id: "height", title: "Contenedor con altura", detail: "Se centra con h-full: dale un alto definido.", code: '<div className="h-full"><AgentView /></div>' },
    { id: "names", title: "Botones con nombre", detail: "«Agregar» y «Enviar» llevan aria-label: son solo icono.", code: 'aria-label="Enviar"' },
    { id: "contrast", title: "El saludo se lee", detail: "El degradado del saludo pasa 3:1 como texto grande en los dos modos.", code: "AA · texto grande" },
  ],
  history: [MOLD_HISTORY, { date: "9 oct 2026", title: "Clipper", body: "El orbe único de IA y la voz conversacional llegan al agente." }, { date: "20 sep 2026", title: "Nace AgentView", body: "La portada del modo agente del shell." }],
};

function AgentScene() {
  const [last, setLast] = React.useState<string | null>(null);
  const config = React.useMemo<ShellConfigOverrides>(() => ({ ...BARBER_SHELL, onAgentPrompt: setLast }), []);
  return (
    <div className="relative w-full overflow-hidden rounded-xl">
      <Agent config={config} height={460} />
      <p className={cn("pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs", last ? "text-text-primary" : "text-text-muted")}>
        {last ? `Enviado: «${last}»` : "Elige una sugerencia y envíala"}
      </p>
    </div>
  );
}

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

const SIDEBAR_RULE = { width: 280, height: 560, scale: 0.34 } as const;
const RAIL_RULE_SCALE = 0.36;
const HEADER_RULE = { width: 900, height: 64, scale: 0.3 } as const;
const AGENT_RULE = { width: 1000, height: 560, scale: 0.27 } as const;

/** El menú con todo suelto: once raíces, sin secciones ni grupos. */
const FLAT_NAV: readonly NavEntry[] = [
  { kind: "item", id: "inicio", label: "Métricas", icon: iconComponent("barbershop") },
  { kind: "item", id: "calendario", label: "Calendario", icon: iconComponent("appointment") },
  { kind: "item", id: "clientes", label: "Clientes", icon: iconComponent("users") },
  { kind: "item", id: "servicios", label: "Servicios", icon: iconComponent("scissors") },
  { kind: "item", id: "productos", label: "Productos", icon: iconComponent("grooming") },
  { kind: "item", id: "equipo", label: "Equipo", icon: iconComponent("mustache") },
  { kind: "item", id: "transacciones", label: "Transacciones", icon: iconComponent("cashRegister") },
  { kind: "item", id: "nomina", label: "Nómina", icon: iconComponent("payroll") },
  { kind: "item", id: "gastos", label: "Gastos", icon: iconComponent("expense") },
  { kind: "item", id: "fidelizacion", label: "Fidelización", icon: iconComponent("loyalty") },
  { kind: "item", id: "campanas", label: "Campañas", icon: iconComponent("mail") },
];

const FLAT_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, navigation: FLAT_NAV };
const NO_CURRENT_SHELL: ShellConfigOverrides = { ...BARBER_SHELL, activeNavId: "ninguna" };
const TERSE_SUGGESTIONS: ShellConfigOverrides = { ...BARBER_SHELL, agentSuggestions: ["Huecos", "Clientes", "Ventas", "Mensajes"] };
const BARBER_WITH_OWNER: ShellConfigOverrides = { ...OWN_SUGGESTIONS, agentSuggestions: SUGGESTIONS };

/** Un holdsCurrent que solo mira la raíz: los hijos no la encienden. */
function onlyItself(item: NavRoot, currentNodeId: string): boolean {
  return item.id === currentNodeId;
}

const CROWDED_SLOT = (
  <>
    <Text size="xs" tone="muted" truncate>Atender / Calendario / Agenda /</Text>
    <span className="truncate text-sm font-semibold text-text-primary">Agenda completa del día de hoy en la sucursal</span>
    <Badge variant="secondary">Chapinero</Badge>
    <Badge variant="caution">3 sin confirmar</Badge>
  </>
);

const ACTION_SLOT = (
  <>
    {SLOT}
    <Button size="sm"><ThemaIcon name="plus" size="sm" />Nueva cita</Button>
  </>
);

/** El panel de la cita puesto encima de la columna, en vez de en su ancla. */
function OverlayScreen() {
  return (
    <>
      <ShellHeaderSlot>
        <span className="truncate text-sm font-semibold text-text-primary">Agenda de hoy</span>
        <Badge variant="secondary">Chapinero</Badge>
      </ShellHeaderSlot>
      <div className="relative flex h-full flex-col gap-3 overflow-y-auto">
        <BarberDashboard rows={4} />
        <aside className="absolute inset-y-0 right-0 flex w-72 flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
          <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide">Cita</Text>
          <Text weight="semibold">10:30 · Mateo Rojas</Text>
          <Text size="sm" tone="secondary">Degradado con Camilo · 45 min</Text>
        </aside>
      </div>
      <ShellRailSlot>{RAIL_ACTIONS}</ShellRailSlot>
    </>
  );
}

/** La pantalla que se titula dentro de la columna, sin usar la cabecera. */
function TitledScreen() {
  return (
    <>
      <div className="flex h-full flex-col gap-3 overflow-y-auto">
        <div className="flex items-center gap-3 py-4">
          <Heading level={1}>Agenda de hoy</Heading>
          <Badge variant="secondary">Chapinero</Badge>
        </div>
        <BarberDashboard rows={4} />
      </div>
      <ShellRailSlot>{RAIL_ACTIONS}</ShellRailSlot>
    </>
  );
}
