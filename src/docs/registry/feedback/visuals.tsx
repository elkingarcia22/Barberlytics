import * as React from "react";
import { toast } from "sonner";
import type { GlyphIcon } from "@/icons/glyphs";
import { ThemaIcon, iconComponent, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AttentionAction, AttentionStrip } from "@/components/feedback/AttentionStrip";
import { AttentionCenter, type AttentionTopic } from "@/components/feedback/AttentionCenter";
import { EmptyState } from "@/components/feedback/EmptyState";
import { EmptyStateActionButton } from "@/components/feedback/EmptyStateActionButton";
import { Spinner } from "@/components/feedback/Spinner";
import { ThemaToaster } from "@/components/feedback/ThemaToaster";
import { SkeletonList } from "@/components/feedback/Skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { DocVisual } from "../types";

/**
 * Los bloques visuales del grupo Feedback (avisos, estados vacíos, carga y toasts), con escenas de
 * la barbería y el mismo molde que la ficha de Botón.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const noop = () => undefined;
const BASE_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

/** Las franjas de avisos reciben el icono como componente (contrato de Lucide); aquí sale del registro. */
const glyph = (name: IconName): GlyphIcon => iconComponent(name) as unknown as GlyphIcon;

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
const person = (name: string) => (
  <Avatar className="size-8">
    <AvatarFallback>{initials(name)}</AvatarFallback>
  </Avatar>
);

/* ── AttentionStrip ────────────────────────────────────────────────────────────────────── */

function StripActions({ active, onToggle }: { active?: string | null; onToggle?: (id: string) => void }) {
  return (
    <>
      <AttentionAction icon={glyph("clock")} label="Sin confirmar" hint="Citas de hoy que el cliente aún no confirmó." value={4} tone="warning" active={active === "unconfirmed"} onClick={() => onToggle?.("unconfirmed")} />
      <AttentionAction icon={glyph("wallet")} label="Por cobrar" hint="Citas terminadas que siguen sin cuenta cerrada." value={2} tone="negative" active={active === "unpaid"} onClick={() => onToggle?.("unpaid")} />
    </>
  );
}

const STRIP_TONES = [
  { id: "warning", label: "Aviso", note: "Lo de siempre: hay cosas por mirar, nada se rompió.", title: "6 citas piden atención", detail: "Revisa antes de abrir", icon: "warning" as IconName },
  { id: "negative", label: "Negativo", note: "Algo ya se perdió o falló: dinero por cobrar, una no-asistencia.", title: "2 cuentas sin cobrar", detail: "Ciérralas antes del cuadre", icon: "error" as IconName },
  { id: "brand", label: "Marca", note: "Una oportunidad, no un problema: cumpleaños, huecos por llenar.", title: "3 huecos libres esta tarde", detail: "Ofrécelos a la lista de espera", icon: "sparkles" as IconName },
  { id: "positive", label: "Positivo", note: "Todo en orden: confirma que no hay nada pendiente.", title: "Día al día", detail: "Todas las citas confirmadas", icon: "success" as IconName },
  { id: "neutral", label: "Neutro", note: "Información sin urgencia.", title: "Cierre de caja a las 8:00 p. m.", detail: "Recordatorio diario", icon: "info" as IconName },
] as const;

function StripScene() {
  const [active, setActive] = React.useState<string | null>(null);
  const toggle = (id: string) => setActive((current) => (current === id ? null : id));
  const rows = [
    { id: "a1", name: "Santiago Pérez", time: "10:00", flag: "unconfirmed" },
    { id: "a2", name: "Mateo Rojas", time: "10:45", flag: "unpaid" },
    { id: "a3", name: "Andrés Gómez", time: "11:30", flag: "unconfirmed" },
    { id: "a4", name: "Julián Torres", time: "12:15", flag: null },
  ];
  const shown = active ? rows.filter((row) => row.flag === active) : rows;
  return (
    <div className="w-full max-w-xl space-y-3">
      <AttentionStrip label="Avisos de la agenda" icon={glyph("warning")} tone="warning" title="6 citas piden atención" detail="Toca un motivo para ver cuáles">
        <StripActions active={active} onToggle={toggle} />
      </AttentionStrip>
      <ul className="space-y-1.5">
        {shown.map((row) => (
          <li key={row.id} className="dos-rise flex items-center justify-between rounded-xl border border-border/60 bg-surface px-3 py-2 text-sm">
            <span className="font-medium text-text-primary">{row.name}</span>
            <span className="tabular-nums text-text-muted">{row.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const RULE_STRIP = "w-[300px]";

export const attentionStripVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un tono por ánimo: va en el filete y en el disco del icono, nunca en un lavado de toda la fila.",
    items: STRIP_TONES.map((tone) => ({
      id: tone.id,
      label: tone.label,
      note: tone.note,
      code: `<AttentionStrip tone="${tone.id}" label="Avisos" icon={Icon} title="${tone.title}" detail="${tone.detail}" />`,
      render: () => <AttentionStrip className="w-full" label={`Aviso ${tone.label}`} icon={glyph(tone.icon)} tone={tone.id} title={tone.title} detail={tone.detail} />,
    })),
  },
  anatomy: {
    lead: "Una sola fila sobre la misma superficie que las tarjetas: cuánto, qué hacer y un botón por motivo.",
    render: () => (
      <AttentionStrip className="w-full max-w-xl" label="Avisos de la agenda" icon={glyph("warning")} title="6 citas piden atención" detail="Revisa antes de abrir">
        <StripActions />
      </AttentionStrip>
    ),
    marks: [
      "El filete lateral lleva el tono del aviso.",
      "El disco del icono repite el tono al 10–15 %.",
      "La cifra (title) dice cuánto reclama atención; detail dice qué hacer.",
      "Cada AttentionAction es un motivo: icono, nombre, cifra y flecha, con su tooltip.",
    ],
    parts: [
      '[role="group"] > span[aria-hidden]',
      '[role="group"] > div.mr-auto > span:first-child',
      '[role="group"] > div.mr-auto > div',
      '[role="group"] > div:last-child button',
    ],
  },
  states: {
    lead: "La franja no cambia; cambian sus motivos. Se recorren solos.",
    items: [
      { id: "rest", label: "Motivos en reposo", note: "Cada botón lleva a sus casos.", render: () => <AttentionStrip className="w-full max-w-xl" label="Avisos" icon={glyph("warning")} title="6 citas piden atención" detail="Revisa antes de abrir"><StripActions /></AttentionStrip> },
      { id: "active", label: "Motivo puesto", note: "active pinta encendido el que además filtra la lista (aria-pressed).", render: () => <AttentionStrip className="w-full max-w-xl" label="Avisos" icon={glyph("warning")} title="6 citas piden atención" detail="Filtrando: sin confirmar"><StripActions active="unconfirmed" /></AttentionStrip> },
      { id: "alone", label: "Sin motivos", note: "Solo la cifra y la frase, para un aviso que no lleva a otra parte.", render: () => <AttentionStrip className="w-full max-w-xl" label="Aviso" icon={glyph("info")} tone="neutral" title="Cierre de caja a las 8:00 p. m." detail="Recordatorio diario" /> },
    ],
  },
  inAction: { lead: "Sobre la agenda del día: cada motivo filtra las citas que lo cumplen.", hint: "Toca «Sin confirmar» o «Por cobrar»", render: () => <StripScene /> },
  rules: [
    {
      title: "Una franja, no una por motivo",
      bad: { note: "Tres franjas del mismo tono apiladas: la pantalla grita tres veces.", render: () => <div className="flex flex-col gap-2"><AttentionStrip className={RULE_STRIP} label="Sin confirmar" icon={glyph("clock")} title="4 citas sin confirmar" detail="De hoy" /><AttentionStrip className={RULE_STRIP} label="Por cobrar" icon={glyph("wallet")} title="2 cuentas por cobrar" detail="Terminadas" /><AttentionStrip className={RULE_STRIP} label="Retrasos" icon={glyph("warning")} title="1 barbero retrasado" detail="Camilo" /></div> },
      good: { note: "Una franja con la cifra total y un botón por motivo.", render: () => <AttentionStrip className={RULE_STRIP} label="Avisos de la agenda" icon={glyph("warning")} title="6 citas piden atención" detail="Toca un motivo"><StripActions /></AttentionStrip> },
    },
    {
      title: "Dos o tres motivos",
      bad: { note: "Cinco motivos en la fila: se parte y ninguno se lee.", render: () => <AttentionStrip className={RULE_STRIP} label="Avisos" icon={glyph("warning")} title="17 avisos" detail="Revisa"><StripActions /><AttentionAction icon={glyph("phone")} label="Sin celular" hint="No reciben recordatorios." value={7} onClick={noop} /><AttentionAction icon={glyph("star")} label="Cumpleaños" hint="Esta semana." value={4} onClick={noop} /><AttentionAction icon={glyph("thumbsDown")} label="Reseñas" hint="Sin respuesta." value={1} onClick={noop} /></AttentionStrip> },
      good: { note: "Los dos que piden algo hoy; con más temas, AttentionCenter.", render: () => <AttentionStrip className={RULE_STRIP} label="Avisos" icon={glyph("warning")} title="6 citas piden atención" detail="Revisa antes de abrir"><StripActions /></AttentionStrip> },
    },
    {
      title: "El tono dice el ánimo",
      bad: { note: "Huecos libres en rojo: una oportunidad leída como problema.", render: () => <AttentionStrip className={RULE_STRIP} label="Huecos" icon={glyph("error")} tone="negative" title="3 huecos libres esta tarde" detail="Ofrécelos a la lista de espera" /> },
      good: { note: "Marca para lo que es una oportunidad; rojo, para lo que se perdió.", render: () => <AttentionStrip className={RULE_STRIP} label="Huecos" icon={glyph("sparkles")} tone="brand" title="3 huecos libres esta tarde" detail="Ofrécelos a la lista de espera" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa de un motivo al siguiente" },
    { key: "Enter / Espacio", does: "activa el motivo; si filtra, se anuncia con aria-pressed" },
    { key: "Foco", does: "abre el tooltip con lo que significa el motivo" },
  ],
  checks: [
    { id: "label", title: "La franja tiene nombre", detail: "role=\"group\" con un label que diga de qué son los avisos.", code: 'label="Avisos de la agenda"' },
    { id: "hint", title: "Cada motivo explica su cifra", detail: "hint dice qué cuenta, no repite el nombre.", code: 'hint="Citas de hoy que el cliente aún no confirmó."' },
    { id: "tone", title: "El tono dice el ánimo", detail: "negative solo si algo ya se perdió; warning para lo que se puede arreglar.", code: 'tone="warning"' },
    { id: "pressed", title: "Si filtra, que se note", detail: "active encendido mientras el filtro está puesto.", code: "active={filter === \"unconfirmed\"}" },
    { id: "short", title: "Dos o tres motivos", detail: "Con más, usa AttentionCenter: diecisiete motivos no gritan.", code: "<AttentionCenter topics={…} />" },
  ],
  history: [BASE_HISTORY, { date: "22 sep 2026", title: "Nace AttentionStrip", body: "La fila de avisos del home se vuelve pieza del sistema." }],
};

/* ── AttentionCenter ───────────────────────────────────────────────────────────────────── */

export const ATTENTION_TOPICS: readonly AttentionTopic[] = [
  {
    id: "drifting",
    icon: glyph("trendDown"),
    label: "Se están alejando",
    hint: "Pasó su ritmo de visita y no tienen cita.",
    count: 3,
    tone: "negative",
    action: { label: "Escribir a todos", icon: <ThemaIcon name="send" />, onSelect: noop },
    cases: [
      { id: "d1", title: "Santiago Pérez", leading: person("Santiago Pérez"), description: "Venía cada 3 semanas · hace 6", meta: "hace 42 días", action: { label: "Agendar", icon: <ThemaIcon name="calendarAdd" />, onSelect: noop }, onView: noop },
      { id: "d2", title: "Mateo Rojas", leading: person("Mateo Rojas"), description: "Corte y barba · siempre con Camilo", meta: "hace 35 días", action: { label: "Agendar", icon: <ThemaIcon name="calendarAdd" />, onSelect: noop }, onView: noop },
      { id: "d3", title: "Andrés Gómez", leading: person("Andrés Gómez"), description: "Cliente desde 2024", meta: "hace 30 días", onView: noop, detail: <p className="text-sm text-text-secondary">Dejó una reseña de 3 estrellas en su última visita: la espera fue larga.</p> },
    ],
  },
  {
    id: "unconfirmed",
    icon: glyph("clock"),
    label: "Citas sin confirmar",
    hint: "Son de mañana y el cliente no respondió el recordatorio.",
    count: 2,
    tone: "warning",
    cases: [
      { id: "u1", title: "Julián Torres", leading: person("Julián Torres"), description: "Mañana 9:00 a. m. · con Daniela", action: { label: "Llamar", icon: <ThemaIcon name="phone" />, onSelect: noop }, onView: noop },
      { id: "u2", title: "Felipe Castro", leading: person("Felipe Castro"), description: "Mañana 4:30 p. m. · con Mateo", action: { label: "Llamar", icon: <ThemaIcon name="phone" />, onSelect: noop }, onView: noop },
    ],
  },
  { id: "birthdays", icon: glyph("star"), label: "Cumplen años esta semana", hint: "Un mensaje con un detalle los trae de vuelta.", count: 4, tone: "brand", onOpen: noop },
  { id: "no-phone", icon: glyph("phone"), label: "Sin celular registrado", hint: "No reciben recordatorios.", count: 7, tone: "neutral", onOpen: noop },
  { id: "reviews", icon: glyph("thumbsDown"), label: "Reseñas por responder", hint: "Llevan más de dos días sin respuesta.", count: 1, tone: "warning", onOpen: noop },
];

const CENTER_PROPS = { label: "Lo que hay por atender en Clientes", calmTitle: "Todo al día", calmDetail: "No hay clientes por atender." } as const;

export const attentionCenterVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Cerrado dice cuánto y qué es lo más urgente; abierto ordena los temas por prioridad.",
    items: [
      { id: "closed", label: "Cerrado", note: "La frase de arriba: temas, casos y el más urgente.", code: "<AttentionCenter label=\"…\" topics={topics} calmTitle=\"Todo al día\" calmDetail=\"…\" />", render: () => <AttentionCenter className="w-full" {...CENTER_PROPS} topics={ATTENTION_TOPICS} /> },
      { id: "open", label: "Abierto", note: "defaultOpen: el acordeón con los temas del más urgente al menos.", code: "<AttentionCenter defaultOpen topics={topics} … />", render: () => <AttentionCenter className="w-full" {...CENTER_PROPS} topics={ATTENTION_TOPICS.slice(0, 2)} defaultOpen /> },
      { id: "calm", label: "En calma", note: "Sin casos: tono positivo y la frase de calma, sin acordeón.", code: "<AttentionCenter topics={[]} calmTitle=\"Todo al día\" calmDetail=\"No hay clientes por atender.\" />", render: () => <AttentionCenter className="w-full" {...CENTER_PROPS} topics={[]} /> },
    ],
  },
  anatomy: {
    lead: "Un solo elemento con filete, resumen y temas; cada tema abre su panel de casos.",
    render: () => <AttentionCenter className="w-full max-w-xl" {...CENTER_PROPS} topics={ATTENTION_TOPICS.slice(0, 3)} defaultOpen />,
    marks: [
      "El filete y el disco del icono, en el tono del tema más urgente.",
      "El resumen: cuántos temas, cuántos casos y cuál pesa más. Es el botón que abre (aria-expanded).",
      "Los temas, del más urgente al menos: el orden de topics es la prioridad.",
      "Cada tema con casos abre un panel lateral; sin casos, lleva a onOpen.",
    ],
    parts: [
      '[data-testid="attention-toggle"] > span:first-child',
      '[data-testid="attention-toggle"]',
      '[data-testid="attention-topics"] > ul',
      '[data-testid^="attention-topic-"]',
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "closed", label: "Cerrado", note: "Lo de siempre al entrar a la pantalla.", render: () => <AttentionCenter className="w-full max-w-xl" {...CENTER_PROPS} topics={ATTENTION_TOPICS} /> },
      { id: "open", label: "Abierto", note: "Cuatro temas y «ver más» para el resto.", render: () => <AttentionCenter className="w-full max-w-xl" {...CENTER_PROPS} topics={ATTENTION_TOPICS} defaultOpen /> },
      { id: "few", label: "Pocos temas", note: "Con visible bastan los que hay: no sale «ver más».", render: () => <AttentionCenter className="w-full max-w-xl" {...CENTER_PROPS} topics={ATTENTION_TOPICS.slice(0, 2)} defaultOpen /> },
      { id: "calm", label: "En calma", note: "Nada que atender: lo dice en positivo.", render: () => <AttentionCenter className="w-full max-w-xl" {...CENTER_PROPS} topics={[]} /> },
    ],
  },
  inAction: {
    lead: "Arriba de la lista de Clientes: abre «Se están alejando» y agenda desde el panel.",
    hint: "Abre el acordeón y toca un tema",
    render: () => (
      <div className="w-full max-w-xl space-y-3">
        <div>
          <p className="text-lg font-bold text-text-primary">Clientes</p>
          <p className="text-sm text-text-secondary">412 clientes · 38 nuevos este mes</p>
        </div>
        <AttentionCenter {...CENTER_PROPS} topics={ATTENTION_TOPICS} />
      </div>
    ),
  },
  rules: [
    {
      title: "El orden es la prioridad",
      bad: { note: "Lo neutro primero: el resumen destaca «sin celular» y no a quien se va.", render: () => <AttentionCenter className="w-[320px]" {...CENTER_PROPS} topics={[ATTENTION_TOPICS[3], ATTENTION_TOPICS[2], ATTENTION_TOPICS[0]]} defaultOpen /> },
      good: { note: "Lo que cuesta clientes hoy, arriba; lo de fondo, al final.", render: () => <AttentionCenter className="w-[320px]" {...CENTER_PROPS} topics={[ATTENTION_TOPICS[0], ATTENTION_TOPICS[2], ATTENTION_TOPICS[3]]} defaultOpen /> },
    },
    {
      title: "La calma se dice en positivo",
      bad: { note: "«Sin datos»: parece que algo falló al cargar.", render: () => <AttentionCenter className="w-[320px]" label="Lo que hay por atender" topics={[]} calmTitle="Sin datos" calmDetail="No hay elementos." /> },
      good: { note: "«Todo al día»: nada que atender es una buena noticia.", render: () => <AttentionCenter className="w-[320px]" {...CENTER_PROPS} topics={[]} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "va del resumen a cada tema y a «ver más»" },
    { key: "Enter / Espacio", does: "abre o cierra el acordeón; en un tema, abre su panel" },
    { key: "Escape", does: "cierra el panel de casos y devuelve el foco" },
  ],
  checks: [
    { id: "order", title: "El orden es la prioridad", detail: "Pasa los temas del más urgente al menos; la pieza no los reordena.", code: "topics={[drifting, unconfirmed, birthdays]}" },
    { id: "calm", title: "La calma se dice", detail: "calmTitle y calmDetail en positivo, no un hueco vacío.", code: 'calmTitle="Todo al día"' },
    { id: "hint", title: "Cada tema explica por qué importa", detail: "hint con la razón, no con el nombre otra vez.", code: 'hint="Pasó su ritmo de visita y no tienen cita."' },
    { id: "action", title: "Cada caso con su acción", detail: "La acción principal del caso; sin ella sale «Ver el caso».", code: 'action={{ label: "Agendar", onSelect }}' },
    { id: "not-filter", title: "No es un filtro", detail: "El panel es donde se atiende; la lista de abajo no cambia.", code: "cases={[…]}" },
  ],
  history: [{ date: "22 dic 2026", title: "En pantalla chica, temas y casos son pantallas", body: "«Volver» sube un nivel; antes había una flecha y una X." }, BASE_HISTORY, { date: "24 nov 2026", title: "Nace AttentionCenter", body: "Lo que hay por atender en un solo elemento: acordeón de temas por prioridad con cajón de casos." }],
};

/* ── EmptyState ────────────────────────────────────────────────────────────────────────── */

function ClientsEmptyScene() {
  const [query, setQuery] = React.useState("Sebastián");
  const clients = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres"];
  const shown = clients.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="w-full max-w-md space-y-3">
      <label className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-ring/50">
        <ThemaIcon name="search" size="sm" tone="muted" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar cliente" className="w-full bg-transparent outline-none placeholder:text-text-muted" placeholder="Buscar cliente" />
      </label>
      {shown.length ? (
        <ul className="space-y-1.5">
          {shown.map((name) => (
            <li key={name} className="rounded-xl border border-border/60 bg-surface px-3 py-2 text-sm font-medium text-text-primary">{name}</li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="search" iconTone="blue" title={`Nadie se llama «${query}»`} description="Busca por apellido o por celular, o crea al cliente ahora." action={<Button variant="outline" onClick={() => setQuery("")}>Quitar la búsqueda</Button>} />
      )}
    </div>
  );
}

export const emptyStateVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que no hay se explica y se ofrece qué hacer. Cuatro formas según por qué está vacío.",
    items: [
      { id: "first", label: "Primera vez", note: "Nada creado aún: ilustración, por qué importa y la acción.", code: '<EmptyState icon="scissors" title="Aún no hay servicios" description="…" action={<Button>Crear servicio</Button>} />', render: () => <EmptyState className="w-full p-3" title="Aún no hay servicios" description="Crea el primero." action={<Button size="sm"><ThemaIcon name="plus" />Crear servicio</Button>} /> },
      { id: "no-results", label: "Sin resultados", note: "Hay datos, pero el filtro no encuentra: ofrece quitarlo.", code: '<EmptyState icon="search" iconTone="blue" title="Ningún cliente coincide" action={<Button variant="outline">Quitar filtros</Button>} />', render: () => <EmptyState className="w-full p-3" title="Ningún cliente coincide" description="Prueba con otro nombre." action={<Button size="sm" variant="outline">Quitar filtros</Button>} /> },
      { id: "done", label: "Todo hecho", note: "Vacío porque se terminó: se celebra, sin acción.", code: '<EmptyState icon="success" iconTone="green" title="No hay cuentas por cobrar" />', render: () => <EmptyState className="w-full p-3" icon="success" iconTone="green" title="No hay cuentas por cobrar" /> },
      { id: "plain", label: "Solo texto", note: "Sin icono, para espacios estrechos como un panel.", code: '<EmptyState title="Sin notas" description="…" />', render: () => <EmptyState className="w-full p-3" title="Sin notas" description="Lo que escribas sobre este cliente se guarda aquí." /> },
    ],
  },
  anatomy: {
    lead: "Una tarjeta punteada: el borde dice «aquí irá algo», no «falta algo».",
    render: () => <EmptyState className="w-full max-w-md" icon="calendar" title="No hay citas hoy" description="La agenda de Camilo está libre. Comparte el enlace de reserva para llenarla." action={<Button data-anatomy-part="4"><ThemaIcon name="share" />Compartir enlace</Button>} />,
    marks: ["La ilustración Glass (icon + iconTone), opcional.", "El título dice qué no hay.", "La descripción dice por qué importa o qué pasará.", "La acción: una, la que llena el vacío."],
    parts: ['[data-slot="empty-state"] > :first-child', '[data-slot="empty-state"] > h3', '[data-slot="empty-state"] > p', null],
  },
  states: {
    lead: "La misma pieza cuenta tres razones distintas de estar vacía.",
    items: [
      { id: "first", label: "Nunca hubo", note: "Invita a crear.", render: () => <EmptyState className="w-full max-w-md" icon="loyalClients" title="Aún no hay clientes" description="Agrégalos a mano o impórtalos desde un archivo." action={<Button><ThemaIcon name="userAdd" />Agregar cliente</Button>} /> },
      { id: "filtered", label: "Filtrado", note: "Ofrece deshacer el filtro.", render: () => <EmptyState className="w-full max-w-md" icon="filter" iconTone="blue" title="Ningún cliente con esos filtros" action={<Button variant="outline">Quitar filtros</Button>} /> },
      { id: "cleared", label: "Despejado", note: "Se terminó todo: buena noticia.", render: () => <EmptyState className="w-full max-w-md" icon="success" iconTone="green" title="Seguimiento al día" description="No queda nadie por llamar esta semana." /> },
    ],
  },
  inAction: { lead: "Buscar a un cliente que no existe: el vacío propone quitar la búsqueda.", hint: "Borra el texto del buscador", render: () => <ClientsEmptyScene /> },
  rules: [
    {
      title: "Dice por qué está vacío",
      bad: { note: "«No hay datos» con un filtro puesto: parece que no hay clientes.", render: () => <EmptyState className="w-[280px] p-4" icon="filter" iconTone="blue" title="No hay datos" /> },
      good: { note: "Dice que es el filtro y ofrece quitarlo.", render: () => <EmptyState className="w-[280px] p-4" icon="filter" iconTone="blue" title="Ningún cliente con esos filtros" action={<Button size="sm" variant="outline">Quitar filtros</Button>} /> },
    },
    {
      title: "Una acción, la que llena el vacío",
      bad: { note: "Cuatro botones: el vacío se vuelve un menú.", render: () => <EmptyState className="w-[280px] p-4" title="Aún no hay servicios" action={<div className="flex flex-wrap justify-center gap-1.5"><Button size="sm">Crear</Button><Button size="sm">Importar</Button><Button size="sm">Plantillas</Button><Button size="sm">Ayuda</Button></div>} /> },
      good: { note: "Crear el primero; si hay dos caminos, el par de contorno.", render: () => <EmptyState className="w-[280px] p-4" title="Aún no hay servicios" description="Crea el primero: Fade bajo, Cejas…" action={<Button size="sm"><ThemaIcon name="plus" />Crear servicio</Button>} /> },
    },
    {
      title: "No es un error",
      bad: { note: "Un fallo de carga pintado como vacío: se cree que no hay citas.", render: () => <EmptyState className="w-[280px] p-4" icon="calendar" title="No hay citas" description="No se pudo cargar la agenda." /> },
      good: { note: "Si falló, Alert con el motivo y cómo intentarlo de nuevo.", render: () => <Alert variant="destructive" className="w-[280px]"><ThemaIcon name="error" /><AlertTitle>No se pudo cargar la agenda</AlertTitle><AlertDescription>Sin conexión con la sucursal Centro. Inténtalo de nuevo en un momento.</AlertDescription></Alert> },
    },
  ],
  checks: [
    { id: "why", title: "Dice por qué está vacío", detail: "No es lo mismo «aún no hay» que «ninguno coincide».", code: 'title="Ningún cliente coincide"' },
    { id: "one-action", title: "Una acción, la que llena el vacío", detail: "Si hay dos del mismo peso, usa EmptyStateActionButton.", code: "action={<Button>Crear servicio</Button>}" },
    { id: "heading", title: "El título es un encabezado", detail: "Se pinta como h3: que encaje en la jerarquía de la pantalla.", code: 'title="Aún no hay servicios"' },
    { id: "not-error", title: "No es un error", detail: "Si algo falló, usa Alert con el motivo; el vacío es un estado normal.", code: "<Alert variant=\"destructive\">" },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "La descripción va en text-secondary sobre surface-subtle: mídelo arriba.", code: "AA · texto normal" },
  ],
  history: [BASE_HISTORY, { date: "20 sep 2026", title: "Nace EmptyState", body: "Tarjeta punteada con ilustración Glass, título, descripción y acción." }],
};

/* ── EmptyStateActionButton ────────────────────────────────────────────────────────────── */

function LoadingPair() {
  const [loading, setLoading] = React.useState(false);
  React.useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1600);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <EmptyStateActionButton icon={loading ? <Spinner size="sm" tone="primary" label="Generando servicios" /> : <ThemaIcon name="sparkles" size="sm" />} disabled={loading} onClick={() => setLoading(true)}>
      {loading ? "Generando…" : "Sugerir con IA"}
    </EmptyStateActionButton>
  );
}

const PAIR = (
  <div className="flex flex-wrap justify-center gap-2">
    <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear servicio</EmptyStateActionButton>
    <EmptyStateActionButton icon={<ThemaIcon name="upload" size="sm" />}>Importar catálogo</EmptyStateActionButton>
  </div>
);

export const emptyStateActionButtonVisual: DocVisual = {
  variants: {
    lead: "Una píldora de contorno: invita sin competir con la acción primaria de la página.",
    items: [
      { id: "icon", label: "Con icono", note: "Lo habitual: el icono dice qué tipo de acción es.", code: '<EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear servicio</EmptyStateActionButton>', render: () => <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear servicio</EmptyStateActionButton> },
      { id: "text", label: "Solo texto", note: "Cuando el verbo ya lo dice todo.", code: "<EmptyStateActionButton>Ver plantillas</EmptyStateActionButton>", render: () => <EmptyStateActionButton>Ver plantillas</EmptyStateActionButton> },
      { id: "pair", label: "Par", note: "Dos caminos del mismo peso: crear a mano o importar.", code: '<div className="flex gap-2"><EmptyStateActionButton …>Crear servicio</EmptyStateActionButton><EmptyStateActionButton …>Importar catálogo</EmptyStateActionButton></div>', render: () => PAIR },
      { id: "ai", label: "Junto a la IA", note: "Comparte el hover con la alternativa de IA para leerse como par.", code: '<EmptyStateActionButton icon={<ThemaIcon name="sparkles" size="sm" />}>Sugerir con IA</EmptyStateActionButton>', render: () => <div className="flex flex-wrap justify-center gap-2"><EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear a mano</EmptyStateActionButton><EmptyStateActionButton icon={<ThemaIcon name="sparkles" size="sm" />}>Sugerir con IA</EmptyStateActionButton></div> },
    ],
  },
  anatomy: {
    lead: "Un botón nativo de 44 px de alto: borde, icono y texto. Todo lo demás lo hereda.",
    render: () => <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}><span data-anatomy-part="3">Crear servicio</span></EmptyStateActionButton>,
    marks: ["El borde neutro, que se tiñe de primario al pasar.", "El icono (prop icon), opcional.", "El texto: un verbo y la cosa."],
    parts: ["button", "button > svg", null],
  },
  states: {
    lead: "Es un <button> normal: sus estados se controlan desde fuera. Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Borde neutro y texto secundario.", render: () => <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear servicio</EmptyStateActionButton> },
      { id: "hover", label: "Al pasar", note: "Borde y texto primarios con un tinte al 5 %.", render: () => <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />} className="border-primary/40 bg-primary/5 text-primary">Crear servicio</EmptyStateActionButton> },
      { id: "focus", label: "Foco", note: "Anillo primario al 30 %.", render: () => <EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />} className="ring-2 ring-primary/30">Crear servicio</EmptyStateActionButton> },
      { id: "loading", label: "Trabajando", note: "disabled y un Spinner en lugar del icono. Tócalo.", render: () => <LoadingPair /> },
      { id: "disabled", label: "Deshabilitado", note: "Al 50 % y sin puntero.", render: () => <EmptyStateActionButton icon={<ThemaIcon name="upload" size="sm" />} disabled>Importar catálogo</EmptyStateActionButton> },
    ],
  },
  inAction: {
    lead: "Un catálogo vacío con dos caminos del mismo peso.",
    render: () => <EmptyState className="w-full max-w-md" icon="scissors" title="Aún no hay servicios" description="Crea el primero o importa el catálogo de otra sucursal." action={PAIR} />,
  },
  rules: [
    {
      title: "En par, el mismo peso",
      bad: { note: "Un botón lleno al lado de la píldora: el par deja de ser par.", render: () => <div className="flex flex-wrap justify-center gap-2"><Button><ThemaIcon name="plus" />Crear servicio</Button><EmptyStateActionButton icon={<ThemaIcon name="upload" size="sm" />}>Importar catálogo</EmptyStateActionButton></div> },
      good: { note: "Dos píldoras iguales: crear o importar, sin favorito.", render: () => PAIR },
    },
    {
      title: "Un verbo y la cosa",
      bad: { note: "«Nuevo» y «Aquí»: no dicen qué se crea ni adónde llevan.", render: () => <div className="flex flex-wrap justify-center gap-2"><EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Nuevo</EmptyStateActionButton><EmptyStateActionButton>Aquí</EmptyStateActionButton></div> },
      good: { note: "«Crear servicio», «Importar catálogo».", render: () => PAIR },
    },
    {
      title: "Solo dentro del vacío",
      bad: { note: "La píldora como acción de la página: se ve tibia junto al título.", render: () => <div className="flex w-[300px] items-center justify-between gap-2"><p className="font-heading text-lg font-bold text-text-primary">Servicios</p><EmptyStateActionButton icon={<ThemaIcon name="plus" size="sm" />}>Crear servicio</EmptyStateActionButton></div> },
      good: { note: "En la cabecera va un Button; la píldora, en el estado vacío.", render: () => <div className="flex w-[300px] items-center justify-between gap-2"><p className="font-heading text-lg font-bold text-text-primary">Servicios</p><Button size="sm"><ThemaIcon name="plus" />Crear servicio</Button></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega al botón y pasa al siguiente del par" },
    { key: "Enter / Espacio", does: "lo activa" },
  ],
  checks: [
    { id: "verb", title: "Un verbo y la cosa", detail: "«Crear servicio», no «Nuevo» ni «Aquí».", code: "Crear servicio" },
    { id: "loading", title: "Mientras trabaja, se apaga", detail: "disabled y un Spinner con label para el lector.", code: '<Spinner size="sm" label="Generando servicios" />' },
    { id: "weight", title: "No es la primaria de la página", detail: "Si es la única acción del vacío, un Button normal se lee mejor.", code: "action={<Button>Crear servicio</Button>}" },
    { id: "pair", title: "En par, mismo peso", detail: "Dos EmptyStateActionButton juntos; no mezcles con un Button primario.", code: '<div className="flex gap-2">…</div>' },
  ],
  history: [BASE_HISTORY, { date: "20 sep 2026", title: "Nace EmptyStateActionButton", body: "La píldora de contorno para el par de opciones del estado vacío." }],
};

/* ── Spinner ───────────────────────────────────────────────────────────────────────────── */

function ChargeButton() {
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setBusy(false), 1800);
    return () => window.clearTimeout(timer);
  }, [busy]);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">Corte y barba · Mateo Rojas</p>
          <p className="text-xs text-text-muted">Con Camilo · 45 min</p>
        </div>
        <p className="text-sm font-bold tabular-nums text-text-primary">$45.000</p>
      </div>
      <Button className="mt-4 w-full" disabled={busy} onClick={() => setBusy(true)}>
        {busy ? <Spinner size="sm" tone="inverse" label="Cobrando la cuenta" /> : <ThemaIcon name="cashRegister" />}
        {busy ? "Cobrando…" : "Cobrar $45.000"}
      </Button>
    </div>
  );
}

/** La lista de clientes que llega: con un giro en medio o con la forma de lo que viene. */
function LoadingClients({ skeleton }: { skeleton: boolean }) {
  return (
    <div className="flex h-[170px] w-[280px] flex-col rounded-2xl border border-border/60 bg-surface p-4">
      <p className="text-sm font-semibold text-text-primary">Clientes de hoy</p>
      {skeleton ? <SkeletonList rows={3} className="mt-3" /> : <div className="flex flex-1 items-center justify-center"><Spinner size="lg" label="Cargando clientes" /></div>}
    </div>
  );
}

function ManySpinners({ many }: { many: boolean }) {
  const rows = ["Santiago Pérez", "Mateo Rojas", "Julián Torres"];
  return (
    <div className="flex w-[260px] flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-4">
      <span className="flex items-center gap-2 text-sm font-semibold text-text-primary">Enviando recordatorios{!many && <Spinner size="sm" label="Enviando recordatorios" />}</span>
      {rows.map((name) => <span key={name} className="flex items-center justify-between text-sm text-text-secondary">{name}{many && <Spinner size="xs" label={`Enviando a ${name}`} />}</span>)}
    </div>
  );
}

export const spinnerVisual: DocVisual = {
  variants: {
    lead: "Tres tonos según el fondo: el arco toma el color del texto que lo rodea.",
    items: [
      { id: "default", label: "default", note: "Sobre superficies: el gris del texto secundario.", code: "<Spinner />", render: () => <Spinner /> },
      { id: "primary", label: "primary", note: "Cuando la carga es lo protagonista, en el color de marca.", code: '<Spinner tone="primary" />', render: () => <Spinner tone="primary" /> },
      { id: "inverse", label: "inverse", note: "Dentro de un botón primario.", code: '<Button disabled><Spinner size="sm" tone="inverse" />Guardando…</Button>', render: () => <Button disabled><Spinner size="sm" tone="inverse" />Guardando…</Button> },
    ],
  },
  anatomy: {
    lead: "Un arco que gira sobre su pista, y un texto que solo oye el lector de pantalla.",
    render: () => <Spinner size="lg" tone="primary" label="Cargando la agenda" />,
    marks: ["La pista: el círculo completo al 20 %.", "El arco: un cuarto de vuelta en currentColor; con reduced motion se queda quieto.", "El texto sr-only (label) dentro de role=\"status\"."],
    parts: ['[role="status"] circle', '[role="status"] path', null],
  },
  sizes: {
    lead: "Cuatro tamaños; elige por el texto que acompaña. Pasa por encima para medirlos.",
    items: [
      { id: "xs", label: "xs", note: "12 px · dentro de un chip", render: () => <Spinner size="xs" /> },
      { id: "sm", label: "sm", note: "16 px · dentro de un botón", render: () => <Spinner size="sm" /> },
      { id: "md", label: "md", note: "24 px · una tarjeta", render: () => <Spinner size="md" /> },
      { id: "lg", label: "lg", note: "32 px · una región entera", render: () => <Spinner size="lg" /> },
    ],
  },
  cases: {
    lead: "Para acciones; para cargar contenido, el sistema usa skeleton.",
    items: [
      { id: "button", label: "En un botón", note: "Sustituye al icono y el botón se apaga.", code: '<Button disabled><Spinner size="sm" tone="inverse" label="Cobrando" />Cobrando…</Button>', render: () => <Button disabled><Spinner size="sm" tone="inverse" label="Cobrando" />Cobrando…</Button> },
      { id: "inline", label: "Junto a un texto", note: "Un proceso corto que se anuncia en la línea.", code: '<span className="flex items-center gap-2"><Spinner size="sm" />Enviando recordatorios…</span>', render: () => <span className="flex items-center gap-2 text-sm text-text-secondary"><Spinner size="sm" label="Enviando recordatorios" />Enviando recordatorios…</span> },
      { id: "ghost", label: "En un botón de contorno", note: "Tono default sobre fondo claro.", code: '<Button variant="outline" disabled><Spinner size="sm" />Exportando…</Button>', render: () => <Button variant="outline" disabled><Spinner size="sm" label="Exportando" />Exportando…</Button> },
    ],
  },
  inAction: { lead: "Cobrar una cuenta: el botón trabaja y no se puede pulsar dos veces.", hint: "Toca «Cobrar»", render: () => <ChargeButton /> },
  rules: [
    {
      title: "Para contenido, skeleton",
      bad: { note: "Un giro en medio de la tarjeta: no se sabe qué llega ni cuánto ocupa.", render: () => <LoadingClients skeleton={false} /> },
      good: { note: "El skeleton dibuja la lista que viene: no salta al llegar.", render: () => <LoadingClients skeleton /> },
    },
    {
      title: "El botón que espera, apagado",
      bad: { note: "Gira, pero se puede volver a tocar: cobro doble.", render: () => <Button><Spinner size="sm" tone="inverse" label="Cobrando" />Cobrar $45.000</Button> },
      good: { note: "disabled y el texto en gerundio mientras trabaja.", render: () => <Button disabled><Spinner size="sm" tone="inverse" label="Cobrando la cuenta" />Cobrando…</Button> },
    },
    {
      title: "Uno por zona que carga",
      bad: { note: "Un giro por fila: la tarjeta parpadea entera.", render: () => <ManySpinners many /> },
      good: { note: "Un solo Spinner junto al proceso que corre.", render: () => <ManySpinners many={false} /> },
    },
  ],
  checks: [
    { id: "label", title: "Dice qué carga", detail: "label concreto para el lector: «Cobrando la cuenta», no solo «Cargando».", code: 'label="Cobrando la cuenta"' },
    { id: "disabled", title: "El control que espera, apagado", detail: "El botón con Spinner lleva disabled: nada de doble cobro.", code: "<Button disabled>" },
    { id: "tone", title: "Tono según el fondo", detail: "inverse sobre primario; default o primary sobre superficie.", code: 'tone="inverse"' },
    { id: "skeleton", title: "Para contenido, skeleton", detail: "Una lista o una tarjeta que llega se pinta con su skeleton, no con un Spinner.", code: "<QueryBoundary skeleton={…}>" },
    { id: "motion", title: "Quieto con reduced motion", detail: "Ya lo hace solo: no le pongas tu propia animación.", code: "motion-reduce:animate-none" },
  ],
  history: [BASE_HISTORY, { date: "16 dic 2026", title: "Spinner solo para acciones", body: "La carga de contenido pasa a skeleton en toda la plataforma." }, { date: "22 sep 2026", title: "Nace Spinner", body: "Arco sobre pista en cuatro tamaños y tres tonos, con role=\"status\"." }],
};

/* ── ThemaToaster ──────────────────────────────────────────────────────────────────────── */

const STAGE_TOASTER = "doc-toaster-stage";
const ANATOMY_TOASTER = "doc-toaster-anatomy";
const ANATOMY_TOAST = "doc-toast-anatomy";
/** Sonner fija 356 px; dentro del marco cabe uno más angosto. */
const TOAST_WIDTH = { "--width": "min(300px, calc(100% - 24px))" } as React.CSSProperties;

/** Un marco con transform: la pila de su propio toaster se coloca dentro, no sobre la página. */
function ToastFrame({ id, children, className }: { id: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`relative w-full max-w-xl overflow-hidden rounded-3xl border border-border/60 bg-surface-subtle [transform:translateZ(0)] ${className ?? ""}`}>
      <ThemaToaster id={id} topOffset={12} position="top-center" style={TOAST_WIDTH} />
      {children}
    </div>
  );
}

function AnatomyToast() {
  React.useEffect(() => {
    toast("Cita cancelada", {
      id: ANATOMY_TOAST,
      toasterId: ANATOMY_TOASTER,
      duration: Infinity,
      description: "Santiago Pérez · hoy 4:30 p. m. con Camilo.",
      action: { label: "Deshacer", onClick: noop },
    });
    return () => {
      toast.dismiss(ANATOMY_TOAST);
    };
  }, []);
  return <ToastFrame id={ANATOMY_TOASTER} className="h-36 min-w-[320px]" />;
}

function CheckoutScene() {
  const send = () => toast.success("Cuenta cobrada", { toasterId: STAGE_TOASTER, description: "Mateo Rojas pagó $45.000 en efectivo." });
  const cancel = () =>
    toast("Cita cancelada", {
      toasterId: STAGE_TOASTER,
      description: "Julián Torres · 5:00 p. m. Se avisó por SMS.",
      action: { label: "Deshacer", onClick: () => toast.success("Cita restaurada", { toasterId: STAGE_TOASTER }) },
    });
  const fail = () => toast.error("No se pudo enviar el recibo", { toasterId: STAGE_TOASTER, description: "El correo de Andrés Gómez rebotó." });
  return (
    <ToastFrame id={STAGE_TOASTER} className="flex h-72 flex-col justify-end p-5">
      <p className="text-sm font-semibold text-text-primary">Caja · martes 17</p>
      <p className="mb-3 text-xs text-text-muted">Los avisos salen arriba, dentro de este marco.</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={send}><ThemaIcon name="cashRegister" />Cobrar</Button>
        <Button variant="outline" onClick={cancel}><ThemaIcon name="close" />Cancelar cita</Button>
        <Button variant="outline" onClick={fail}><ThemaIcon name="mail" />Enviar recibo</Button>
      </div>
    </ToastFrame>
  );
}

const KINDS = [
  { id: "default", label: "Normal", note: "Lo que pasó, sin juicio: «Recordatorio enviado».", code: 'toast("Recordatorio enviado")', fire: () => toast("Recordatorio enviado", { description: "Santiago Pérez lo recibirá por SMS." }) },
  { id: "success", label: "Éxito", note: "Confirma lo que acaba de pasar.", code: 'toast.success("Cita agendada")', fire: () => toast.success("Cita agendada", { description: "Mateo Rojas · jueves 10:00 a. m. con Daniela." }) },
  { id: "info", label: "Info", note: "Algo que conviene saber.", code: 'toast.info("Hay una versión nueva de la reserva")', fire: () => toast.info("Hay una versión nueva de la reserva") },
  { id: "warning", label: "Aviso", note: "Se puede seguir, pero ojo.", code: 'toast.warning("La caja cierra en 15 minutos")', fire: () => toast.warning("La caja cierra en 15 minutos") },
  { id: "error", label: "Error", note: "Lo que falló y, si hay, qué hacer.", code: 'toast.error("No se pudo cobrar")', fire: () => toast.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba otro medio." }) },
] as const;

type RuleToastKind = "default" | "error";

/** Un aviso quieto dentro de su marco: el toaster real, con su id para no tocar la pila de la app. */
function RuleToast({ id, kind = "default", title, description, undo }: { id: string; kind?: RuleToastKind; title: string; description?: string; undo?: boolean }) {
  React.useEffect(() => {
    const options = { id, toasterId: id, duration: Infinity, description, action: undo ? { label: "Deshacer", onClick: noop } : undefined };
    if (kind === "error") toast.error(title, options);
    else toast(title, options);
    return () => {
      toast.dismiss(id);
    };
  }, [id, kind, title, description, undo]);
  return <ToastFrame id={id} className="h-32 w-[300px]" />;
}

export const themaToasterVisual: DocVisual = {
  variants: {
    lead: "Toca uno: sale arriba a la derecha, bajo la cabecera. El fondo es siempre sobrio; el tipo va en el icono.",
    items: KINDS.map((kind) => ({ id: kind.id, label: kind.label, note: kind.note, code: kind.code, render: () => <Button variant="outline" onClick={() => kind.fire()}><ThemaIcon name="notification" />Mostrar «{kind.label}»</Button> })),
  },
  anatomy: {
    lead: "Un aviso con todas sus partes, quieto dentro de su propio marco.",
    render: () => <AnatomyToast />,
    marks: ["El icono del tipo (en Normal, ninguno).", "El título: lo que pasó.", "La descripción con el dato concreto.", "La acción para deshacer o ir al resultado.", "El botón de cerrar, siempre presente."],
    parts: ["[data-sonner-toast] [data-icon]", "[data-sonner-toast] [data-title]", "[data-sonner-toast] [data-description]", "[data-sonner-toast] [data-button]", "[data-sonner-toast] [data-close-button]"],
  },
  states: {
    lead: "Un aviso de carga se resuelve en su sitio con el mismo id. Toca para verlo.",
    items: [
      { id: "loading", label: "Cargando → listo", note: "toast.loading y luego toast.success con su id.", render: () => <Button variant="outline" onClick={() => { const id = toast.loading("Exportando la nómina…"); window.setTimeout(() => toast.success("Nómina lista", { id, description: "nomina-diciembre.xlsx" }), 1400); }}><ThemaIcon name="download" />Exportar nómina</Button> },
      { id: "promise", label: "Con promesa", note: "toast.promise encadena carga, éxito y error.", render: () => <Button variant="outline" onClick={() => toast.promise(new Promise<void>((resolve) => window.setTimeout(resolve, 1200)), { loading: "Guardando horario…", success: "Horario guardado", error: "No se pudo guardar" })}><ThemaIcon name="clock" />Guardar horario</Button> },
      { id: "action", label: "Con deshacer", note: "action para volver atrás sin un diálogo de confirmación.", render: () => <Button variant="outline" onClick={() => toast("Servicio archivado", { description: "«Afeitado clásico» ya no sale en la reserva.", action: { label: "Deshacer", onClick: () => toast.success("Servicio restaurado") } })}><ThemaIcon name="close" />Archivar servicio</Button> },
    ],
  },
  inAction: { lead: "La caja con su propio toaster (id) dentro del marco, como hace la reserva en línea.", hint: "Cobra, cancela o falla un envío", render: () => <CheckoutScene /> },
  rules: [
    {
      title: "La descripción trae el dato",
      bad: { note: "«Error» a secas: no dice qué falló ni qué hacer.", render: () => <RuleToast id="doc-toast-rule-vague" kind="error" title="Error" /> },
      good: { note: "Qué falló, a quién y cómo seguir.", render: () => <RuleToast id="doc-toast-rule-concrete" kind="error" title="No se pudo cobrar" description="La tarjeta de Mateo Rojas fue rechazada. Prueba otro medio." /> },
    },
    {
      title: "Lo reversible, con deshacer",
      bad: { note: "Archivado y punto: si fue sin querer, hay que buscarlo.", render: () => <RuleToast id="doc-toast-rule-noundo" title="Servicio archivado" description="«Cejas» ya no sale en la reserva." /> },
      good: { note: "Deshacer en el aviso, sin diálogo previo.", render: () => <RuleToast id="doc-toast-rule-undo" title="Servicio archivado" description="«Cejas» ya no sale en la reserva." undo /> },
    },
  ],
  keyboard: [
    { key: "Alt + T", does: "lleva el foco a la pila de avisos" },
    { key: "Tab", does: "recorre la acción y el botón de cerrar de cada aviso" },
    { key: "Enter / Espacio", does: "activa la acción o cierra" },
    { key: "Escape", does: "sale de la pila y devuelve el foco a donde estaba" },
  ],
  checks: [
    { id: "once", title: "Montado una sola vez", detail: "En el root de la app; un segundo sin id pinta cada aviso dos veces.", code: "<ThemaToaster />" },
    { id: "own", title: "Superficies embebidas con su id", detail: "La reserva monta el suyo y le manda los avisos con toasterId.", code: '<ThemaToaster id="booking" /> · toast("…", { toasterId: "booking" })' },
    { id: "concrete", title: "La descripción trae el dato", detail: "Quién, cuánto, cuándo: «Mateo Rojas pagó $45.000».", code: 'description: "Mateo Rojas pagó $45.000 en efectivo."' },
    { id: "undo", title: "Lo reversible, con deshacer", detail: "Archivar o cancelar se deshace desde el aviso, sin diálogo previo.", code: 'action: { label: "Deshacer", onClick: restore }' },
    { id: "not-only", title: "No es la única señal", detail: "Un error de formulario va junto al campo; el toast solo lo repite.", code: "<FormMessage />" },
  ],
  history: [BASE_HISTORY, { date: "21 dic 2026", title: "Arriba al centro en pantalla chica", body: "Por debajo de 1024 px los avisos salen arriba al centro y se descartan hacia arriba, como en la app. Con `position` se sigue fijando a mano." }, { date: "9 oct 2026", title: "Toasters con id", body: "Los avisos de la reserva salen dentro de su marco con un toaster propio." }, { date: "20 sep 2026", title: "Nace ThemaToaster", body: "Sonner arriba a la derecha, bajo la cabecera, sin richColors." }],
};
