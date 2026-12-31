import * as React from "react";
import { AIInsightCard, AIPanel } from "@/components/ai";
import { AiAgentDrawer, type AiAgentContext } from "@/components/ai/AiAgentDrawer";
import { ShellAgentPanelSlotProvider } from "@/components/app-shell/shellAgentPanelSlot";
import { PanelScope } from "@/components/overlays/exclusivePanel";
import { AIButton } from "@/components/ai-interaction";
import { Button } from "@/components/ui/button";
import type { DocVisual } from "../../types";
import { PANEL_IN_FRAME } from "../chatDocsHost";
import { MOLD_HISTORY, Pinned, Thumb } from "./kit";

/** Los bloques visuales de las superficies de IA: AIInsightCard, AIPanel y AiAgentDrawer. */

/* ── AIInsightCard ─────────────────────────────────────────────────────────────────────── */

const RISK = {
  title: "18 clientes frecuentes se pasaron de su fecha",
  description: "Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita.",
  evidence: "Ritmo de las últimas 6 visitas",
  impact: "Unos $1.260.000 al mes",
} as const;

function InsightScene() {
  const [sent, setSent] = React.useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <AIInsightCard type="risk" confidence="high" {...RISK} actionLabel={sent ? "Mensajes en Seguimiento" : "Preparar mensajes"} onAction={() => setSent(true)} />
      <p className="min-h-5 text-center text-xs text-text-muted">{sent ? "18 borradores listos para revisar en Seguimiento." : "La acción abre el siguiente paso; nada se envía solo."}</p>
    </div>
  );
}

/** Una tarjeta de hallazgo en miniatura, al ancho que tiene en el tablero. */
function InsightThumb(props: React.ComponentProps<typeof AIInsightCard>) {
  return <Thumb width={384} height={300} scale={0.62}><AIInsightCard className="w-full max-w-sm" {...props} /></Thumb>;
}

export const aiInsightCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El tipo dice qué clase de hallazgo es: color, icono y rótulo. Toca uno.",
    items: [
      { id: "insight", label: "insight", note: "Un hallazgo para saber.", code: '<AIInsightCard type="insight" title="…" />', render: () => <Thumb width={384} height={250} scale={0.58}><AIInsightCard className="w-full max-w-sm" type="insight" title="Los sábados se llenan antes de las 11" description="El 70 % de las citas del sábado se reservan el jueves." /></Thumb> },
      { id: "risk", label: "risk", note: "Algo que se puede perder.", code: '<AIInsightCard type="risk" title="…" />', render: () => <Thumb width={384} height={250} scale={0.58}><AIInsightCard className="w-full max-w-sm" type="risk" title={RISK.title} description={RISK.description} /></Thumb> },
      { id: "recommendation", label: "recommendation", note: "Una acción sugerida.", code: '<AIInsightCard type="recommendation" title="…" />', render: () => <Thumb width={384} height={250} scale={0.58}><AIInsightCard className="w-full max-w-sm" type="recommendation" title="Abre una silla más el viernes por la tarde" description="Camilo tiene 6 huecos y la fila sin cita pasa de 40 minutos." /></Thumb> },
      { id: "opportunity", label: "opportunity", note: "Algo que se puede ganar.", code: '<AIInsightCard type="opportunity" title="…" />', render: () => <Thumb width={384} height={250} scale={0.58}><AIInsightCard className="w-full max-w-sm" type="opportunity" title="12 clientes compran cera cada visita" description="Un paquete de 3 les ahorraría el viaje." /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Una tarjeta con cabecera, cuerpo y pie; casi todo es opcional.",
    render: () => (
      <Pinned pins={["top-2 left-2", "top-2 right-2", "top-14 left-2", "bottom-24 left-1/2", "bottom-2 left-2"]} className="w-full max-w-md">
        <AIInsightCard type="risk" confidence="high" {...RISK} actionLabel="Preparar mensajes" onAction={() => {}} />
      </Pinned>
    ),
    marks: ["El tipo, con su icono y rótulo.", "La confiabilidad (`confidence`): baja, media o alta.", "El titular (`title`) y su explicación (`description`).", "Evidencia e impacto: de dónde sale y cuánto pesa.", "La acción (`actionLabel` + `onAction`) en el pie."],
  },
  states: {
    lead: "Cuánto cuenta la tarjeta según las props. Se recorren solos.",
    items: [
      { id: "low", label: "Confiabilidad baja", note: "Pocos datos: se dice.", render: () => <AIInsightCard className="w-full max-w-sm" type="insight" confidence="low" title="Los martes podrían rendir más" description="Solo hay 3 semanas de datos." /> },
      { id: "medium", label: "Confiabilidad media", render: () => <AIInsightCard className="w-full max-w-sm" type="recommendation" confidence="medium" title="Sube el precio del arreglo de barba" description="La demanda creció 20 % en dos meses." /> },
      { id: "high", label: "Confiabilidad alta", render: () => <AIInsightCard className="w-full max-w-sm" type="risk" confidence="high" title={RISK.title} description={RISK.description} /> },
      { id: "action", label: "Con acción", note: "actionLabel pone el pie con su botón.", render: () => <AIInsightCard className="w-full max-w-sm" type="opportunity" title="12 clientes compran cera cada visita" actionLabel="Crear el paquete" onAction={() => {}} /> },
    ],
  },
  inAction: { lead: "Un riesgo en el tablero de Clientes con su siguiente paso.", hint: "Pulsa la acción", render: () => <InsightScene /> },
  keyboard: [
    { key: "Tab", does: "llega a la acción del pie, si la hay" },
    { key: "Enter / Espacio", does: "lanza la acción" },
  ],
  rules: [
    {
      title: "Un hallazgo por tarjeta",
      bad: { note: "Cuatro hallazgos en un párrafo: no se sabe cuál atender.", render: () => <InsightThumb type="insight" title="Resumen de la semana" description="18 frecuentes se pasaron de su fecha. Los sábados se llenan antes de las 11, 12 clientes compran cera y Camilo tiene 6 huecos el viernes." /> },
      good: { note: "Uno solo, con su tipo y su explicación.", render: () => <InsightThumb type="risk" title={RISK.title} description={RISK.description} /> },
    },
    {
      title: "Dice de dónde sale",
      bad: { note: "Confiabilidad alta y ni un dato: ¿por qué fiarse?", render: () => <InsightThumb type="risk" confidence="high" title={RISK.title} /> },
      good: { note: "La evidencia y el impacto sostienen lo que dice.", render: () => <InsightThumb type="risk" confidence="high" title={RISK.title} evidence={RISK.evidence} impact={RISK.impact} /> },
    },
    {
      title: "Confiabilidad honesta",
      bad: { note: "Alta con tres semanas de datos: promete más de lo que sabe.", render: () => <InsightThumb type="insight" confidence="high" title="Los martes podrían rendir más" description="Solo hay 3 semanas de datos." /> },
      good: { note: "Con pocos datos, baja: quien lee decide cuánto fiarse.", render: () => <InsightThumb type="insight" confidence="low" title="Los martes podrían rendir más" description="Solo hay 3 semanas de datos." /> },
    },
  ],
  checks: [
    { id: "evidence", title: "Dice de dónde sale", detail: "evidence con los datos reales que usó; sin eso no se confía.", code: 'evidence="Ritmo de las últimas 6 visitas"' },
    { id: "confidence", title: "Confiabilidad honesta", detail: "Si hay pocos datos, confidence=\"low\" o nada; nunca alta por defecto.", code: 'confidence="low"' },
    { id: "rule", title: "Solo si es IA", detail: "Una regla fija (más de 45 días) no es un insight de IA: va en AttentionCenter.", code: "<AttentionCenter />" },
    { id: "action", title: "La acción no hace sola", detail: "onAction abre el siguiente paso con vista previa; no envía ni cambia nada.", code: 'actionLabel="Preparar mensajes"' },
    { id: "type", title: "El tipo no es solo color", detail: "El rótulo («Riesgo Detectado») dice lo mismo que el rojo.", code: 'type="risk"' },
  ],
  history: [{ date: "30 dic 2026", title: "Con categoría", body: "`category` dice de qué trata la sugerencia, en un badge de la esquina." }, MOLD_HISTORY, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "19 oct 2026", title: "Sin cifras al azar", body: "Fuera los números inventados y las etiquetas de IA sobre reglas fijas." }, { date: "20 sep 2026", title: "Nace AIInsightCard", body: "Hallazgo de IA con tipo, confiabilidad, evidencia, impacto y acción." }],
};

/* ── AIPanel ───────────────────────────────────────────────────────────────────────────── */

const TWO_INSIGHTS = (
  <>
    <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
    <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" />
  </>
);

function PanelScene() {
  const [state, setState] = React.useState<"filled" | "loading" | "empty">("filled");
  React.useEffect(() => {
    if (state !== "loading") return;
    const timer = window.setTimeout(() => setState("filled"), 1400);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <AIPanel
      className="w-full max-w-md"
      title="Lo que ve Clipper"
      description="Sede Chapinero · esta semana"
      loading={state === "loading"}
      empty={state === "empty"}
      actions={<AIButton size="xs" variant="subtle" label="Actualizar" onClick={() => setState("loading")} />}
      footer={<Button variant="ghost" size="sm" onClick={() => setState(state === "empty" ? "filled" : "empty")}>{state === "empty" ? "Ver con datos" : "Ver sin hallazgos"}</Button>}
    >
      {TWO_INSIGHTS}
    </AIPanel>
  );
}

const MANY_INSIGHTS = [
  { type: "risk", title: "18 clientes frecuentes se pasaron de su fecha" },
  { type: "opportunity", title: "12 clientes compran cera cada visita" },
  { type: "recommendation", title: "Abre una silla más el viernes" },
  { type: "insight", title: "Los sábados se llenan antes de las 11" },
  { type: "risk", title: "Camilo perdió 3 clientes este mes" },
] as const;

export const aiPanelVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El contenedor de los hallazgos, con o sin sus extras. Toca uno.",
    items: [
      { id: "basic", label: "Solo hallazgos", note: "El título por defecto y las tarjetas en columna.", code: "<AIPanel>{insights}</AIPanel>", render: () => <Thumb width={384} height={340} scale={0.42}><AIPanel className="w-full max-w-sm">{TWO_INSIGHTS}</AIPanel></Thumb> },
      { id: "actions", label: "Con acciones", note: "actions a la derecha del título: actualizar, ver todo.", code: '<AIPanel actions={<AIButton size="xs" variant="subtle" label="Actualizar" />}>…</AIPanel>', render: () => <Thumb width={384} height={340} scale={0.42}><AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" actions={<AIButton size="xs" variant="subtle" label="Actualizar" />}>{TWO_INSIGHTS}</AIPanel></Thumb> },
      { id: "footer", label: "Con pie", note: "footer bajo una línea: el enlace al detalle.", code: '<AIPanel footer={<Button variant="ghost" size="sm">Ver los 6 hallazgos</Button>}>…</AIPanel>', render: () => <Thumb width={384} height={340} scale={0.42}><AIPanel className="w-full max-w-sm" description="Esta semana" footer={<Button variant="ghost" size="sm">Ver los 6 hallazgos</Button>}>{TWO_INSIGHTS}</AIPanel></Thumb> },
    ],
  },
  anatomy: {
    lead: "Una tarjeta teñida de primario con cuatro zonas.",
    render: () => (
      <Pinned pins={["top-3 left-3", "top-3 right-3", "top-24 left-3", "bottom-3 left-3"]} className="w-full max-w-md">
        <AIPanel title="Lo que ve Clipper" description="Sede Chapinero" actions={<AIButton size="xs" variant="subtle" label="Actualizar" />} footer={<Button variant="ghost" size="sm">Ver todo</Button>}>
          <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
        </AIPanel>
      </Pinned>
    ),
    marks: ["La cabecera: la marca de Clipper, `title` y `description`.", "`actions`, a la derecha.", "El cuerpo: los hijos en columna (o la espera o el vacío).", "`footer`, bajo una línea."],
  },
  states: {
    lead: "loading y empty sustituyen el cuerpo. Se recorren solos.",
    items: [
      { id: "filled", label: "Con hallazgos", render: () => <AIPanel className="w-full max-w-sm" title="Lo que ve Clipper">{TWO_INSIGHTS}</AIPanel> },
      { id: "loading", label: "Cargando", note: "loading pone el spinner y «Generando insights».", render: () => <AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" loading>{TWO_INSIGHTS}</AIPanel> },
      { id: "empty", label: "Vacío", note: "empty enseña el EmptyState por defecto.", render: () => <AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" empty>{TWO_INSIGHTS}</AIPanel> },
      { id: "custom-empty", label: "Vacío propio", note: "emptyState cuenta por qué no hay nada.", render: () => <AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" empty emptyState={<p className="py-8 text-center text-sm text-text-secondary">Con menos de 2 semanas de citas, Clipper todavía no ve patrones.</p>}>{TWO_INSIGHTS}</AIPanel> },
    ],
  },
  inAction: { lead: "El panel del resumen de la sucursal: actualizar recarga y el pie cambia a sin hallazgos.", hint: "Pulsa «Actualizar»", render: () => <PanelScene /> },
  rules: [
    {
      title: "Pocos hallazgos",
      bad: { note: "Cinco tarjetas seguidas: el panel se vuelve una lista que nadie lee.", render: () => <Thumb width={384} height={540} scale={0.37}><AIPanel className="w-full max-w-sm" title="Lo que ve Clipper">{MANY_INSIGHTS.map((insight) => <AIInsightCard key={insight.title} type={insight.type} title={insight.title} />)}</AIPanel></Thumb> },
      good: { note: "Dos que importan; el resto, en el pie.", render: () => <Thumb width={384} height={400} scale={0.5}><AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" footer={<Button variant="ghost" size="sm">Ver los 5 hallazgos</Button>}>{TWO_INSIGHTS}</AIPanel></Thumb> },
    },
    {
      title: "El vacío explica",
      bad: { note: "«Sin insights» a secas: ¿falló o no hay nada?", render: () => <Thumb width={384} height={300} scale={0.6}><AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" empty>{TWO_INSIGHTS}</AIPanel></Thumb> },
      good: { note: "Dice por qué no hay nada todavía.", render: () => <Thumb width={384} height={300} scale={0.6}><AIPanel className="w-full max-w-sm" title="Lo que ve Clipper" empty emptyState={<p className="py-8 text-center text-sm text-text-secondary">Con menos de 2 semanas de citas, Clipper todavía no ve patrones.</p>}>{TWO_INSIGHTS}</AIPanel></Thumb> },
    },
  ],
  checks: [
    { id: "few", title: "Pocos hallazgos", detail: "Dos o tres; el resto, en el pie con «Ver todo».", code: 'footer={<Button variant="ghost">Ver los 6</Button>}' },
    { id: "empty", title: "El vacío explica", detail: "Di por qué no hay nada (pocos datos), no solo «Sin insights».", code: "emptyState={…}" },
    { id: "title", title: "Título en la voz del producto", detail: "«Lo que ve Clipper», no «Insights estratégicos».", code: 'title="Lo que ve Clipper"' },
    { id: "nest", title: "Sin caja dentro de caja", detail: "No lo metas en otra Card: ya es una.", code: "<AIPanel />" },
  ],
  history: [MOLD_HISTORY, { date: "9 oct 2026", title: "La marca es el orbe", body: "La cabecera lleva la marca de Clipper." }, { date: "20 sep 2026", title: "Nace AIPanel", body: "Contenedor de hallazgos con espera y vacío." }],
};

/* ── AiAgentDrawer ─────────────────────────────────────────────────────────────────────── */

/** Un ancla como la de AdminShell: el panel es un hermano flex y la columna de al lado se estrecha. */
function DrawerHost({ context, initialOpen = true, customPanel }: { context: AiAgentContext; initialOpen?: boolean; customPanel?: React.ReactNode }) {
  const [open, setOpen] = React.useState(initialOpen);
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  return (
    <div style={PANEL_IN_FRAME} className="flex h-[440px] w-full gap-2 overflow-hidden rounded-2xl bg-background p-2 [container-type:inline-size]">
      <PanelScope>
      <ShellAgentPanelSlotProvider value={host}>
        <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
          <Button size="sm" className="self-start" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)}>
            {open ? "Cerrar Clipper" : "Abrir Clipper"}
          </Button>
          <p className="text-sm font-semibold text-text-primary">Agenda de hoy</p>
          <ul className="flex flex-col gap-1.5 text-xs text-text-secondary">
            <li>9:00 · Santiago Pérez · Fade</li>
            <li>9:45 · Andrés Gómez · Barba</li>
            <li>10:30 · Julián Torres · Corte clásico</li>
          </ul>
        </div>
        <AiAgentDrawer open={open} onOpenChange={setOpen} context={context} customPanel={customPanel} />
      </ShellAgentPanelSlotProvider>
      </PanelScope>
      <div ref={setHost} className="relative flex h-full shrink-0" />
    </div>
  );
}

const CUSTOM_PANEL = (
  <div className="flex h-full flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-5 shadow-card">
    <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Huecos de la semana</p>
    <p className="text-sm text-text-secondary">Con context=&quot;custom&quot; el cajón solo abre el hueco; el contenido es del producto.</p>
  </div>
);

const TODAY_PANEL = (
  <div className="flex h-full flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-5 shadow-card">
    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">Para hoy</p>
    <p className="text-sm text-text-primary">Andrés Gómez llega tarde a las 9:45.</p>
    <p className="text-sm text-text-primary">Camilo tiene 2 huecos después de las 3.</p>
  </div>
);

function DrawerThumb(props: React.ComponentProps<typeof DrawerHost>) {
  return <Thumb width={760} height={440} scale={0.38}><DrawerHost {...props} /></Thumb>;
}

export const aiAgentDrawerVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Contextos",
    lead: "context cambia el subtítulo, la caja y las sugerencias; custom entrega el hueco al producto.",
    items: [
      { id: "dashboard", label: "dashboard", note: "Asistente de plataforma.", code: '<AiAgentDrawer open={open} onOpenChange={setOpen} />', render: () => <Thumb width={760} height={440} scale={0.32}><DrawerHost context="dashboard" /></Thumb> },
      { id: "results", label: "results", note: "Asistente de análisis.", code: '<AiAgentDrawer context="results" … />', render: () => <Thumb width={760} height={440} scale={0.32}><DrawerHost context="results" /></Thumb> },
      { id: "custom", label: "custom", note: "El panel lo pone quien lo monta.", code: '<AiAgentDrawer context="custom" customPanel={<MiPanel />} … />', render: () => <Thumb width={760} height={440} scale={0.32}><DrawerHost context="custom" customPanel={CUSTOM_PANEL} /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Un hermano flex de la pantalla, no un overlay: la empuja al abrirse.",
    render: () => (
      <Pinned pins={["top-6 right-[42%]", "top-24 right-[20%]", "top-44 right-[20%]", "top-4 left-4"]} >
        <Thumb width={760} height={440} scale={0.54}><DrawerHost context="dashboard" /></Thumb>
      </Pinned>
    ),
    marks: ["La cabecera: el orbe de Clipper, su nombre, el contexto y cerrar.", "El saludo con el nombre de quien usa la app.", "La caja con el borde de luz y las sugerencias del contexto.", "La pantalla, que se estrecha en vez de taparse."],
  },
  states: {
    lead: "Abierto y cerrado: la columna recupera el ancho. Se recorren solos.",
    items: [
      { id: "open", label: "Abierto", note: "Ocupa AGENT_PANEL_WIDTH + OVERLAY_INSET.", render: () => <Thumb width={760} height={440} scale={0.5}><DrawerHost context="dashboard" /></Thumb> },
      { id: "closed", label: "Cerrado", note: "Ancho 0 e invisible: no queda nada que enfocar.", render: () => <Thumb width={760} height={440} scale={0.5}><DrawerHost context="dashboard" initialOpen={false} /></Thumb> },
    ],
  },
  inAction: { lead: "Abrir Clipper junto a la agenda de hoy: la agenda se estrecha y el panel cuenta lo del día, aparte de las citas.", hint: "Pulsa «Abrir Clipper»", render: () => <DrawerHost context="custom" customPanel={TODAY_PANEL} initialOpen={false} /> },
  keyboard: [
    { key: "Tab", does: "recorre cerrar, la caja y las sugerencias" },
    { key: "Enter", does: "en una sugerencia, la copia a la caja; en ✕, cierra" },
  ],
  rules: [
    {
      title: "El contexto de la pantalla",
      bad: { note: "En la agenda, sugerencias generales: el contexto no es el de la pantalla.", render: () => <DrawerThumb context="dashboard" /> },
      good: { note: "La agenda entrega su propio panel con lo del día.", render: () => <DrawerThumb context="custom" customPanel={TODAY_PANEL} /> },
    },
    {
      title: "custom trae su panel",
      bad: { note: "custom sin customPanel: un asistente vacío, sin caja ni ideas.", render: () => <DrawerThumb context="custom" /> },
      good: { note: "Con customPanel, el hueco lo llena el producto.", render: () => <DrawerThumb context="custom" customPanel={CUSTOM_PANEL} /> },
    },
  ],
  checks: [
    { id: "slot", title: "Dentro del shell", detail: "Necesita el ancla de AdminShell (ShellAgentPanelSlotProvider); fuera no tiene dónde pintarse.", code: "<ShellAgentPanelSlotProvider value={host}>" },
    { id: "chat", title: "Para conversar, ChatPanel", detail: "Este cajón no conversa: el chat de verdad es ChatPanel con el mismo movimiento.", code: "<ChatPanel open={open} />" },
    { id: "hidden", title: "Cerrado no se enfoca", detail: "aria-hidden e invisible al cerrar: revisa que Tab no entre.", code: "aria-hidden={!open}" },
    { id: "one", title: "Uno a la vez", detail: "No lo abras junto a un SidePanelShell: un panel lateral por pantalla.", code: "open={panel === \"clipper\"}" },
  ],
  history: [MOLD_HISTORY, { date: "9 oct 2026", title: "El orbe de Clipper en la cabecera", body: "La cabecera pasa al orbe único de IA." }, { date: "20 sep 2026", title: "Nace AiAgentDrawer", body: "Panel lateral que empuja la pantalla, con contextos y panel a medida." }],
};
