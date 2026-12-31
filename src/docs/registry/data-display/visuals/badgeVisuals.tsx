import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, type StatusType } from "@/components/data-display/StatusBadge";
import { StatusBadge as AnimatedStatusBadge, type StatusState } from "@/components/status-badge";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { TicketCard } from "@/components/data-display/TicketCard";
import { JourneyLoop, type JourneyLoopStep } from "@/components/data-display/JourneyLoop";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de las piezas de estado y avance del grupo Datos (StatusBadge, el animado,
 * ProgressRing, TicketCard y JourneyLoop), con escenas de la barbería y el molde de Botón.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const BASE_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

/* ── StatusBadge ───────────────────────────────────────────────────────────────────────── */

const STATUSES: { id: StatusType; label: string; note: string }[] = [
  { id: "active", label: "Activo", note: "Un servicio en la reserva, un barbero trabajando." },
  { id: "completed", label: "Cobrada", note: "Algo que terminó bien." },
  { id: "pending", label: "Sin confirmar", note: "Espera una respuesta." },
  { id: "warning", label: "Llega tarde", note: "Algo que mirar." },
  { id: "error", label: "No vino", note: "Algo que se perdió o falló." },
  { id: "info", label: "Primera visita", note: "Un dato para saber." },
  { id: "inactive", label: "Archivado", note: "Fuera de uso, sin juicio." },
];

const APPOINTMENTS = [
  { id: "a1", name: "Santiago Pérez", time: "10:00", status: "completed" as StatusType, label: "Cobrada" },
  { id: "a2", name: "Mateo Rojas", time: "10:45", status: "active" as StatusType, label: "En la silla" },
  { id: "a3", name: "Andrés Gómez", time: "11:30", status: "pending" as StatusType, label: "Sin confirmar" },
  { id: "a4", name: "Julián Torres", time: "12:15", status: "error" as StatusType, label: "No vino" },
];

export const statusBadgeVisual: DocVisual = {
  variants: {
    lead: "Un estado por tono; el texto lo pone la pantalla con label. Toca uno.",
    items: STATUSES.map((status) => ({ id: status.id, label: status.id, note: status.note, code: `<StatusBadge status="${status.id}" label="${status.label}" />`, render: () => <StatusBadge status={status.id} label={status.label} /> })),
  },
  anatomy: {
    lead: "Un Badge con el tono del estado: fondo al 10 %, borde al 20 % y el texto en su color legible.",
    // El tono es el chip mismo (no hay pieza más pequeña); truncate envuelve el texto en un span que se puede señalar.
    render: () => <StatusBadge status="completed" label="Cobrada" truncate data-anatomy-part="1" />,
    marks: ["El tono, que sale de status.", "El texto (label); sin él, el de por defecto («Completado»)."],
    parts: [null, "span.truncate"],
  },
  cases: {
    lead: "Dónde se lee en la plataforma.",
    items: [
      { id: "row", label: "En una fila", note: "La columna Estado de una tabla.", code: '<TableCell><StatusBadge status="pending" label="Sin confirmar" /></TableCell>', render: () => <div className="flex w-full max-w-xs items-center justify-between text-sm"><span className="text-text-primary">Andrés Gómez · 11:30</span><StatusBadge status="pending" label="Sin confirmar" /></div> },
      { id: "title", label: "Junto a un título", note: "El estado de la ficha que se está viendo.", code: '<h2>Corte clásico <StatusBadge status="active" label="En la reserva" /></h2>', render: () => <p className="flex items-center gap-2 text-lg font-bold text-text-primary">Corte clásico <StatusBadge status="active" label="En la reserva" /></p> },
      { id: "default", label: "Texto por defecto", note: "Sin label sale el genérico; mejor dar el del dominio.", code: '<StatusBadge status="pending" />', render: () => <StatusBadge status="pending" /> },
    ],
  },
  inAction: {
    lead: "La agenda de la mañana: cada cita dice cómo va.",
    render: () => (
      <ul className={`${CARD} space-y-2`}>
        {APPOINTMENTS.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-text-primary"><span className="mr-2 tabular-nums text-text-muted">{row.time}</span>{row.name}</span>
            <StatusBadge status={row.status} label={row.label} />
          </li>
        ))}
      </ul>
    ),
  },
  checks: [
    { id: "label", title: "El texto es del dominio", detail: "«Cobrada», «No vino»: no el genérico «Completado».", code: 'label="Cobrada"' },
    { id: "color", title: "El color no es lo único", detail: "El texto dice el estado; el tono lo acompaña.", code: '<StatusBadge status="error" label="No vino" />' },
    { id: "static", title: "Para estados quietos", detail: "Si cambia en vivo (una importación), usa el animado.", code: 'import { StatusBadge } from "@/components/status-badge"' },
    { id: "not-tag", title: "Estados, no etiquetas", detail: "Para clasificar («Prefiere a Mateo»), Tag.", code: '<Tag label="Prefiere a Mateo" />' },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Los textos usan los tokens -text legibles: mídelo arriba.", code: "AA · texto pequeño" },
  ],
  rules: [
    {
      title: "El texto es del dominio",
      bad: { note: "«Completado», «Pendiente», «Error»: ¿se cobró?, ¿no vino?, ¿falló el pago?", render: () => <StatusRows labeled={false} /> },
      good: { note: "label con la palabra de la barbería: se entiende sin leer el color.", render: () => <StatusRows labeled /> },
    },
    {
      title: "Archivado no es un error",
      bad: { note: "Un servicio retirado en rojo parece algo roto que hay que arreglar.", render: () => <ServiceStatus status="error" /> },
      good: { note: "inactive: gris, fuera de uso y sin juicio.", render: () => <ServiceStatus status="inactive" /> },
    },
    {
      title: "Sin colores inventados",
      bad: { note: "Pintado a mano con className: un estado que no existe en el mapa.", render: () => <StatusBadge status="info" label="VIP" className="border-transparent bg-primary text-primary-foreground" /> },
      good: { note: "Si es una clasificación, no un estado, va en un Tag; si es un estado, sale del mapa.", render: () => <StatusBadge status="info" label="Primera visita" /> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "23 dic 2026", title: "El globo se abre con un toque", body: "Con hint, tocar la insignia lo enseña. Dentro de una fila manda la fila." }, BASE_HISTORY, { date: "20 sep 2026", title: "Nace StatusBadge", body: "El chip de estado sobre Badge, tipado a sus variantes reales." }],
};

/* ── StatusBadge animado ───────────────────────────────────────────────────────────────── */

const ANIMATED: { id: StatusState; note: string }[] = [
  { id: "neutral", note: "Aún no empieza." },
  { id: "pending", note: "En curso: el icono gira." },
  { id: "success", note: "Terminó bien." },
  { id: "failed", note: "Falló." },
  { id: "info", note: "Un dato." },
];

const IMPORT_LABELS = { neutral: "Por iniciar", pending: "Importando", success: "Importados", failed: "Con error" } as const;
const SEQUENCE: StatusState[] = ["neutral", "pending", "success"];

/** Cambia de estado solo, para ver la transición; quieto con reduced motion. */
function CyclingBadge() {
  const reduced = useReducedMotion();
  const [step, setStep] = React.useState(1);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setStep((value) => (value + 1) % SEQUENCE.length), 1600);
    return () => window.clearInterval(timer);
  }, [reduced]);
  return <AnimatedStatusBadge state={SEQUENCE[step]} labels={IMPORT_LABELS} />;
}

function ImportScene() {
  const [state, setState] = React.useState<StatusState>("neutral");
  React.useEffect(() => {
    if (state !== "pending") return;
    const timer = window.setTimeout(() => setState("success"), 1800);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">clientes-sede-norte.csv</p>
          <p className="text-xs text-text-muted">214 clientes</p>
        </div>
        <AnimatedStatusBadge state={state} labels={IMPORT_LABELS} />
      </div>
      <Button className="mt-4 w-full" variant="outline" disabled={state === "pending"} onClick={() => setState("pending")}>
        <ThemaIcon name={state === "success" ? "refresh" : "upload"} />
        {state === "success" ? "Importar de nuevo" : "Importar"}
      </Button>
    </div>
  );
}

export const statusBadgeAnimatedVisual: DocVisual = {
  variants: {
    lead: "Los mismos tonos que el chip quieto; el icono entra y sale con un muelle al cambiar.",
    items: ANIMATED.map((item) => ({ id: item.id, label: item.id, note: item.note, code: `<StatusBadge state="${item.id}" />`, render: () => <AnimatedStatusBadge state={item.id} /> })),
  },
  anatomy: {
    lead: "Un chip redondo con icono y texto que se animan cada uno por su lado.",
    render: () => <CyclingBadge />,
    marks: ["El icono del estado: entra con un muelle (gira mientras está pending).", "El texto, que se desliza al cambiar; labels lo pone la pantalla."],
    parts: ["span.h-3.w-3", "span.h-3.w-3 + span"],
  },
  states: {
    lead: "Un proceso en vivo pasa por sus estados. Se recorren solos.",
    items: SEQUENCE.concat("failed").map((id) => ({ id, label: { neutral: "Por iniciar", pending: "Importando", success: "Importados", failed: "Con error", info: "Información" }[id], note: id === "failed" ? "Si falla, lo dice sin esperar." : undefined, render: () => <AnimatedStatusBadge state={id} labels={IMPORT_LABELS} /> })),
  },
  inAction: { lead: "Importar clientes: el chip cuenta el proceso sin recargar la pantalla.", hint: "Toca «Importar»", render: () => <ImportScene /> },
  checks: [
    { id: "live", title: "Solo para estados en vivo", detail: "Si el estado se pinta una vez (una fila), usa el de data-display: no monta framer-motion.", code: 'import { StatusBadge } from "@/components/data-display/StatusBadge"' },
    { id: "labels", title: "Los textos del proceso", detail: "labels con las palabras de la tarea: «Importando», «Importados».", code: 'labels={{ pending: "Importando", success: "Importados" }}' },
    { id: "announce", title: "Anúncialo si importa", detail: "El chip no es una región viva: si el resultado cuenta, repítelo en un toast o un aria-live.", code: 'toast.success("214 clientes importados")' },
    { id: "motion", title: "Respeta reduced motion", detail: "Revisa con la preferencia del sistema encendida.", code: "prefers-reduced-motion" },
  ],
  rules: [
    {
      title: "Solo donde cambia en vivo",
      bad: { note: "Una lista quieta con chips animados: cada fila monta framer-motion para nada.", render: () => <ImportHistory animated /> },
      good: { note: "Para lo que ya pasó, el StatusBadge de data-display.", render: () => <ImportHistory /> },
    },
    {
      title: "Las palabras del proceso",
      bad: { note: "«Pendiente» y «Completado» no dicen qué se está haciendo.", render: () => <ImportRow labels={undefined} /> },
      good: { note: "labels con el verbo de la tarea: «Importando», «Importados».", render: () => <ImportRow labels={IMPORT_LABELS} /> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, BASE_HISTORY, { date: "20 sep 2026", title: "Nace el StatusBadge animado", body: "El chip con icono y texto que se animan al cambiar de estado." }],
};

/* ── ProgressRing ──────────────────────────────────────────────────────────────────────── */

function MembershipScene() {
  const [visits, setVisits] = React.useState(7);
  const goal = 10;
  return (
    <div className={CARD}>
      <div className="flex items-center gap-4">
        <ProgressRing size="lg" value={visits} max={goal} pending={visits < goal ? 1 : 0} aria-label={`${visits} de ${goal} visitas`}>
          <span className="text-sm font-bold tabular-nums text-text-primary">{visits}/{goal}</span>
        </ProgressRing>
        <div>
          <p className="text-sm font-semibold text-text-primary">Tu membresía · Santiago Pérez</p>
          <p className="text-xs text-text-muted">{visits >= goal ? "¡El próximo corte va por la casa!" : `Esta visita suma 1. Te faltan ${goal - visits}.`}</p>
        </div>
      </div>
      <Button className="mt-4 w-full" disabled={visits >= goal} onClick={() => setVisits((value) => value + 1)}><ThemaIcon name="cashRegister" />Cobrar la visita</Button>
    </div>
  );
}

export const progressRingVisual: DocVisual = {
  variants: {
    lead: "Avances cortos y contables. El color dice el ánimo del avance.",
    items: [
      { id: "primary", label: "primary", note: "Lo de siempre: visitas de la membresía.", code: '<ProgressRing value={7} max={10} aria-label="7 de 10 visitas" />', render: () => <ProgressRing value={7} max={10} aria-label="7 de 10 visitas"><span className="text-xs font-bold tabular-nums">7</span></ProgressRing> },
      { id: "pending", label: "Con tramo pendiente", note: "pending: lo que suma la acción en curso, en tono suave.", code: '<ProgressRing value={7} max={10} pending={1} />', render: () => <ProgressRing value={7} max={10} pending={1} aria-label="7 de 10 visitas, esta suma 1"><span className="text-xs font-bold tabular-nums">7</span></ProgressRing> },
      { id: "success", label: "success", note: "Completo o casi.", code: '<ProgressRing color="success" value={10} max={10} />', render: () => <ProgressRing color="success" value={10} max={10} aria-label="Completa"><ThemaIcon name="check" size="sm" tone="positive" /></ProgressRing> },
      { id: "warning", label: "warning", note: "Va justo.", code: '<ProgressRing color="warning" value={2} max={5} />', render: () => <ProgressRing color="warning" value={2} max={5} aria-label="2 de 5 sesiones"><span className="text-xs font-bold tabular-nums">2</span></ProgressRing> },
      { id: "destructive", label: "destructive", note: "Se acaba: el paquete casi sin sesiones.", code: '<ProgressRing color="destructive" value={1} max={5} />', render: () => <ProgressRing color="destructive" value={1} max={5} aria-label="Queda 1 de 5 sesiones"><span className="text-xs font-bold tabular-nums">1</span></ProgressRing> },
    ],
  },
  anatomy: {
    lead: "Una pista, el arco de lo conseguido y, si hay, el tramo que suma ahora.",
    render: () => <ProgressRing size="lg" value={6} max={10} pending={2} aria-label="6 de 10, esta suma 2"><span data-anatomy-part="4" className="text-sm font-bold tabular-nums text-text-primary">6/10</span></ProgressRing>,
    marks: ["La pista, en el color del borde.", "El arco de value en color pleno.", "El tramo de pending, mismo color al 35 %.", "El centro (children): el conteo o un icono, decorativo."],
    // Los tres círculos comparten caja: el foco cae en el aro, y el número de cada marca dice cuál es.
    parts: ["svg circle.stroke-border", "svg circle:last-of-type", "svg circle[stroke-opacity]", null],
  },
  sizes: {
    lead: "Tres tamaños. Pasa por encima para medirlos.",
    items: [
      { id: "sm", label: "sm", note: "32 px · en una fila", render: () => <ProgressRing size="sm" value={7} max={10} aria-label="7 de 10" /> },
      { id: "md", label: "md", note: "44 px · en una tarjeta", render: () => <ProgressRing size="md" value={7} max={10} aria-label="7 de 10" /> },
      { id: "lg", label: "lg", note: "64 px · protagonista", render: () => <ProgressRing size="lg" value={7} max={10} aria-label="7 de 10" /> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "zero", label: "Sin empezar", note: "Sin avance no se pinta ni un punto.", render: () => <ProgressRing size="lg" value={0} max={10} aria-label="0 de 10"><span className="text-sm font-bold">0</span></ProgressRing> },
      { id: "half", label: "A medias", note: "El arco a la mitad.", render: () => <ProgressRing size="lg" value={5} max={10} aria-label="5 de 10"><span className="text-sm font-bold">5</span></ProgressRing> },
      { id: "adding", label: "Sumando", note: "La acción en curso se ve antes de confirmar.", render: () => <ProgressRing size="lg" value={5} max={10} pending={1} aria-label="5 de 10, esta suma 1"><span className="text-sm font-bold">5</span></ProgressRing> },
      { id: "full", label: "Completo", note: "Vuelta entera.", render: () => <ProgressRing size="lg" color="success" value={10} max={10} aria-label="10 de 10"><ThemaIcon name="check" tone="positive" /></ProgressRing> },
    ],
  },
  inAction: { lead: "La membresía en el cobro: la visita que se cobra se ve antes de sumar.", hint: "Toca «Cobrar la visita»", render: () => <MembershipScene /> },
  checks: [
    { id: "label", title: "aria-label con el avance", detail: "role=\"progressbar\" lee los números; la frase la da aria-label.", code: 'aria-label="7 de 10 visitas"' },
    { id: "center", title: "El centro es decorativo", detail: "Lo que pongas dentro va con aria-hidden: no cuentes solo ahí.", code: "<ProgressRing …><span>7/10</span></ProgressRing>" },
    { id: "countable", title: "Para cosas contables", detail: "Visitas, sesiones, pasos. Para un porcentaje largo, Progress.", code: "max={10}" },
    { id: "color", title: "El color tiene razón", detail: "destructive solo si se acaba algo; si no, primary.", code: 'color="destructive"' },
  ],
  rules: [
    {
      title: "Nunca solo",
      bad: { note: "Un anillo a medias: ¿visitas, sesiones, días?", render: () => <ProgressRing size="lg" value={7} max={10} aria-label="7 de 10 visitas" /> },
      good: { note: "El conteo dentro y al lado qué avanza.", render: () => <MembershipRing /> },
    },
    {
      title: "Para cosas contables",
      bad: { note: "Un 63 % de una importación en anillo: no son pasos que se cuenten.", render: () => <ProgressRing size="lg" value={63} max={100} aria-label="63 %"><span className="text-sm font-bold tabular-nums">63 %</span></ProgressRing> },
      good: { note: "Para un porcentaje largo, Progress con su texto.", render: () => <div className="flex w-56 flex-col gap-1.5"><span className="text-sm text-text-primary">Importando clientes · 63 %</span><Progress value={63} aria-label="Importando clientes" /></div> },
    },
    {
      title: "El rojo solo si se acaba",
      bad: { note: "7 de 10 visitas en destructive: parece que algo va mal.", render: () => <MembershipRing color="destructive" /> },
      good: { note: "primary para el avance normal; destructive para el paquete que se agota.", render: () => <MembershipRing /> },
    },
  ],
  history: [BASE_HISTORY, { date: "23 dic 2026", title: "Se llena al entrar", body: "El arco crece hasta su valor, en la web y en la app. Quieto con «reducir movimiento»." }, { date: "8 oct 2026", title: "Nace ProgressRing", body: "El anillo de la membresía en el pago, con el tramo pendiente en tono suave." }],
};

/* ── TicketCard ────────────────────────────────────────────────────────────────────────── */

function Stub({ n, of }: { n: number; of: number }) {
  return (
    <>
      <span className="text-2xl font-bold leading-none tabular-nums">{n}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">de {of}</span>
    </>
  );
}

function Body({ title, detail, children }: { title: string; detail: string; children?: React.ReactNode }) {
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        <p className="text-xs text-text-muted">{detail}</p>
      </div>
      {children}
    </>
  );
}

const VISIT_PARTS = [
  { title: "Corte clásico con Mateo", detail: "Jueves 19 · 4:30 p. m. · 30 min" },
  { title: "Perfilado de barba con Mateo", detail: "Jueves 19 · 5:00 p. m. · 20 min" },
  { title: "Corte niño con Daniela", detail: "Jueves 19 · 4:30 p. m. · para Tomás" },
];

export const ticketCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una entrada con su talón: dice «en qué parte vas» sin parecer otra tarjeta más.",
    items: [
      { id: "brand", label: "brand", note: "El talón en el color de la marca: la parte actual.", code: '<TicketCard stub={<span>1</span>}>…</TicketCard>', render: () => <TicketCard className="w-full max-w-sm" stub={<Stub n={1} of={3} />}><Body {...VISIT_PARTS[0]} /></TicketCard> },
      { id: "neutral", label: "neutral", note: "Talón gris: las otras partes.", code: '<TicketCard tone="neutral" stub={…}>…</TicketCard>', render: () => <TicketCard className="w-full max-w-sm" tone="neutral" stub={<Stub n={2} of={3} />}><Body {...VISIT_PARTS[1]} /></TicketCard> },
      { id: "icon", label: "Talón con icono", note: "El talón acepta cualquier nodo.", code: '<TicketCard stub={<ThemaIcon name="ticket" />}>…</TicketCard>', render: () => <TicketCard className="w-full max-w-sm" stub={<ThemaIcon name="ticket" size="lg" tone="inverse" />}><Body title="Paquete de 5 cortes" detail="Quedan 3 · vence el 30 de enero" /></TicketCard> },
    ],
  },
  anatomy: {
    lead: "Talón, perforación con dos muescas reales y el cuerpo con lo que importa.",
    render: () => <TicketCard className="w-full max-w-sm" stub={<Stub n={1} of={2} />}><Body {...VISIT_PARTS[0]}><div className="flex gap-2"><Button size="xs" variant="outline">Cambiar hora</Button><Button size="xs" variant="ghost">Quitar</Button></div></Body></TicketCard>,
    marks: ["El talón (stub): un número o una etiqueta; decorativo para el lector.", "La perforación punteada con sus muescas recortadas.", "El cuerpo (children): título, lo que sigue y las acciones."],
    parts: ['[data-slot="ticket-stub"]', '[data-slot="ticket-card"] span[aria-hidden]', '[data-slot="ticket-body"]'],
  },
  inAction: {
    lead: "Una visita en la reserva con tres partes: la de arriba es la que se está armando.",
    render: () => (
      <div className="flex w-full max-w-sm flex-col gap-2.5">
        {VISIT_PARTS.map((part, index) => (
          <TicketCard key={part.title} tone={index === 0 ? "brand" : "neutral"} stub={<Stub n={index + 1} of={VISIT_PARTS.length} />} aria-label={`Parte ${index + 1} de ${VISIT_PARTS.length}: ${part.title}`}>
            <Body {...part} />
          </TicketCard>
        ))}
      </div>
    ),
  },
  checks: [
    { id: "repeat", title: "Lo del talón, también en el cuerpo", detail: "El talón es aria-hidden: «Parte 1 de 3» debe leerse en el cuerpo o en aria-label.", code: 'aria-label="Parte 1 de 3: Corte clásico con Mateo"' },
    { id: "one-brand", title: "Una sola de marca", detail: "brand para la parte actual; las demás, neutral.", code: 'tone={current ? "brand" : "neutral"}' },
    { id: "short-stub", title: "Talón corto", detail: "Un número o dos palabras: mide 80 px.", code: "stub={<span>1</span>}" },
    { id: "dark", title: "Revísala en oscuro", detail: "En oscuro el cuerpo es grafito y sin filo: que las muescas se lean.", code: ".dark" },
  ],
  rules: [
    {
      title: "Una sola de marca",
      bad: { note: "Las tres partes en dorado: no se sabe cuál se está armando.", render: () => <TicketStack allBrand /> },
      good: { note: "brand para la parte actual; las otras, neutral.", render: () => <TicketStack /> },
    },
    {
      title: "Talón corto",
      bad: { note: "Una frase en el talón de 80 px se parte en cuatro líneas.", render: () => <TicketCard className="w-[260px]" stub={<span className="text-xs font-semibold">Primera parte de la visita</span>}><Body {...VISIT_PARTS[0]} /></TicketCard> },
      good: { note: "Un número y «de 3»: el talón se lee de un golpe.", render: () => <TicketCard className="w-[260px]" stub={<Stub n={1} of={3} />}><Body {...VISIT_PARTS[0]} /></TicketCard> },
    },
  ],
  history: [BASE_HISTORY, { date: "15 oct 2026", title: "Nace TicketCard", body: "La tarjeta de cada parte de una visita en la reserva pasa al sistema de diseño." }],
};

/* ── JourneyLoop ───────────────────────────────────────────────────────────────────────── */

const PATH: JourneyLoopStep[] = [
  { id: "new", label: "Nuevo", value: "120", caption: "llegaron" },
  { id: "retained", label: "Retenido", value: "64", caption: "Aquí se pierden más", highlight: true },
  { id: "repeat", label: "Recurrente", value: "41" },
  { id: "vip", label: "VIP", value: "18" },
];
const LOOP: JourneyLoopStep[] = [
  { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
  { id: "lost", label: "Perdidos", value: "9", tone: "negative" },
  { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" },
];
const TRANSITIONS = ["pasa el 53 %", "pasa el 64 %", "pasa el 44 %"];
const LOOP_TEXT = { outLabel: "Se alejan desde cualquier etapa", backLabel: "Vuelven al camino", ariaLabel: "El camino del cliente" } as const;

function SelectableLoop() {
  const [picked, setPicked] = React.useState<string>("lost");
  const select = (step: JourneyLoopStep) => ({ ...step, onSelect: () => setPicked(step.id) });
  const all = [...PATH, ...LOOP];
  const current = all.find((step) => step.id === picked);
  return (
    <div className="w-full max-w-3xl space-y-3">
      <JourneyLoop path={PATH.map(select)} transitions={TRANSITIONS} weakTransition={0} loop={LOOP.map(select)} {...LOOP_TEXT} />
      <p key={picked} className="dos-rise text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">{current?.label}:</span> {current?.value} clientes. Ábrelos en la lista para escribirles.
      </p>
    </div>
  );
}

export const journeyLoopVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El camino bueno arriba y el ciclo de quien se sale y vuelve, abajo.",
    items: [
      { id: "leak", label: "Con fuga marcada", note: "weakTransition y highlight señalan dónde se pierde más.", code: "<JourneyLoop path={path} transitions={…} weakTransition={0} loop={loop} … />", render: () => <JourneyLoop className="w-full" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
      { id: "plain", label: "Sin fuga", note: "Todo el camino en el dorado del tema.", code: "<JourneyLoop path={path} loop={loop} … />", render: () => <JourneyLoop className="w-full" path={PATH.map((step) => ({ ...step, highlight: false, caption: undefined }))} transitions={TRANSITIONS} loop={LOOP} {...LOOP_TEXT} /> },
      { id: "short", label: "Camino corto", note: "Dos o tres paradas y un ciclo de dos.", code: "<JourneyLoop path={[nuevo, recurrente]} loop={[seAlejan, recuperados]} … />", render: () => <JourneyLoop className="w-full" path={[PATH[0], PATH[2]]} transitions={["pasa el 34 %"]} loop={[LOOP[0], LOOP[2]]} {...LOOP_TEXT} /> },
    ],
  },
  anatomy: {
    lead: "Un dibujo; en pantallas angostas, dos listas que cuentan lo mismo.",
    render: () => <JourneyLoop className="w-full max-w-3xl" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} />,
    marks: ["Las paradas del camino (path): etiqueta, cifra y caption.", "Las flechas con lo que pasa (transitions); la débil en tono de aviso.", "La curva de salida (outLabel).", "El ciclo (loop): se alejan, perdidos, recuperados.", "La curva de vuelta (backLabel)."],
    // Sobre el dibujo (desde md); en la versión de listas no hay nada que señalar.
    parts: [
      'g[data-testid="journey-loop-retained"]',
      'svg[role="group"] > g:not([data-testid])',
      'svg[role="group"] > path:nth-of-type(1)',
      'g[data-testid="journey-loop-lost"]',
      'svg[role="group"] > path:nth-of-type(2)',
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "leak", label: "Fuga marcada", note: "La parada y la flecha débiles en tono de aviso.", render: () => <JourneyLoop className="w-full max-w-3xl" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
      { id: "calm", label: "Sin fuga", note: "Nada resaltado.", render: () => <JourneyLoop className="w-full max-w-3xl" path={PATH.map((step) => ({ ...step, highlight: false }))} transitions={TRANSITIONS} loop={LOOP} {...LOOP_TEXT} /> },
    ],
  },
  inAction: { lead: "Retención: toca una parada para abrir a esos clientes.", hint: "Toca una parada", render: () => <SelectableLoop /> },
  keyboard: [
    { key: "Tab", does: "va a cada parada que tiene onSelect" },
    { key: "Enter", does: "abre la parada" },
  ],
  checks: [
    { id: "aria", title: "El dibujo se describe", detail: "ariaLabel dice qué cuenta; las listas lo repiten para lectores.", code: 'ariaLabel="El camino del cliente"' },
    { id: "formatted", title: "Cifras ya formateadas", detail: "value llega como texto con su formato (miles, %).", code: 'value="1.240"' },
    { id: "weak", title: "Una sola fuga", detail: "weakTransition marca la peor; si todo es aviso, nada lo es.", code: "weakTransition={0}" },
    { id: "narrow", title: "Revísalo a 375 px", detail: "Bajo md se cambia por dos listas: que se lean.", code: "md:block" },
  ],
  rules: [
    {
      title: "Una sola fuga",
      bad: { note: "Todas las paradas resaltadas: si todo es aviso, nada lo es.", render: () => <JourneyLoop className="w-[560px]" path={PATH.map((step) => ({ ...step, highlight: true, caption: undefined }))} transitions={TRANSITIONS} loop={LOOP} {...LOOP_TEXT} /> },
      good: { note: "highlight y weakTransition solo donde más se pierde.", render: () => <JourneyLoop className="w-[560px]" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
    },
    {
      title: "Porcentajes que dicen de qué",
      bad: { note: "«53 %» suelto en la flecha: ¿de qué es?", render: () => <JourneyLoop className="w-[560px]" path={PATH} transitions={["53 %", "64 %", "44 %"]} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
      good: { note: "«pasa el 53 %»: se lee como una frase.", render: () => <JourneyLoop className="w-[560px]" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
    },
    {
      title: "Cuatro paradas como mucho",
      bad: { note: "Seis paradas arriba: las cifras se aprietan y el ciclo deja de leerse.", render: () => <JourneyLoop className="w-[560px]" path={LONG_PATH} transitions={["pasa el 53 %", "pasa el 80 %", "pasa el 64 %", "pasa el 70 %", "pasa el 44 %"]} loop={LOOP} {...LOOP_TEXT} /> },
      good: { note: "Cuatro etapas: cada una con su cifra a la vista.", render: () => <JourneyLoop className="w-[560px]" path={PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} {...LOOP_TEXT} /> },
    },
  ],
  history: [BASE_HISTORY, { date: "28 dic 2026", title: "Las salidas de cada etapa", body: "Con exit, cuántos se salen en cada parada va dentro del dibujo y no en una lista aparte." }, { date: "2 dic 2026", title: "Nace JourneyLoop", body: "El camino del cliente en Retención como un ciclo con vuelta." }],
};

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

/** La agenda con los estados por defecto o con las palabras de la barbería. */
function StatusRows({ labeled }: { labeled: boolean }) {
  return (
    <ul className="flex w-[250px] flex-col gap-2">
      {APPOINTMENTS.filter((row) => row.status !== "active").map((row) => (
        <li key={row.id} className="flex items-center justify-between gap-3 text-sm">
          <span className="text-text-primary"><span className="mr-2 tabular-nums text-text-muted">{row.time}</span>{row.name}</span>
          <StatusBadge status={row.status} label={labeled ? row.label : undefined} />
        </li>
      ))}
    </ul>
  );
}

function ServiceStatus({ status }: { status: StatusType }) {
  return (
    <div className="flex w-[250px] items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface px-3 py-2.5 text-sm">
      <span><span className="font-medium text-text-primary">Corte con navaja</span><span className="block text-xs text-text-muted">Retirado en noviembre</span></span>
      <StatusBadge status={status} label="Archivado" />
    </div>
  );
}

const PAST_IMPORTS = ["clientes-sede-norte.csv", "clientes-centro.csv", "servicios-2026.csv"];

/** Importaciones de la semana pasada: un historial quieto. */
function ImportHistory({ animated = false }: { animated?: boolean }) {
  return (
    <ul className="flex w-[260px] flex-col gap-2">
      {PAST_IMPORTS.map((file) => (
        <li key={file} className="flex items-center justify-between gap-3 text-sm">
          <span className="truncate text-text-primary">{file}</span>
          {animated ? <AnimatedStatusBadge state="success" labels={IMPORT_LABELS} /> : <StatusBadge status="completed" label="Importados" />}
        </li>
      ))}
    </ul>
  );
}

function ImportRow({ labels }: { labels?: Partial<Record<StatusState, string>> }) {
  return (
    <div className="flex w-[260px] flex-col gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2.5">
      <span className="text-sm font-medium text-text-primary">clientes-sede-norte.csv</span>
      <div className="flex gap-2">
        <AnimatedStatusBadge state="pending" labels={labels} />
        <AnimatedStatusBadge state="success" labels={labels} />
      </div>
    </div>
  );
}

function MembershipRing({ color }: { color?: "destructive" }) {
  return (
    <div className="flex items-center gap-3">
      <ProgressRing size="lg" color={color} value={7} max={10} aria-label="7 de 10 visitas">
        <span className="text-sm font-bold tabular-nums text-text-primary">7/10</span>
      </ProgressRing>
      <div>
        <p className="text-sm font-semibold text-text-primary">Membresía · Santiago Pérez</p>
        <p className="text-xs text-text-muted">Le faltan 3 visitas para el corte gratis</p>
      </div>
    </div>
  );
}

function TicketStack({ allBrand = false }: { allBrand?: boolean }) {
  return (
    <div className="flex w-[260px] flex-col gap-2">
      {VISIT_PARTS.map((part, index) => (
        <TicketCard key={part.title} tone={allBrand || index === 0 ? "brand" : "neutral"} stub={<Stub n={index + 1} of={VISIT_PARTS.length} />}>
          <Body {...part} />
        </TicketCard>
      ))}
    </div>
  );
}

const LONG_PATH: JourneyLoopStep[] = [
  PATH[0],
  { id: "first", label: "Primera visita", value: "96" },
  PATH[1],
  { id: "second", label: "Segunda visita", value: "52" },
  PATH[2],
  PATH[3],
].map((step) => ({ ...step, caption: undefined, highlight: false }));
