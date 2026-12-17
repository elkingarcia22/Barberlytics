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
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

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
          <span className="text-sm font-semibold text-text-primary">Galería de la sede</span>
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
  inAction: { lead: "Subir las fotos de la sede: la barra cuenta cuánto falta y se vuelve verde al terminar.", hint: "Toca «Subir»", render: () => <GalleryUpload /> },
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
  inAction: { lead: "La lista de clientes que vuelven: mientras carga se ve su forma, y al llegar los datos nada salta.", hint: "Toca «Recargar»", render: () => <ClientListLoading /> },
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
  { id: "error", label: "Error", note: "Algo falló y no bloquea: se puede reintentar.", title: "No se pudo enviar el SMS", description: "El número de Julián no es válido." },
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
  inAction: { lead: "Cancelar una cita: el toast confirma, dice qué sigue y deja deshacer sin un diálogo de por medio.", hint: "Cancela la cita y luego «Deshacer»", render: () => <CancelAppointment /> },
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
        <p className="text-xs text-text-muted">{slot ? `Corte clásico con Mateo a las ${slot}.` : "Los domingos la sede está cerrada."}</p>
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
  inAction: { lead: "Reservar: el día deja ver sus horas libres y los domingos ni se ofrecen.", hint: "Elige un día y una hora", render: () => <BookingDay /> },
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
  { id: "activity-noshow", icon: <ThemaIcon name="warning" size="sm" className="text-current" />, tone: "negative", title: "No asistió", description: "Julián Mora · 9:00 con Daniela.", time: "Hace 2 h" },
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

export const activityDropdownVisual: DocVisual = {
  states: {
    lead: "Cerrada resume; abierta cuenta qué pasó, en orden.",
    items: [
      { id: "activity-closed", label: "Cerrada", note: "La cabecera y cuántas cosas hay.", render: () => <ActivityDropdown items={SHOP_ACTIVITY} title="Actividad de hoy" description="4 sin revisar" className="w-[300px]" /> },
      { id: "activity-open", label: "Abierta", note: "Las filas en cascada, de la más reciente a la más vieja.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(0, 2)} title="Actividad de hoy" defaultOpen className="w-[300px]" /> },
      { id: "activity-empty", label: "Vacía", note: "Sin movimiento: una frase, no un hueco.", render: () => <ActivityDropdown items={[]} title="Actividad de hoy" defaultOpen emptyLabel="Nada nuevo desde que abriste la sede." className="w-[300px]" /> },
    ],
  },
  inAction: { lead: "Lo que pasó en la sede: reservas, cobros y avisos. Toca una fila y queda revisada.", hint: "Toca una fila", render: () => <ShopActivity /> },
  rules: [
    {
      title: "Título corto, detalle debajo",
      bad: { note: "Todo en el título: no se ve de un vistazo qué tipo de cosa pasó.", render: () => <ActivityDropdown items={[{ id: "activity-long", title: "Carlos Rojas reservó un corte mañana a las 10:30 con Mateo", time: "Justo ahora" }]} title="Actividad" defaultOpen className="w-[300px]" /> },
      good: { note: "El qué en dos palabras; el quién y el cuándo, en la descripción.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(0, 1)} title="Actividad" defaultOpen className="w-[300px]" /> },
    },
    {
      title: "El tono marca lo que pide algo",
      bad: { note: "Todo en el color de marca: el «No asistió» se pierde entre las reservas.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(2).map((item) => ({ ...item, tone: "primary" as const }))} title="Actividad" defaultOpen className="w-[300px]" /> },
      good: { note: "Atención y negativo solo para lo que hay que mirar.", render: () => <ActivityDropdown items={SHOP_ACTIVITY.slice(2)} title="Actividad" defaultOpen className="w-[300px]" /> },
    },
  ],
};
