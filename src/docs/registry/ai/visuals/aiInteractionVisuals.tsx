import * as React from "react";
import { AIButton, AILoader, AiAnalyzingState, AiGeneratedBadge, AiSparkGlyph, Chip, ClipperOrb, SaveIndicator, type SaveStatus } from "@/components/ai-interaction";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { DocVisual } from "../../types";
import { Labeled, MOLD_HISTORY, Pinned, SCENE_CARD, Thumb } from "./kit";

/**
 * Los bloques visuales de las piezas pequeñas de IA (Chip, AIButton, AILoader, AiAnalyzingState,
 * AiGeneratedBadge, AiSparkGlyph, ClipperOrb y SaveIndicator), con escenas de la barbería.
 */

/* ── Chip ──────────────────────────────────────────────────────────────────────────────── */

const SEGMENTS = [
  { id: "all", label: "Todos", count: 248 },
  { id: "frequent", label: "Frecuentes", count: 96 },
  { id: "risk", label: "En riesgo", count: 18 },
  { id: "new", label: "Nuevos", count: 12 },
] as const;

function SegmentChips() {
  const [active, setActive] = React.useState<string>("frequent");
  const [extra, setExtra] = React.useState(true);
  const current = SEGMENTS.find((segment) => segment.id === active) ?? SEGMENTS[0];
  return (
    <div className={SCENE_CARD}>
      <p className="text-sm font-semibold text-text-primary">Clientes</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Segmentos">
        {SEGMENTS.map((segment) => (
          <Chip key={segment.id} label={segment.label} count={segment.count} selected={segment.id === active} tone="primary" onClick={() => setActive(segment.id)} />
        ))}
      </div>
      <div className="mt-3 flex min-h-7 flex-wrap items-center gap-2">
        {extra ? <Chip label="Barbero: Mateo" icon="users" removable onRemove={() => setExtra(false)} size="sm" /> : <button type="button" onClick={() => setExtra(true)} className="text-xs text-text-muted underline-offset-4 hover:underline">Volver a filtrar por Mateo</button>}
      </div>
      <p className="mt-3 text-sm text-text-secondary">{current.count} clientes{extra ? " de Mateo" : ""} en «{current.label}».</p>
    </div>
  );
}

export const chipVisual: DocVisual = {
  variants: {
    title: "Tonos",
    lead: "El tono dice de qué habla el chip; la forma es siempre la misma. Toca uno.",
    items: [
      { id: "default", label: "default", note: "Un dato neutro: el barbero, el día.", code: '<Chip label="Barbero: Mateo" icon="users" />', render: () => <Chip label="Barbero: Mateo" icon="users" /> },
      { id: "primary", label: "primary", note: "Filtros que se eligen: el elegido se rellena.", code: '<Chip label="Frecuentes" tone="primary" selected onClick={…} />', render: () => <Chip label="Frecuentes" tone="primary" count={96} selected onClick={() => {}} /> },
      { id: "ai", label: "ai", note: "Lo que propone Clipper: el texto lleva el gradiente de IA.", code: '<Chip label="Sugerido por Clipper" tone="ai" icon="sparkles" />', render: () => <Chip label="Sugerido por Clipper" tone="ai" icon="sparkles" /> },
      { id: "positive", label: "positive", note: "Algo que salió bien.", code: '<Chip label="Volvió a tiempo" tone="positive" />', render: () => <Chip label="Volvió a tiempo" tone="positive" icon="success" /> },
      { id: "warning", label: "warning", note: "Algo que pide mirar.", code: '<Chip label="Lleva 45 días" tone="warning" />', render: () => <Chip label="Lleva 45 días" tone="warning" icon="clock" /> },
      { id: "negative", label: "negative", note: "Algo que se perdió.", code: '<Chip label="No vino" tone="negative" />', render: () => <Chip label="No vino" tone="negative" icon="error" /> },
    ],
  },
  anatomy: {
    lead: "Una pastilla con hasta cuatro partes; solo el texto es obligatorio.",
    render: () => (
      <Pinned pins={["-top-3 left-1", "-top-3 left-1/3", "-top-3 right-8", "-top-3 -right-2"]}>
        <Chip label="Frecuentes" icon="users" count={96} removable onRemove={() => {}} />
      </Pinned>
    ),
    marks: ["Icono (`icon`): un nombre del registro de ThemaIcon.", "Texto (`label`): corto, se recorta si no cabe.", "Contador (`count`): cuántos hay detrás del filtro.", "Quitar (`removable` + `onRemove`): un botón aparte, con su propio nombre."],
  },
  sizes: {
    lead: "Dos tamaños. Pasa por encima para medirlos.",
    items: [
      { id: "sm", label: "sm", note: "Filtros aplicados bajo la cabecera", render: () => <Chip label="Barbero: Mateo" icon="users" size="sm" removable onRemove={() => {}} /> },
      { id: "md", label: "md", note: "Segmentos y sugerencias", render: () => <Chip label="Barbero: Mateo" icon="users" removable onRemove={() => {}} /> },
    ],
  },
  cases: {
    lead: "Lo que se arma con el chip en la barbería.",
    items: [
      { id: "segments", label: "Segmentos con contador", note: "Con onClick es un botón con aria-pressed.", code: '<Chip label="En riesgo" count={18} tone="primary" selected={active === "risk"} onClick={() => setActive("risk")} />', render: () => <div className="flex gap-2"><Chip label="Todos" count={248} tone="primary" onClick={() => {}} /><Chip label="En riesgo" count={18} tone="primary" selected onClick={() => {}} /></div> },
      { id: "applied", label: "Filtro aplicado", note: "Se quita con su ✕ sin abrir el panel de filtros.", code: '<Chip label="Servicio: Fade" size="sm" removable onRemove={clear} />', render: () => <Chip label="Servicio: Fade" icon="scissors" size="sm" removable onRemove={() => {}} /> },
      { id: "ai-idea", label: "Idea de Clipper", note: "Una pregunta para arrancar el chat.", code: '<Chip label="¿Quién no ha vuelto?" tone="ai" icon="sparkles" onClick={ask} />', render: () => <Chip label="¿Quién no ha vuelto?" tone="ai" icon="sparkles" onClick={() => {}} /> },
    ],
  },
  states: {
    lead: "Lo que cambia con las props. Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Con onClick: se puede elegir.", render: () => <Chip label="Frecuentes" tone="primary" count={96} onClick={() => {}} /> },
      { id: "selected", label: "Elegido", note: "selected rellena el chip y anuncia aria-pressed.", render: () => <Chip label="Frecuentes" tone="primary" count={96} selected onClick={() => {}} /> },
      { id: "removable", label: "Con quitar", note: "El ✕ es otro botón: «Remove Frecuentes».", render: () => <Chip label="Frecuentes" tone="primary" removable onRemove={() => {}} /> },
      { id: "disabled", label: "Deshabilitado", note: "No se elige ni se quita.", render: () => <Chip label="Frecuentes" tone="primary" count={96} disabled onClick={() => {}} /> },
    ],
  },
  inAction: { lead: "Partir la clientela en segmentos y quitar un filtro sin abrir el panel.", hint: "Elige un segmento o quita el barbero", render: () => <SegmentChips /> },
  keyboard: [
    { key: "Tab", does: "llega al chip (si tiene onClick) y luego a su ✕" },
    { key: "Enter / Espacio", does: "elige el chip o lo quita, según cuál tenga el foco" },
  ],
  checks: [
    { id: "pressed", title: "Elegir se anuncia", detail: "Un chip que filtra lleva onClick: así es botón con aria-pressed, no un div pintado.", code: "selected={active} onClick={…}" },
    { id: "remove-name", title: "El ✕ dice qué quita", detail: "Su nombre es «Remove + label»: el label debe bastar solo.", code: 'label="Barbero: Mateo"' },
    { id: "short", title: "Texto corto", detail: "Dos o tres palabras; el chip se recorta y lo que sobra no se lee.", code: 'label="En riesgo"' },
    { id: "tone", title: "El tono no es lo único", detail: "Un icono o el texto dicen lo mismo que el color.", code: 'tone="negative" icon="error"' },
    { id: "group", title: "Los segmentos en un grupo", detail: "Envuelve los chips que se eligen en role=\"group\" con nombre.", code: 'role="group" aria-label="Segmentos"' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace Chip", body: "Pastilla con tono, contador y quitar, para filtros y sugerencias de IA." }],
};

/* ── AIButton ──────────────────────────────────────────────────────────────────────────── */

const SUMMARY_DELAY_MS = 1600;

function SummaryScene() {
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, SUMMARY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <div className={SCENE_CARD}>
      <p className="text-sm font-semibold text-text-primary">Santiago Pérez</p>
      <p className="text-xs text-text-muted">14 visitas · última hace 32 días</p>
      <div className="mt-4 min-h-[60px] text-sm text-text-secondary">
        {done ? <p className="dos-rise">Viene cada 4 semanas por fade y barba con Mateo; esta vez se pasó 4 días. Pide la cita del sábado a primera hora.</p> : <p className="text-text-muted">Sin resumen todavía.</p>}
      </div>
      <AIButton
        className="mt-3"
        size="sm"
        label={loading ? "Resumiendo…" : done ? "Rehacer el resumen" : "Resumir con Clipper"}
        variant={done ? "outline" : "primary"}
        loading={loading}
        onClick={() => {
          setDone(false);
          setLoading(true);
        }}
      />
    </div>
  );
}

export const aiButtonVisual: DocVisual = {
  variants: {
    lead: "La misma acción de IA con cuatro pesos. Toca uno.",
    items: [
      { id: "primary", label: "primary", note: "El poste de Clipper: degradado con franjas. Una por pantalla.", code: '<AIButton label="Resumir con Clipper" />', render: () => <AIButton label="Resumir con Clipper" /> },
      { id: "secondary", label: "secondary", note: "El filo con el degradado que da la vuelta y el orbe delante.", code: '<AIButton label="Sugerir horario" variant="secondary" />', render: () => <AIButton label="Sugerir horario" variant="secondary" /> },
      { id: "outline", label: "outline", note: "Igual que secondary; para acompañar a un botón normal.", code: '<AIButton label="Redactar mensaje" variant="outline" />', render: () => <AIButton label="Redactar mensaje" variant="outline" /> },
      { id: "subtle", label: "subtle", note: "Fantasma con el orbe: dentro de una tarjeta o una fila.", code: '<AIButton label="Explicar" variant="subtle" size="sm" />', render: () => <AIButton label="Explicar" variant="subtle" size="sm" /> },
    ],
  },
  anatomy: {
    lead: "Un Button en píldora con la marca de Clipper y, si hace falta, una línea de ayuda.",
    render: () => (
      <Pinned pins={["-top-3 left-5", "-top-3 left-1/2", "-bottom-1 left-0"]}>
        <AIButton label="Sugerir horario" variant="secondary" helperText="Usa las últimas 8 visitas." />
      </Pinned>
    ),
    marks: ["La marca: el orbe en los de contorno; en primary el propio fondo es el poste.", "El texto: verbo + qué hace, con el gradiente en los de contorno.", "helperText: de dónde saca la IA lo que va a usar."],
  },
  sizes: {
    lead: "De xs a lg. Pasa por encima para medirlos.",
    items: [
      { id: "xs", label: "xs", note: "Dentro de una fila", render: () => <AIButton label="Sugerir" size="xs" variant="secondary" /> },
      { id: "sm", label: "sm", note: "Tarjetas y cajones", render: () => <AIButton label="Sugerir" size="sm" variant="secondary" /> },
      { id: "md", label: "md", note: "Por defecto", render: () => <AIButton label="Sugerir" variant="secondary" /> },
      { id: "lg", label: "lg", note: "Portadas y kiosco", render: () => <AIButton label="Sugerir" size="lg" variant="secondary" /> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", render: () => <AIButton label="Resumir con Clipper" /> },
      { id: "loading", label: "Trabajando", note: "loading bloquea, pone aria-busy y deja el texto con el spinner.", render: () => <AIButton label="Resumiendo…" loading /> },
      { id: "outline-loading", label: "Trabajando (contorno)", note: "El filo deja de girar mientras espera.", render: () => <AIButton label="Buscando huecos…" variant="secondary" loading /> },
      { id: "disabled", label: "Deshabilitado", note: "Sin datos no hay qué resumir: se apaga el degradado.", render: () => <AIButton label="Resumir con Clipper" disabled helperText="Necesita al menos una visita." /> },
    ],
  },
  inAction: { lead: "Pedirle a Clipper el resumen de un cliente y rehacerlo.", hint: "Pulsa «Resumir»", render: () => <SummaryScene /> },
  keyboard: [
    { key: "Tab", does: "llega al botón" },
    { key: "Enter / Espacio", does: "lanza la acción de IA" },
  ],
  checks: [
    { id: "verb", title: "Dice qué hace", detail: "Verbo y objeto: «Resumir con Clipper», no «IA» ni «Magia».", code: 'label="Resumir con Clipper"' },
    { id: "one", title: "Un primary por pantalla", detail: "El poste llama mucho; los demás van en secondary o subtle.", code: 'variant="secondary"' },
    { id: "busy", title: "La espera se anuncia", detail: "loading pone aria-busy y bloquea el doble clic.", code: "loading={pending}" },
    { id: "source", title: "De dónde sale", detail: "helperText dice qué datos usa, para que se confíe en el resultado.", code: 'helperText="Usa las últimas 8 visitas."' },
    { id: "motion", title: "Quieto con «reducir movimiento»", detail: "Las franjas y el filo se paran; revísalo con la preferencia activa.", code: "prefers-reduced-motion" },
  ],
  history: [MOLD_HISTORY, { date: "13 oct 2026", title: "El orbe ya no se daña", body: "El orbe del botón usa franjas de CSS a tamaño chico y el borde gira." }, { date: "20 sep 2026", title: "Nace AIButton", body: "Button en píldora con el degradado de IA y su propio estado de carga." }],
};

/* ── AILoader ──────────────────────────────────────────────────────────────────────────── */

export const aiLoaderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Tres formas de decir «la IA está en ello», según el hueco. Toca una.",
    items: [
      { id: "inline", label: "inline", note: "Una línea con spinner, junto a un texto.", code: '<AILoader variant="inline" />', render: () => <AILoader variant="inline" status="generating" /> },
      { id: "block", label: "block", note: "Bloque punteado con líneas de esqueleto, donde irá el texto.", code: '<AILoader status="analyzing" />', render: () => <Thumb width={384} height={170} scale={0.75}><AILoader status="analyzing" className="w-full max-w-sm" /></Thumb> },
      { id: "card", label: "card", note: "Tarjeta con título, detalle y barra si hay progreso.", code: '<AILoader variant="card" progress={60} description="…" />', render: () => <Thumb width={384} height={170} scale={0.75}><AILoader variant="card" status="analyzing" progress={60} description="Leyendo 248 clientes" className="w-full max-w-sm" /></Thumb> },
    ],
  },
  anatomy: {
    lead: "La tarjeta, que es la forma completa.",
    render: () => (
      <Pinned pins={["-top-2 left-4", "-top-2 left-24", "top-9 -right-2", "-bottom-2 left-1/2"]} className="w-full max-w-sm">
        <AILoader variant="card" status="thinking" description="Cruzando citas y ventas" />
      </Pinned>
    ),
    marks: ["La baldosa con la chispa sobre el gradiente.", "El rótulo: el de `status` o el `label` propio, y `description` debajo.", "El spinner: solo mientras `status` es thinking.", "Barra con `progress` o, sin él, dos líneas de esqueleto."],
  },
  states: {
    lead: "status cambia lo que se lee y lo que se mueve. Se recorren solos.",
    items: [
      { id: "thinking", label: "thinking", note: "Gira el spinner; sin progreso, esqueleto.", render: () => <AILoader variant="card" status="thinking" description="Revisando la agenda de la semana" className="w-full max-w-sm" /> },
      { id: "analyzing", label: "analyzing", note: "Con progress la barra dice cuánto falta.", render: () => <AILoader variant="card" status="analyzing" progress={35} description="Clientes leídos: 87 de 248" className="w-full max-w-sm" /> },
      { id: "generating", label: "generating", note: "Ya escribe: casi lista.", render: () => <AILoader variant="card" status="generating" progress={80} description="Redactando el mensaje" className="w-full max-w-sm" /> },
      { id: "complete", label: "complete", note: "Terminó: sin spinner, la barra llena.", render: () => <AILoader variant="card" status="complete" progress={100} description="18 clientes en riesgo" className="w-full max-w-sm" /> },
      { id: "error", label: "error", note: "Falló: el rótulo lo dice y se quita el spinner.", render: () => <AILoader variant="card" status="error" description="Vuelve a intentarlo en un momento" className="w-full max-w-sm" /> },
    ],
  },
  checks: [
    { id: "live", title: "Se anuncia solo", detail: "Lleva role=\"status\" y aria-live: no le pongas otro encima.", code: 'role="status"' },
    { id: "label", title: "Rótulo propio", detail: "Di qué hace en la barbería, no «Procesando información».", code: 'label="Buscando huecos el sábado"' },
    { id: "progress", title: "Progreso solo si es real", detail: "Sin un número de verdad, deja el esqueleto.", code: "progress={read / total * 100}" },
    { id: "swap", title: "Ocupa el sitio del resultado", detail: "block va donde irá el texto, para que no salte al llegar.", code: '<AILoader variant="block" />' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace AILoader", body: "Tres formas (inline, block, card) y cinco estados de la espera de IA." }],
};

/* ── AiAnalyzingState ──────────────────────────────────────────────────────────────────── */

const ANALYSIS_STEPS = [
  { title: "Leyendo las visitas", detail: "Visitas", at: 20 },
  { title: "Midiendo el ritmo de cada cliente", detail: "Clientes", at: 55 },
  { title: "Buscando quién se pasó de su fecha", detail: "Retrasos", at: 85 },
  { title: "Listo: 18 clientes para llamar", detail: "Resumen", at: 100 },
] as const;

function AnalysisScene() {
  const reduced = useReducedMotion();
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    const timer = window.setInterval(() => setStep((value) => (value + 1) % ANALYSIS_STEPS.length), reduced ? 3200 : 1700);
    return () => window.clearInterval(timer);
  }, [reduced]);
  const current = ANALYSIS_STEPS[step];
  return <AiAnalyzingState className="w-full max-w-md" title={current.title} detail={current.detail} progress={current.at} caption="Clipper revisa 248 clientes de la sede Chapinero." />;
}

export const aiAnalyzingStateVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma espera, en grande o en una línea. Toca una.",
    items: [
      { id: "panel", label: "panel", note: "Cuando la espera ocupa la pantalla o el cajón.", code: '<AiAnalyzingState title="Midiendo el ritmo" progress={55} detail="Clientes" />', render: () => <Thumb width={384} height={310} scale={0.46}><AiAnalyzingState className="w-full max-w-sm" title="Midiendo el ritmo de cada cliente" progress={55} detail="Clientes" caption="248 clientes de Chapinero." /></Thumb> },
      { id: "inline", label: "inline", note: "Una tarjeta que se rehace: la chispa y el titular.", code: '<AiAnalyzingState variant="inline" title="Rehaciendo el resumen" />', render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el resumen" /> },
    ],
  },
  anatomy: {
    lead: "El panel, con el filo del gradiente de IA alrededor.",
    render: () => (
      <Pinned pins={["top-6 left-1/2", "top-24 left-1/4", "bottom-20 right-4", "bottom-8 left-1/2"]} className="w-full max-w-sm">
        <AiAnalyzingState title="Buscando quién se pasó" progress={70} detail="Retrasos" caption="Clipper revisa 248 clientes." />
      </Pinned>
    ),
    marks: ["La chispa: el orbe de Clipper pensando.", "El titular (`title`): cambia con un fundido a cada paso.", "`detail` y el porcentaje sobre la barra de `progress`.", "`caption`: qué está pasando, en una línea."],
  },
  states: {
    lead: "Lo que se ve según las props que llegan. Se recorren solos.",
    items: [
      { id: "indeterminate", label: "Sin progreso", note: "Sin progress no hay barra: una espera que no sabe cuánto le queda.", render: () => <AiAnalyzingState className="w-full max-w-sm" title="Preparando la propuesta" caption="Puede tardar unos segundos." /> },
      { id: "progress", label: "Con progreso", note: "progress y detail ponen la barra y su rótulo.", render: () => <AiAnalyzingState className="w-full max-w-sm" title="Leyendo las visitas" progress={20} detail="Visitas" /> },
      { id: "almost", label: "Casi listo", render: () => <AiAnalyzingState className="w-full max-w-sm" title="Buscando quién se pasó de su fecha" progress={85} detail="Retrasos" caption="Faltan 37 clientes." /> },
      { id: "inline", label: "En línea", note: "La forma chica no lleva barra: solo el titular.", render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el resumen de Mateo Rojas" /> },
    ],
  },
  inAction: { lead: "El análisis de retención avanzando: el titular cuenta cada paso y la barra sigue.", render: () => <AnalysisScene /> },
  checks: [
    { id: "steps", title: "El titular cuenta el paso", detail: "Cámbialo al avanzar: se lee como secuencia, no como barra que sube sola.", code: 'title={step.title}' },
    { id: "live", title: "Una sola región viva", detail: "Ya es role=\"status\" con aria-live polite: no la anides en otra.", code: 'role="status"' },
    { id: "real", title: "Progreso real o nada", detail: "Si no sabes cuánto falta, no pases progress.", code: "progress={undefined}" },
    { id: "one", title: "La única espera de IA", detail: "No mezcles con Spinner ni con AILoader en la misma pantalla.", code: "<AiAnalyzingState />" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace AiAnalyzingState", body: "El «dame un momento» de la IA, sacado de la importación con IA." }],
};

/* ── AiGeneratedBadge ──────────────────────────────────────────────────────────────────── */

function DraftRow({ title, body, ai }: { title: string; body: string; ai?: boolean }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1 border-b border-border/60 py-3 last:border-b-0">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
        {title}
        {ai && <AiGeneratedBadge />}
      </div>
      <p className="text-sm text-text-primary">{body}</p>
    </div>
  );
}

export const aiGeneratedBadgeVisual: DocVisual = {
  variants: {
    title: "Dónde va",
    lead: "Siempre el mismo orbe; cambia el rótulo que lo acompaña.",
    items: [
      { id: "label", label: "En el rótulo", note: "Junto al rótulo en versalitas, no junto al título.", code: '<span>Mensaje 1 <AiGeneratedBadge /></span>', render: () => <DraftRow title="Mensaje 1" body="Hola Andrés, te guardamos el sábado a las 9." ai /> },
      { id: "field", label: "En un campo", note: "En la etiqueta de un campo que rellenó Clipper.", code: '<Label>Nota <AiGeneratedBadge /></Label>', render: () => <div className="flex items-center gap-1.5 text-sm font-medium text-text-primary">Nota de la visita <AiGeneratedBadge /></div> },
      { id: "list", label: "En una lista", note: "Marca cuáles salieron de la IA y cuáles escribió alguien.", code: "{draft.byAi && <AiGeneratedBadge />}", render: () => <div className="w-full max-w-sm"><DraftRow title="Borrador 1" body="Te extrañamos, Julián." ai /><DraftRow title="Borrador 2" body="Escrito por Daniela." /></div> },
    ],
  },
  anatomy: {
    lead: "Una marca de procedencia, sin pastilla ni texto a la vista.",
    render: () => (
      <Pinned pins={["-top-4 -left-3", "-top-4 left-6"]}>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">Mensaje 1 <AiGeneratedBadge /></div>
      </Pinned>
    ),
    marks: ["El rótulo de la tarjeta, que es de quien lo usa.", "El orbe de Clipper quieto a 14 px, con «Generado por Clipper» para lectores de pantalla y en el tooltip."],
  },
  cases: {
    lead: "Lo que dice la marca en la barbería.",
    items: [
      { id: "message", label: "Mensaje de seguimiento", note: "El borrador que propuso Clipper.", code: '<AiGeneratedBadge />', render: () => <DraftRow title="WhatsApp a Mateo Rojas" body="¿Te guardamos el corte del viernes?" ai /> },
      { id: "summary", label: "Resumen de la ficha", note: "El resumen del cliente, para leerlo con cuidado.", code: '<AiGeneratedBadge />', render: () => <DraftRow title="Sobre Santiago" body="Prefiere fade bajo y la primera hora." ai /> },
    ],
  },
  checks: [
    { id: "sr", title: "Se oye la procedencia", detail: "Lleva «Generado por Clipper» en sr-only; no la quites.", code: '<span className="sr-only">Generado por Clipper</span>' },
    { id: "label", title: "Junto al rótulo", detail: "Va en la línea del rótulo, no pegada al título.", code: "{label} <AiGeneratedBadge />" },
    { id: "static", title: "No es un botón", detail: "No lleva onClick: si se quiere rehacer, al lado va un AIButton.", code: '<AIButton variant="subtle" />' },
    { id: "rules", title: "Solo para lo que hizo la IA", detail: "Una regla fija (más de 45 días) no es IA: no la marques.", code: "byAi && <AiGeneratedBadge />" },
  ],
  history: [MOLD_HISTORY, { date: "9 oct 2026", title: "Solo el orbe", body: "Pasa a ser el orbe de Clipper sin pastilla ni texto, con tooltip." }],
};

/* ── AiSparkGlyph ──────────────────────────────────────────────────────────────────────── */

export const aiSparkGlyphVisual: DocVisual = {
  variants: {
    lead: "La marca de «IA trabajando» en sus dos sitios. Toca una.",
    items: [
      { id: "panel", label: "Panel", note: "A 42 px, con halo y anillo: el centro de una espera grande.", code: "<AiSparkGlyph />", render: () => <AiSparkGlyph /> },
      { id: "inline", label: "En línea", note: "A 18 px y sin halo, junto a un texto.", code: "<AiSparkGlyph size={18} />", render: () => <span className="flex items-center gap-2 text-sm font-semibold text-ai-gradient"><AiSparkGlyph size={18} />Rehaciendo</span> },
    ],
  },
  sizes: {
    lead: "Desde 32 px lleva halo; por debajo va limpio. Pasa por encima para medirlos.",
    items: [
      { id: "18", label: "18", note: "Junto a una línea", render: () => <AiSparkGlyph size={18} /> },
      { id: "24", label: "24", note: "Cabecera de tarjeta", render: () => <AiSparkGlyph size={24} /> },
      { id: "42", label: "42", note: "Panel de espera", render: () => <AiSparkGlyph size={42} /> },
      { id: "64", label: "64", note: "Pantalla vacía", render: () => <AiSparkGlyph size={64} /> },
    ],
  },
  cases: {
    lead: "Dónde aparece.",
    items: [
      { id: "card", label: "Tarjeta rehaciéndose", note: "Con su texto al lado, que es lo que se lee.", code: '<AiSparkGlyph size={18} /> Rehaciendo el resumen', render: () => <span className="flex items-center gap-2 text-sm text-text-secondary"><AiSparkGlyph size={18} />Rehaciendo el resumen de Andrés</span> },
      { id: "empty", label: "Espera en el cajón", note: "Grande, en el centro, sobre su titular.", code: "<AiSparkGlyph size={42} />", render: () => <div className="flex flex-col items-center gap-2"><AiSparkGlyph size={42} /><span className="text-sm font-semibold text-ai-gradient">Buscando huecos</span></div> },
    ],
  },
  checks: [
    { id: "text", title: "Nunca solo", detail: "Es decorativo: el texto de al lado dice qué hace la IA.", code: "<AiSparkGlyph size={18} /> Rehaciendo" },
    { id: "working", title: "Solo mientras trabaja", detail: "Siempre está pensando; para una marca quieta usa ClipperOrb idle.", code: '<ClipperOrb state="idle" />' },
    { id: "size", title: "Halo desde 32 px", detail: "Por debajo va sin halo: no lo fuerces.", code: "size={18}" },
    { id: "motion", title: "Quieto con «reducir movimiento»", detail: "El giro se para con la preferencia activa.", code: "prefers-reduced-motion" },
  ],
  history: [MOLD_HISTORY, { date: "9 oct 2026", title: "Es el orbe pensando", body: "Deja de ser una chispa propia: es ClipperOrb en estado thinking." }],
};

/* ── ClipperOrb ────────────────────────────────────────────────────────────────────────── */

const ORB_STATES = ["idle", "listening", "thinking"] as const;
const ORB_LABEL: Record<(typeof ORB_STATES)[number], string> = { idle: "En reposo", listening: "Escuchando", thinking: "Pensando" };

function OrbCycle() {
  const reduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % ORB_STATES.length), 2400);
    return () => window.clearInterval(timer);
  }, [reduced]);
  const state = ORB_STATES[index];
  return (
    <div className="flex flex-col items-center gap-4">
      <ClipperOrb size={120} state={state} />
      <div className="flex gap-1.5" role="group" aria-label="Estado del orbe">
        {ORB_STATES.map((item, i) => (
          <button key={item} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="rounded-full border border-border px-3 py-1 text-xs font-medium text-text-secondary transition-colors aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {ORB_LABEL[item]}
          </button>
        ))}
      </div>
    </div>
  );
}

export const clipperOrbVisual: DocVisual = {
  variants: {
    lead: "Las formas del orbe: sus tres estados con halo y la versión limpia. Toca una.",
    items: [
      { id: "idle", label: "idle", note: "Gira despacio y respira: está, pero no hace nada.", code: '<ClipperOrb size={96} />', render: () => <ClipperOrb size={96} state="idle" /> },
      { id: "listening", label: "listening", note: "Gira rápido y late: está oyendo (modo voz).", code: '<ClipperOrb size={96} state="listening" />', render: () => <ClipperOrb size={96} state="listening" /> },
      { id: "thinking", label: "thinking", note: "El halo se aviva: prepara la respuesta.", code: '<ClipperOrb size={96} state="thinking" />', render: () => <ClipperOrb size={96} state="thinking" /> },
      { id: "bare", label: "bare", note: "Sin halo ni anillo, junto al nombre.", code: '<ClipperOrb size={20} bare />', render: () => <span className="flex items-center gap-2 text-sm font-semibold text-text-primary"><ClipperOrb size={20} bare />Clipper</span> },
    ],
  },
  anatomy: {
    lead: "El poste de barbería hecho esfera de vidrio.",
    render: () => (
      <Pinned pins={["top-0 left-0", "top-1/2 -right-3", "bottom-2 left-1/2"]}>
        <ClipperOrb size={128} />
      </Pinned>
    ),
    marks: ["El halo: el resplandor del gradiente de IA, que se aviva al pensar.", "El anillo de vidrio que lo bordea (se quita con bare).", "Las franjas del poste a 45°, que suben sin salto."],
  },
  sizes: {
    lead: "Hasta 28 px las franjas son de CSS; desde ahí, el dibujo completo. Pasa por encima para medirlos.",
    items: [
      { id: "20", label: "20", note: "Junto al nombre (bare)", render: () => <ClipperOrb size={20} bare /> },
      { id: "32", label: "32", note: "Cabecera de panel", render: () => <ClipperOrb size={32} /> },
      { id: "64", label: "64", note: "Saludo del chat", render: () => <ClipperOrb size={64} /> },
      { id: "128", label: "128", note: "Portada y voz", render: () => <ClipperOrb size={128} /> },
    ],
  },
  states: {
    lead: "Los tres estados lado a lado, al mismo tamaño.",
    items: ORB_STATES.map((state) => ({ id: state, label: ORB_LABEL[state], note: `state="${state}"`, render: () => <Labeled label={state}><ClipperOrb size={88} state={state} /></Labeled> })),
  },
  inAction: { lead: "Lo que hace el orbe en una conversación por voz: reposo, escucha y piensa.", hint: "Elige un estado", render: () => <OrbCycle /> },
  checks: [
    { id: "state", title: "El estado es verdad", detail: "listening solo con el micrófono abierto; thinking solo mientras responde.", code: 'state={listening ? "listening" : "idle"}' },
    { id: "bare", title: "Chico va bare", detail: "Por debajo de 32 px quita halo y anillo.", code: "<ClipperOrb size={20} bare />" },
    { id: "name", title: "Con su nombre al lado", detail: "Es presencia, no icono: lo que se lee es «Clipper».", code: "<ClipperOrb bare size={20} /> Clipper" },
    { id: "motion", title: "Quieto con «reducir movimiento»", detail: "El giro y el latido se paran con la preferencia activa.", code: "prefers-reduced-motion" },
    { id: "one", title: "Uno grande por pantalla", detail: "Dos orbes de 120 px compiten; el segundo baja a 32.", code: "size={32}" },
  ],
  history: [MOLD_HISTORY, { date: "13 oct 2026", title: "Franjas de CSS a tamaño chico", body: "Hasta 28 px el orbe usa franjas de CSS y ya no se ve roto en botones." }, { date: "9 oct 2026", title: "Nace el orbe de Clipper", body: "Una sola marca de IA en toda la plataforma: el poste hecho esfera." }],
};

/* ── SaveIndicator ─────────────────────────────────────────────────────────────────────── */

const SAVE_STATES: readonly SaveStatus[] = ["idle", "saving", "saved", "error", "offline"];

function NoteScene() {
  const [note, setNote] = React.useState("Fade bajo, barba al 2. Prefiere el sábado temprano.");
  const [status, setStatus] = React.useState<SaveStatus>("saved");
  React.useEffect(() => {
    if (status !== "saving") return;
    const timer = window.setTimeout(() => setStatus(note.trim() ? "saved" : "error"), 900);
    return () => window.clearTimeout(timer);
  }, [status, note]);
  return (
    <div className={SCENE_CARD}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-text-primary">Nota de Julián Torres</p>
        <SaveIndicator status={status} timestamp="hace un momento" label={status === "error" ? "La nota no puede ir vacía" : undefined} />
      </div>
      <textarea
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          setStatus("saving");
        }}
        aria-label="Nota del cliente"
        rows={3}
        className="mt-3 w-full resize-none rounded-xl border border-input bg-transparent p-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

export const saveIndicatorVisual: DocVisual = {
  variants: {
    lead: "Con texto, con la hora o solo el icono. Toca uno.",
    items: [
      { id: "full", label: "Con texto", note: "Lo normal en la cabecera de un formulario.", code: '<SaveIndicator status="saved" />', render: () => <SaveIndicator status="saved" /> },
      { id: "timestamp", label: "Con la hora", note: "timestamp sale solo cuando está guardado.", code: '<SaveIndicator status="saved" timestamp="10:42 a. m." />', render: () => <SaveIndicator status="saved" timestamp="10:42 a. m." /> },
      { id: "label", label: "Texto propio", note: "label dice qué se guardó.", code: '<SaveIndicator status="saved" label="Horario guardado" />', render: () => <SaveIndicator status="saved" label="Horario guardado" /> },
      { id: "compact", label: "compact", note: "Solo el icono, para una fila apretada.", code: '<SaveIndicator status="saving" compact />', render: () => <SaveIndicator status="saving" compact /> },
    ],
  },
  anatomy: {
    lead: "Un icono y un texto que se anuncian solos.",
    render: () => (
      <Pinned pins={["-top-4 -left-2", "-top-4 left-10", "-top-4 right-0"]}>
        <SaveIndicator status="saved" timestamp="10:42 a. m." />
      </Pinned>
    ),
    marks: ["El icono del estado (gira al guardar).", "El texto: el del estado o `label`.", "`timestamp`, solo en saved."],
  },
  states: {
    lead: "status cambia icono, color y texto. Se recorren solos.",
    items: SAVE_STATES.map((status) => ({ id: status, label: status, render: () => <SaveIndicator status={status} timestamp="hace un momento" /> })),
  },
  inAction: { lead: "Escribir la nota de un cliente: guarda solo y avisa si algo sale mal.", hint: "Escribe o borra todo", render: () => <NoteScene /> },
  checks: [
    { id: "live", title: "Se anuncia solo", detail: "role=\"status\" con aria-live polite: no repitas el aviso con un toast.", code: 'role="status"' },
    { id: "error", title: "El error dice qué hacer", detail: "Con label cuenta qué falló, no solo «Error al guardar».", code: 'label="Sin conexión: se guardará al volver"' },
    { id: "color", title: "No solo color", detail: "Cada estado cambia también de icono y de texto.", code: 'status="error"' },
    { id: "place", title: "Un solo indicador por formulario", detail: "En la cabecera, junto al título de lo que se edita.", code: "<SaveIndicator status={status} />" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace SaveIndicator", body: "Cinco estados del guardado automático en una línea." }],
};
