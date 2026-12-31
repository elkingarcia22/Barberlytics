import * as React from "react";
import { toast } from "sonner";
import { addDays, format, isSunday, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { ThemaIcon } from "@/icons";
import { ActivityDropdown, type ActivityItem } from "@/components/ui/activity-dropdown";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonChart, SkeletonList, SkeletonMetricCard, SkeletonTable, Spinner } from "@/components/feedback";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLD_HISTORY } from "./displayVisuals";

/** Los bloques visuales de los primitivos que dan señales (Progress, Skeleton, Sonner, Calendar y ActivityDropdown). */

/* ── Progress ──────────────────────────────────────────────────────────────────────────── */

const UPLOAD_STEP_MS = 350;
const UPLOAD_STEP = 12;

function GalleryUpload() {
  const [value, setValue] = React.useState(0);
  const [running, setRunning] = React.useState(false);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setValue((current) => {
        const next = Math.min(100, current + UPLOAD_STEP);
        if (next === 100) setRunning(false);
        return next;
      });
    }, UPLOAD_STEP_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const done = value === 100;
  const start = () => {
    setValue(0);
    setRunning(true);
  };

  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-text-primary">Galería de la sucursal</span>
          <span className="text-xs text-text-muted">{done ? "8 fotos subidas" : running ? `Subiendo 8 fotos · ${value} %` : "8 fotos listas para subir"}</span>
        </span>
        <Button size="sm" variant={done ? "outline" : "default"} onClick={start} disabled={running}>
          {done ? "Subir otra vez" : running ? "Subiendo…" : "Subir"}
        </Button>
      </div>
      <Progress className="mt-4" value={value} color={done ? "success" : "primary"} aria-label="Subida de la galería" />
    </div>
  );
}

const GOALS = [
  { id: "primary", label: "Marca", note: "Avance neutro: una subida, un paso de la configuración.", value: 62 },
  { id: "success", label: "Éxito", note: "Meta cumplida o tarea terminada.", value: 100 },
  { id: "warning", label: "Atención", note: "Va lento para lo que queda: meta del mes al 38 %.", value: 38 },
  { id: "destructive", label: "Crítico", note: "Se pasó o se acaba: el plan va al 95 % de sus SMS.", value: 95 },
] as const;

/** La barra se llena y se vacía sola: se ve que el carril queda y el indicador se mueve. */
function ProgressAnatomy() {
  const reduced = useReducedMotion();
  const [value, setValue] = React.useState(64);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setValue((current) => (current === 64 ? 28 : 64)), 1800);
    return () => window.clearInterval(timer);
  }, [reduced]);
  return (
    <div className="relative flex w-[280px] flex-col gap-2">
      <span className="flex justify-between text-xs">
        <span className="text-text-secondary">Meta del mes</span>
        <span className="font-semibold tabular-nums text-text-primary">{value} %</span>
      </span>
      <Progress value={value} aria-label="Meta del mes" className="[&>*]:duration-700 [&>*]:ease-out-expo motion-reduce:[&>*]:transition-none" />
      <AnatomyPin n={1} className="-left-3 bottom-[-6px]" />
      <AnatomyPin n={2} className="bottom-[-6px] left-[30%]" />
      <AnatomyPin n={3} className="-right-3 -top-3" />
    </div>
  );
}

export const progressVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El color dice cómo va; la cifra, cuánto falta. Toca uno.",
    items: GOALS.map((goal) => ({
      id: `progress-${goal.id}`,
      label: goal.label,
      note: goal.note,
      code: `<Progress value={${goal.value}} color="${goal.id}" />`,
      render: () => (
        <div className="flex w-[240px] flex-col gap-2">
          <span className="flex justify-between text-xs">
            <span className="text-text-secondary">{goal.label}</span>
            <span className="font-semibold tabular-nums text-text-primary">{goal.value} %</span>
          </span>
          <Progress value={goal.value} color={goal.id} aria-label={goal.label} />
        </div>
      ),
    })),
  },
  anatomy: {
    lead: "Un carril y un indicador que se desplaza; la cifra vive fuera, en el texto.",
    render: () => <ProgressAnatomy />,
    marks: [
      "El carril: bg-muted, 8 px de alto y redondo.",
      "El indicador: se mueve con transform según value; el color sale de color.",
      "La cifra y lo que se mide, escritos encima: la barra sola no dice cuánto.",
    ],
  },
  states: {
    lead: "De cero a terminado. Se recorren solos.",
    items: [
      { id: "progress-empty", label: "Sin empezar", note: "El carril solo; la cifra dice 0.", render: () => <div className="flex w-[240px] flex-col gap-2"><span className="flex justify-between text-xs"><span className="text-text-secondary">8 fotos</span><span className="font-semibold tabular-nums text-text-primary">0 %</span></span><Progress value={0} aria-label="Subida" /></div> },
      { id: "progress-running", label: "Avanzando", note: "Primario mientras trabaja.", render: () => <div className="flex w-[240px] flex-col gap-2"><span className="flex justify-between text-xs"><span className="text-text-secondary">Subiendo 8 fotos</span><span className="font-semibold tabular-nums text-text-primary">48 %</span></span><Progress value={48} aria-label="Subida" /></div> },
      { id: "progress-done", label: "Terminado", note: "Verde y la frase cambia.", render: () => <div className="flex w-[240px] flex-col gap-2"><span className="flex justify-between text-xs"><span className="text-success-text">8 fotos subidas</span><span className="font-semibold tabular-nums text-text-primary">100 %</span></span><Progress value={100} color="success" aria-label="Subida" /></div> },
    ],
  },
  inAction: { lead: "Subir las fotos de la sucursal: la barra cuenta cuánto falta y se vuelve verde al terminar.", hint: "Toca «Subir»", render: () => <GalleryUpload /> },
  checks: [
    { id: "label", title: "Tiene nombre", detail: "aria-label (o aria-labelledby) dice qué se mide.", code: 'aria-label="Subida de la galería"' },
    { id: "value", title: "La cifra, escrita", detail: "El número o «3 de 8» al lado; el lector recibe aria-valuenow de Radix.", code: "<span>48 %</span>" },
    { id: "measurable", title: "Solo si se puede medir", detail: "Lo que carga sin saber cuánto falta va con skeleton o spinner.", code: "<SkeletonList />" },
    { id: "color", title: "El color tiene sentido", detail: "success al terminar, warning si va lento, destructive si se pasa.", code: 'color="success"' },
    { id: "contrast", title: "El indicador se ve sobre el carril", detail: "3:1 entre indicador y carril en claro y oscuro.", code: "AA · elemento gráfico" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "24 dic 2026", title: "El nombre es obligatorio", body: "TypeScript pide `aria-label`, `aria-labelledby` o, si la cifra ya está al lado, `aria-hidden`.", breaking: "Agrega `aria-label` con lo que mide la barra, o `aria-hidden` si el número ya está escrito junto a ella." }, { date: "20 sep 2026", title: "Nace Progress", body: "Carril e indicador de Radix, con cuatro colores de estado." },
  ],
  rules: [
    {
      title: "La barra va con su cifra",
      bad: { note: "Solo la barra: no se sabe si va en 60 o en 70.", render: () => <Progress value={64} className="w-[220px]" aria-label="Meta del mes" /> },
      good: { note: "Qué se mide y cuánto lleva, escrito.", render: () => <div className="flex w-[220px] flex-col gap-2"><span className="flex justify-between text-xs"><span className="text-text-secondary">Meta del mes</span><span className="font-semibold tabular-nums text-text-primary">$8,2 M de $12,8 M</span></span><Progress value={64} aria-label="Meta del mes" /></div> },
    },
    {
      title: "Si no se sabe cuánto falta, no es una barra",
      bad: { note: "Una barra clavada en 50 % mientras carga mide nada.", render: () => <div className="flex w-[220px] flex-col gap-2"><span className="text-xs text-text-secondary">Cargando clientes…</span><Progress value={50} aria-label="Cargando" /></div> },
      good: { note: "Lo que carga sin medida va con skeleton o spinner.", render: () => <div className="flex w-[220px] flex-col gap-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div> },
    },
  ],
};

/* ── Skeleton ──────────────────────────────────────────────────────────────────────────── */

const LOAD_MS = 1400;

const CLIENTS = [
  { name: "Carlos Rojas", detail: "Última visita hace 12 días · Corte y barba" },
  { name: "Andrés Gómez", detail: "Última visita hace 3 semanas · Corte clásico" },
  { name: "Julián Mora", detail: "Última visita hace 5 días · Barba" },
] as const;

function ClientRows() {
  return (
    <ul className="flex flex-col divide-y divide-border/60">
      {CLIENTS.map((client) => (
        <li key={client.name} className="dos-rise flex items-center gap-3 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {client.name.split(" ").map((part) => part[0]).join("")}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-medium text-text-primary">{client.name}</span>
            <span className="truncate text-xs text-text-muted">{client.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function ClientListLoading() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setLoading(false), LOAD_MS);
    return () => window.clearTimeout(id);
  }, [loading]);
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface px-5 pb-2 pt-4 shadow-premium" aria-busy={loading}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-text-primary">Vuelven esta semana</p>
        <Button variant="ghost" size="xs" onClick={() => setLoading(true)} disabled={loading}>
          Recargar
        </Button>
      </div>
      {loading ? <SkeletonList rows={3} /> : <ClientRows />}
    </div>
  );
}

export const skeletonVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "No se dibuja a mano: el kit trae la silueta de cada pieza. Toca una.",
    items: [
      { id: "skeleton-list", label: "Lista", note: "Filas con avatar: clientes, equipo, citas.", code: "<SkeletonList rows={3} />", render: () => <SkeletonList rows={3} className="w-[240px]" /> },
      { id: "skeleton-metric", label: "Cifra", note: "La tarjeta de una métrica mientras llega el número.", code: "<SkeletonMetricCard />", render: () => <SkeletonMetricCard className="w-[240px]" /> },
      { id: "skeleton-chart", label: "Gráfica", note: "El área de la gráfica con su forma (barras, línea, dona).", code: '<SkeletonChart shape="bar" height={140} />', render: () => <div className="w-[240px]"><SkeletonChart shape="bar" height={140} /></div> },
      { id: "skeleton-table", label: "Tabla", note: "Cabecera, filas y columnas de una tabla de datos.", code: "<SkeletonTable rows={3} columns={3} />", render: () => <div className="w-[260px]"><SkeletonTable rows={3} columns={3} toolbar={false} /></div> },
    ],
  },
  anatomy: {
    lead: "Bloques sueltos con el barrido de luz compartido; juntos dibujan la fila que va a llegar.",
    render: () => (
      <div className="relative flex w-[280px] items-center gap-3">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <span className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </span>
        <AnatomyPin n={1} className="-left-3 -top-3" />
        <AnatomyPin n={2} className="-top-3 left-[52%]" />
        <AnatomyPin n={3} className="-bottom-4 left-[32%]" />
      </div>
    ),
    marks: [
      "El avatar: un Skeleton redondo del tamaño de la foto real.",
      "La línea principal: la altura del texto que vendrá, no más ancha que él.",
      "La secundaria, más corta: así el ojo lee «nombre y detalle» antes de que lleguen.",
    ],
  },
  states: {
    lead: "Cargando y listo ocupan lo mismo: al cambiar nada salta. Se recorren solos.",
    items: [
      { id: "skeleton-loading", label: "Cargando", note: "La silueta de tres filas.", render: () => <SkeletonList rows={3} className="w-[260px]" /> },
      { id: "skeleton-ready", label: "Listo", note: "Las filas de verdad, en el mismo sitio.", render: () => <div className="w-[260px]"><ClientRows /></div> },
    ],
  },
  inAction: { lead: "La lista de clientes que vuelven: mientras carga se ve su forma, y al llegar los datos nada salta.", hint: "Toca «Recargar»", render: () => <ClientListLoading /> },
  checks: [
    { id: "busy", title: "La región avisa que carga", detail: "aria-busy en el contenedor (o LoadingRegion con su label); los bloques ya van aria-hidden.", code: '<LoadingRegion label="Cargando clientes">' },
    { id: "shape", title: "La silueta se parece a lo que viene", detail: "Mismas filas, misma altura: CLS cero al llegar los datos.", code: "<SkeletonList rows={3} />" },
    { id: "kit", title: "Del kit, no a mano", detail: "SkeletonTable, SkeletonChart, SkeletonMetricCard… antes que divs sueltos.", code: '<SkeletonChart shape="bar" />' },
    { id: "boundary", title: "Con QueryBoundary", detail: "La pantalla pasa su skeleton a la frontera de datos, no un spinner.", code: "<QueryBoundary skeleton={<SkeletonTable />}>" },
    { id: "motion", title: "El barrido respeta reduced motion", detail: "Con movimiento reducido el bloque queda quieto.", code: "prefers-reduced-motion" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "16 dic 2026", title: "Skeleton en toda la plataforma", body: "Kit con la silueta de cada pieza y el barrido de luz compartido." },
    { date: "20 sep 2026", title: "Nace Skeleton", body: "El bloque base translúcido." },
  ],
  rules: [
    {
      title: "La silueta se parece a lo que viene",
      bad: { note: "Un bloque gris genérico: al llegar la lista, todo salta de sitio.", render: () => <Skeleton className="h-28 w-[240px] rounded-2xl" /> },
      good: { note: "Las mismas filas, el mismo avatar, la misma altura.", render: () => <SkeletonList rows={2} className="w-[240px]" /> },
    },
    {
      title: "Skeleton para cargar, spinner para una acción",
      bad: { note: "Un spinner en medio de la pantalla: no dice qué viene ni cuánto ocupa.", render: () => <div className="flex h-24 w-[240px] items-center justify-center"><Spinner /></div> },
      good: { note: "El spinner vive dentro del botón que se tocó; la pantalla carga con su silueta.", render: () => <Button size="sm" disabled><Spinner size="sm" />Guardando…</Button> },
    },
  ],
};

/* ── Sonner ────────────────────────────────────────────────────────────────────────────── */

type ToastKind = "default" | "success" | "info" | "warning" | "error";

const TOASTS: { id: ToastKind; label: string; note: string; title: string; description: string }[] = [
  { id: "success", label: "Éxito", note: "Confirma lo que acaba de pasar.", title: "Cita agendada", description: "Carlos Rojas · mañana a las 10:30 con Mateo." },
  { id: "info", label: "Informativo", note: "Un dato que conviene saber, sin alarma.", title: "Recordatorio enviado", description: "Andrés recibirá un SMS 2 horas antes." },
  { id: "warning", label: "Atención", note: "Pasó, pero hay algo que mirar.", title: "Cita guardada con choque", description: "Mateo ya tiene una cita a las 10:30." },
  { id: "error", label: "Error", note: "Algo falló y no bloquea: se puede intentar de nuevo.", title: "No se pudo enviar el SMS", description: "El número de Julián no es válido." },
  { id: "default", label: "Neutro", note: "Un aviso sin tono: copiado, guardado como borrador.", title: "Enlace copiado", description: "Compártelo por SMS o en Instagram." },
];

function fireToast(kind: ToastKind, title: string, description: string) {
  if (kind === "default") toast(title, { description });
  else toast[kind](title, { description });
}

const TOAST_TONE: Record<ToastKind, string> = {
  default: "text-text-secondary",
  success: "text-success-text",
  info: "text-info-text",
  warning: "text-warning-text",
  error: "text-destructive-text",
};

const TOAST_ICON = { default: "notification", success: "success", info: "info", warning: "warning", error: "error" } as const;

/** Un toast pintado quieto, para el comparador: el de verdad sale abajo y se va. */
function ToastPreview({ kind, title, description, action }: { kind: ToastKind; title: string; description?: string; action?: string }) {
  return (
    <div className="flex w-[260px] items-start gap-2.5 rounded-[var(--radius)] border border-border/60 bg-surface p-3.5 text-text-primary shadow-premium">
      <ThemaIcon name={TOAST_ICON[kind]} size="sm" className={cn("mt-0.5 shrink-0", TOAST_TONE[kind])} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        {description && <span className="text-xs text-text-muted">{description}</span>}
      </span>
      {action && <span className="shrink-0 rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">{action}</span>}
    </div>
  );
}

function CancelAppointment() {
  const [cancelled, setCancelled] = React.useState(false);
  const cancel = () => {
    setCancelled(true);
    toast("Cita cancelada", {
      description: "Carlos Rojas · hoy 10:30. Le avisamos por SMS.",
      action: { label: "Deshacer", onClick: () => setCancelled(false) },
    });
  };
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className={cn("text-sm font-semibold text-text-primary transition-opacity", cancelled && "line-through opacity-60")}>Carlos Rojas</span>
          <span className="text-xs tabular-nums text-text-muted">Hoy 10:30 · Corte y barba · Mateo</span>
        </span>
        {cancelled ? (
          <span className="text-xs font-medium text-text-muted">Cancelada</span>
        ) : (
          <Button size="sm" variant="outline" onClick={cancel}>
            Cancelar cita
          </Button>
        )}
      </div>
    </div>
  );
}

export const sonnerVisual: DocVisual = {
  variants: {
    lead: "El tono va con lo que pasó. Toca uno y sale el toast de verdad.",
    items: TOASTS.map((item) => ({
      id: `sonner-${item.id}`,
      label: item.label,
      note: item.note,
      code: item.id === "default" ? `toast("${item.title}")` : `toast.${item.id}("${item.title}")`,
      render: () => (
        <Button size="sm" variant="outline" onClick={() => fireToast(item.id, item.title, item.description)}>
          <ThemaIcon name={TOAST_ICON[item.id]} size="sm" className={TOAST_TONE[item.id]} />
          {item.title}
        </Button>
      ),
    })),
  },
  anatomy: {
    lead: "Una tarjeta corta que entra por la esquina, se apila con las demás y se va sola.",
    render: () => (
      <div className="relative">
        <ToastPreview kind="success" title="Cita agendada" description="Carlos Rojas · mañana 10:30" action="Ver" />
        <AnatomyPin n={1} className="-left-2.5 top-2" />
        <AnatomyPin n={2} className="-top-2.5 left-16" />
        <AnatomyPin n={3} className="-bottom-2.5 left-24" />
        <AnatomyPin n={4} className="-right-2.5 -top-2.5" />
      </div>
    ),
    marks: [
      "El icono del tono: success, info, warning o error.",
      "El título: qué pasó, en pocas palabras.",
      "La descripción, opcional: con quién y cuándo.",
      "La acción, opcional: una sola, casi siempre «Deshacer» o «Ver».",
    ],
  },
  cases: {
    lead: "Toca uno: sale el toast de verdad.",
    items: [
      { id: "sonner-undo", label: "Con deshacer", note: "La acción revierte lo que acaba de pasar.", code: 'toast("Servicio archivado", { action: { label: "Deshacer", onClick } })', render: () => <Button size="sm" variant="outline" onClick={() => toast("Servicio archivado", { description: "Barba ya no sale en la reserva.", action: { label: "Deshacer", onClick: () => toast.success("Barba vuelve a la reserva") } })}>Archivar «Barba»</Button> },
      { id: "sonner-promise", label: "Con espera", note: "toast.promise cuenta la espera y el resultado en el mismo aviso.", code: 'toast.promise(enviar(), { loading: "Enviando…", success: "Enviado", error: "No se pudo" })', render: () => <Button size="sm" variant="outline" onClick={() => toast.promise(new Promise((resolve) => window.setTimeout(resolve, 1400)), { loading: "Enviando 12 recordatorios…", success: "12 recordatorios enviados", error: "No se pudieron enviar" })}><ThemaIcon name="send" size="sm" />Enviar recordatorios</Button> },
    ],
  },
  inAction: { lead: "Cancelar una cita: el toast confirma, dice qué sigue y deja deshacer sin un diálogo de por medio.", hint: "Cancela la cita y luego «Deshacer»", render: () => <CancelAppointment /> },
  keyboard: [
    { key: "Alt + T", does: "lleva el foco a la pila de avisos" },
    { key: "Tab", does: "pasa por la acción y el botón de cerrar de cada aviso" },
    { key: "Enter / Espacio", does: "ejecuta la acción o cierra el aviso" },
  ],
  checks: [
    { id: "live", title: "Se anuncia sin robar el foco", detail: "Sonner usa una región aria-live: el lector lo lee y la persona sigue donde estaba.", code: "<ThemaToaster />" },
    { id: "what", title: "Qué pasó y con quién", detail: "«Cita agendada · Carlos Rojas», no «Hecho».", code: 'toast.success("Cita agendada", { description })' },
    { id: "no-decisions", title: "Nada que decidir", detail: "Una pregunta va a un diálogo; el toast cuenta lo que ya pasó.", code: "<AlertDialog>" },
    { id: "one-action", title: "Una acción, como mucho", detail: "Deshacer o Ver; si hace falta más, es una pantalla.", code: 'action: { label: "Deshacer" }' },
    { id: "tone", title: "El tono con su icono", detail: "toast.error para lo que falló: icono y color juntos, no solo color.", code: "toast.error(…)" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Sonner", body: "ThemaToaster sobrio, con botón de cerrar y los tonos del sistema." },
  ],
  rules: [
    {
      title: "Dice qué pasó, con el dato que importa",
      bad: { note: "«Hecho» no dice qué se hizo ni a quién.", render: () => <ToastPreview kind="success" title="Hecho" /> },
      good: { note: "Qué pasó y con quién; si se puede, cómo deshacerlo.", render: () => <ToastPreview kind="success" title="Cita agendada" description="Carlos Rojas · mañana 10:30" action="Ver" /> },
    },
    {
      title: "Un toast no pide decisiones",
      bad: { note: "Una pregunta que se borra en 4 segundos: si no la ves, no la contestas.", render: () => <ToastPreview kind="warning" title="¿Borrar el servicio Barba?" description="No se puede deshacer." action="Borrar" /> },
      good: { note: "Lo que hay que decidir va en un diálogo; el toast cuenta lo que ya pasó.", render: () => <ToastPreview kind="default" title="Servicio archivado" description="Barba ya no sale en la reserva." action="Deshacer" /> },
    },
  ],
};

/* ── Calendar ──────────────────────────────────────────────────────────────────────────── */

const CALENDAR_FRAME = "rounded-2xl border border-border/60 bg-surface shadow-card";
const SLOTS = ["9:00", "10:30", "11:15", "15:00", "16:45"] as const;

/** La barbería cierra los domingos y no se reserva hacia atrás. */
const isClosed = (date: Date) => isSunday(date) || date < startOfDay(new Date());

function nextOpenDay(from: Date) {
  let day = startOfDay(from);
  while (isClosed(day)) day = addDays(day, 1);
  return day;
}

function SingleDay() {
  const [day, setDay] = React.useState<Date | undefined>(() => nextOpenDay(new Date()));
  return <Calendar mode="single" locale={es} selected={day} onSelect={setDay} disabled={isClosed} className={CALENDAR_FRAME} />;
}

function VacationRange() {
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    const from = nextOpenDay(addDays(new Date(), 7));
    return { from, to: addDays(from, 4) };
  });
  return <Calendar mode="range" locale={es} selected={range} onSelect={setRange} className={CALENDAR_FRAME} />;
}

function BookingDay() {
  const [day, setDay] = React.useState<Date | undefined>(() => nextOpenDay(new Date()));
  const [slot, setSlot] = React.useState<string | null>(null);
  const pick = (next: Date | undefined) => {
    setDay(next);
    setSlot(null);
  };
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <Calendar mode="single" locale={es} selected={day} onSelect={pick} disabled={isClosed} />
      <div className="flex w-full min-w-0 flex-col gap-3">
        <p className="text-sm font-semibold text-text-primary first-letter:uppercase">{day ? format(day, "EEEE d 'de' MMMM", { locale: es }) : "Elige un día"}</p>
        {day && (
          <div key={day.toISOString()} role="radiogroup" aria-label="Hora" className="dos-rise grid grid-cols-3 gap-2">
            {SLOTS.map((time) => (
              <Button key={time} size="sm" role="radio" aria-checked={slot === time} variant={slot === time ? "default" : "outline"} onClick={() => setSlot(time)} className="tabular-nums">
                {time}
              </Button>
            ))}
          </div>
        )}
        <p className="text-xs text-text-muted">{slot ? `Corte clásico con Mateo a las ${slot}.` : "Los domingos la sucursal está cerrada."}</p>
      </div>
    </div>
  );
}

export const calendarVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un día o un rango: según lo que se esté eligiendo.",
    items: [
      { id: "calendar-single", label: "Un día", note: "La fecha de una cita: los días cerrados no se pueden tocar.", code: '<Calendar mode="single" disabled={isClosed} />', render: () => <SingleDay /> },
      { id: "calendar-range", label: "Rango", note: "Vacaciones o un periodo de reporte: del primer al último día.", code: '<Calendar mode="range" />', render: () => <VacationRange /> },
    ],
  },
  anatomy: {
    lead: "La cabecera con el mes y sus flechas, la fila de los días de la semana y la rejilla de días.",
    render: () => (
      <div className="relative">
        <SingleDay />
        <AnatomyPin n={1} className="-top-2.5 left-1/2 -translate-x-1/2" />
        <AnatomyPin n={2} className="-left-2.5 top-[58px]" />
        <AnatomyPin n={3} className="-left-2.5 top-[110px]" />
        <AnatomyPin n={4} className="-right-2.5 bottom-12" />
      </div>
    ),
    marks: [
      "La cabecera: el mes escrito y las flechas para cambiar de mes.",
      "Los días de la semana, en el idioma de locale.",
      "La rejilla: cada día es un botón; hoy lleva su marca y el elegido, el primario.",
      "Los días de disabled se apagan y no se pueden tocar.",
    ],
  },
  states: {
    lead: "Lo que muestra cada día. Se recorren solos.",
    items: [
      { id: "calendar-empty", label: "Sin elegir", note: "Solo hoy marcado.", render: () => <Calendar mode="single" locale={es} disabled={isClosed} className={CALENDAR_FRAME} /> },
      { id: "calendar-picked", label: "Día elegido", note: "El elegido en primario.", render: () => <SingleDay /> },
      { id: "calendar-range-half", label: "Rango a medias", note: "Elegido el primer día; falta el último.", render: () => <Calendar mode="range" locale={es} selected={{ from: nextOpenDay(addDays(new Date(), 3)), to: undefined }} className={CALENDAR_FRAME} /> },
    ],
  },
  inAction: { lead: "Reservar: el día deja ver sus horas libres y los domingos ni se ofrecen.", hint: "Elige un día y una hora", render: () => <BookingDay /> },
  keyboard: [
    { key: "← / →", does: "día anterior o siguiente" },
    { key: "↑ / ↓", does: "el mismo día de la semana anterior o siguiente" },
    { key: "Re Pág / Av Pág", does: "mes anterior o siguiente (con Mayús, año)" },
    { key: "Inicio / Fin", does: "primer o último día de la semana" },
    { key: "Enter / Espacio", does: "elige el día con el foco" },
  ],
  checks: [
    { id: "locale", title: "En español", detail: "locale={es}: meses, días y el lunes como primer día.", code: "locale={es}" },
    { id: "disabled", title: "Lo cerrado, apagado", detail: "Domingos y días pasados en disabled, no en un error después.", code: "disabled={isClosed}" },
    { id: "form", title: "En un formulario, en un popover", detail: "El campo muestra la fecha escrita; el mes sale al tocarlo (DatePicker).", code: "<DatePicker />" },
    { id: "written", title: "La fecha elegida, escrita", detail: "«martes 22 de diciembre» al lado: no hay que buscar el día marcado.", code: 'format(day, "EEEE d \'de\' MMMM", { locale: es })' },
    { id: "contrast", title: "Hoy y elegido se distinguen sin color", detail: "Hoy con su marca; el elegido con fondo lleno y aria-selected.", code: "AA · 3:1 en el borde" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Calendar", body: "react-day-picker con los tokens del sistema: un día o un rango." },
  ],
  rules: [
    {
      title: "Lo que no se puede elegir, apagado",
      bad: { note: "Todos los días se ven iguales: el cliente elige domingo y luego recibe un error.", render: () => <Calendar mode="single" locale={es} className={CALENDAR_FRAME} /> },
      good: { note: "Domingos y días pasados, deshabilitados desde el calendario.", render: () => <Calendar mode="single" locale={es} disabled={isClosed} className={CALENDAR_FRAME} /> },
    },
    {
      title: "En un formulario, dentro de un popover",
      bad: { note: "Un mes entero abierto entre dos campos empuja todo el formulario.", render: () => <div className="flex flex-col gap-2"><span className="h-9 w-[250px] rounded-md border border-border/60" /><Calendar mode="single" locale={es} className="origin-top-left scale-90" /></div> },
      good: { note: "Un campo con la fecha escrita; el calendario sale al tocarlo (DatePicker).", render: () => <Button variant="outline" className="w-[250px] justify-start font-normal"><ThemaIcon name="calendar" size="sm" />Martes 22 de diciembre</Button> },
    },
  ],
};

/* ── ActivityDropdown ──────────────────────────────────────────────────────────────────── */

const SHOP_ACTIVITY: ActivityItem[] = [
  { id: "activity-booking", icon: <ThemaIcon name="appointment" size="sm" className="text-current" />, tone: "primary", title: "Reserva nueva", description: "Carlos Rojas · mañana 10:30 con Mateo.", time: "Justo ahora" },
  { id: "activity-payment", icon: <ThemaIcon name="cashRegister" size="sm" className="text-current" />, tone: "positive", title: "Cobro registrado", description: "Corte y barba · $45.000 en efectivo.", time: "Hace 8 min" },
  { id: "activity-late", icon: <ThemaIcon name="clock" size="sm" className="text-current" />, tone: "warning", title: "Llega tarde", description: "Andrés Gómez avisó 15 minutos de retraso.", time: "Hace 20 min" },
  { id: "activity-noshow", icon: <ThemaIcon name="warning" size="sm" className="text-current" />, tone: "negative", title: "No vino", description: "Julián Mora · 9:00 con Daniela.", time: "Hace 2 h" },
];

function ShopActivity() {
  const [read, setRead] = React.useState<string[]>([]);
  const items = SHOP_ACTIVITY.map((item) => ({
    ...item,
    tone: read.includes(item.id) ? ("default" as const) : item.tone,
    onClick: () => setRead((current) => (current.includes(item.id) ? current : [...current, item.id])),
  }));
  const pending = SHOP_ACTIVITY.length - read.length;
  return (
    <div className="w-full max-w-sm">
      <ActivityDropdown items={items} title="Actividad de hoy" description={pending ? `${pending} sin revisar` : "Todo revisado"} defaultOpen />
    </div>
  );
}

const TONE_LABEL = { primary: "Marca", positive: "Positivo", warning: "Atención", negative: "Negativo" } as const;

export const activityDropdownVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El tono de cada fila dice si pide algo. Toca uno.",
    items: SHOP_ACTIVITY.map((item, index) => {
      const tone = (["primary", "positive", "warning", "negative"] as const)[index];
      return {
        id: `activity-tone-${tone}`,
        label: TONE_LABEL[tone],
        note: item.title,
        code: `{ tone: "${tone}", title: "${item.title}" }`,
        render: () => <ActivityDropdown items={[item]} title="Actividad de hoy" defaultOpen className="w-[300px]" />,
      };
    }),
  },
  anatomy: {
    lead: "Una cabecera que pliega y, debajo, las filas que entran en cascada.",
    render: () => (
      <div className="relative">
        <ActivityDropdown items={SHOP_ACTIVITY.slice(0, 2)} title="Actividad de hoy" defaultOpen className="w-[320px]" />
        <AnatomyPin n={1} className="-left-2.5 top-6" />
        <AnatomyPin n={2} className="-right-2.5 top-6" />
        <AnatomyPin n={3} className="-left-2.5 top-[92px]" />
        <AnatomyPin n={4} className="left-[120px] top-[84px]" />
        <AnatomyPin n={5} className="-right-2.5 top-[92px]" />
      </div>
    ),
    marks: [
      "La cabecera: un botón con el título y, cerrada, el resumen (description).",
      "El chevron gira al abrir; aria-expanded lo anuncia.",
      "El chip de la fila toma el color de tone.",
      "Título corto y descripción con el quién y el cuándo.",
      "La hora, a la derecha y apagada.",
    ],
  },
  states: {
    lead: "Cerrada resume; abierta cuenta qué pasó, en orden.",
    items: [
      { id: "activity-closed", label: "Cerrada", note: "La cabecera y cuántas cosas hay.", render: () => <ActivityDropdown items={SHOP_ACTIVITY} title="Actividad de hoy" description="4 sin revisar" className="w-[300px]" /> },
      { id: "activity-open", label: "Abierta", note: "Las filas en cascada, de la más reciente a la más vieja.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(0, 2)} title="Actividad de hoy" defaultOpen className="w-[300px]" /> },
      { id: "activity-empty", label: "Vacía", note: "Sin movimiento: una frase, no un hueco.", render: () => <ActivityDropdown items={[]} title="Actividad de hoy" defaultOpen emptyLabel="Nada nuevo desde que abriste la sucursal." className="w-[300px]" /> },
    ],
  },
  inAction: { lead: "Lo que pasó en la sucursal: reservas, cobros y avisos. Toca una fila y queda revisada.", hint: "Toca una fila", render: () => <ShopActivity /> },
  keyboard: [
    { key: "Tab", does: "llega a la cabecera y, abierta, a cada fila que se puede tocar" },
    { key: "Enter / Espacio", does: "abre o cierra la tarjeta, o abre la fila con el foco" },
  ],
  checks: [
    { id: "expanded", title: "La cabecera anuncia si está abierta", detail: "Ya lleva aria-expanded y aria-controls; no la cambies por un div.", code: "aria-expanded={isOpen}" },
    { id: "inert", title: "Cerrada, las filas no se alcanzan", detail: "El panel cerrado es inert: Tab no se pierde en filas invisibles.", code: "inert={!isOpen}" },
    { id: "summary", title: "Cerrada, resume", detail: "description dice cuántas hay sin revisar.", code: 'description="4 sin revisar"' },
    { id: "tone", title: "Tono solo para lo que pide algo", detail: "warning y negative para avisos; lo revisado vuelve a default.", code: 'tone="warning"' },
    { id: "empty", title: "Vacía, con una frase", detail: "emptyLabel cuenta que no hay nada, no deja un hueco.", code: 'emptyLabel="Nada nuevo desde que abriste la sucursal."' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Nace ActivityDropdown", body: "Tarjeta plegable con filas en cascada y tonos por fila." },
  ],
  rules: [
    {
      title: "Título corto, detalle debajo",
      bad: { note: "Todo en el título: no se ve de un vistazo qué tipo de cosa pasó.", render: () => <ActivityDropdown items={[{ id: "activity-long", title: "Carlos Rojas reservó un corte mañana a las 10:30 con Mateo", time: "Justo ahora" }]} title="Actividad" defaultOpen className="w-[300px]" /> },
      good: { note: "El qué en dos palabras; el quién y el cuándo, en la descripción.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(0, 1)} title="Actividad" defaultOpen className="w-[300px]" /> },
    },
    {
      title: "El tono marca lo que pide algo",
      bad: { note: "Todo en el color de marca: el «No vino» se pierde entre las reservas.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(2).map((item) => ({ ...item, tone: "primary" as const }))} title="Actividad" defaultOpen className="w-[300px]" /> },
      good: { note: "Atención y negativo solo para lo que hay que mirar.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(2)} title="Actividad" defaultOpen className="w-[300px]" /> },
    },
  ],
};
