import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon, type IconName } from "@/icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState, SkeletonTableRows } from "@/components/feedback";
import { ErrorState } from "@/lib/query/ErrorState";
import { ApiError } from "@/lib/api";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";
import { DecisionPicker, type DecisionItem } from "../DecisionPicker";

/* ── Datos de la barbería ──────────────────────────────────────────────────────────────── */

const AGENDA = [
  { time: "9:00", client: "Andrés Gómez", service: "Corte clásico", barber: "Mateo Ruiz", price: "$30.000" },
  { time: "10:30", client: "Carlos Rojas", service: "Arreglo de barba", barber: "Daniela Osorio", price: "$15.000" },
  { time: "11:15", client: "Julián Mora", service: "Corte + barba", barber: "Santiago Pérez", price: "$45.000" },
] as const;

const NETWORK_ERROR = new ApiError({ code: "network", message: "Se perdió la conexión", status: 0 });

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

/** La tarjeta «Agenda de hoy» donde viven las demos: el borde lo pone ella, no el lienzo. */
function AgendaCard({ children, title = "Agenda de hoy", className }: { children: React.ReactNode; title?: string; className?: string }) {
  return (
    <div className={cn("w-full max-w-md overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium", className)}>
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        <span className="text-xs text-text-muted">Sede Centro</span>
      </div>
      {children}
    </div>
  );
}

function AgendaRows() {
  return (
    <ul className="divide-y divide-border/60">
      {AGENDA.map((row, i) => (
        <li key={row.client} className="dos-rise flex items-center gap-3 px-4 py-3" style={{ "--i": i } as React.CSSProperties}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials(row.client)}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-text-primary">{row.client}</span>
            <span className="block truncate text-xs text-text-muted">
              {row.time} · {row.service} · {row.barber}
            </span>
          </span>
          <span className="text-sm tabular-nums text-text-secondary">{row.price}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── Cuál usar ─────────────────────────────────────────────────────────────────────────── */

function ToastLook({ icon, tone, title, detail }: { icon: IconName; tone: string; title: string; detail?: string }) {
  return (
    <div className="flex w-full max-w-xs items-start gap-3 rounded-xl border border-border/60 bg-surface p-3.5 shadow-premium">
      <ThemaIcon name={icon} className={cn("mt-0.5 size-4 shrink-0", tone)} />
      <span>
        <span className="block text-sm font-medium text-text-primary">{title}</span>
        {detail && <span className="block text-xs text-text-secondary">{detail}</span>}
      </span>
    </div>
  );
}

const DECISION: readonly DecisionItem[] = [
  {
    id: "first",
    when: "nadie creó nada todavía",
    use: "EmptyState con el botón primario para crear el primero",
    href: "#/components/empty-state",
    preview: <EmptyState className="w-full max-w-md p-8" icon="scissors" title="Todavía no hay servicios" description="Crea el primero —por ejemplo, Corte clásico a $30.000— y aparecerá en la agenda." action={<Button size="sm">Crear servicio</Button>} />,
  },
  {
    id: "filtered",
    when: "hay datos, pero el filtro o la búsqueda los dejó fuera",
    use: "EmptyState con «Limpiar filtros»",
    href: "#/components/empty-state",
    preview: <EmptyState className="w-full max-w-md p-8" icon="search" title="Sin clientes para «Andrés Gomes»" description="Revisa la ortografía o quita alguno de los 2 filtros activos." action={<Button size="sm" variant="outline">Limpiar filtros</Button>} />,
  },
  {
    id: "error",
    when: "algo falló del lado del sistema",
    use: "ErrorState con reintento (lo pone QueryBoundary)",
    href: "#/components/page-shell",
    preview: (
      <AgendaCard>
        <div className="p-4">
          <ErrorState error={NETWORK_ERROR} onRetry={() => toast("Reintentando…")} compact />
        </div>
      </AgendaCard>
    ),
  },
  {
    id: "access",
    when: "el contenido existe pero no es para esta persona",
    use: "EmptyState sin acción: explica a quién pedirlo",
    href: "#/components/empty-state",
    preview: <EmptyState className="w-full max-w-md p-8" icon="lock" iconTone="amber" title="No tienes acceso a la nómina" description="Pide a quien administra la barbería que te habilite el módulo de Nómina." />,
  },
  {
    id: "loading",
    when: "algo está cargando y ya sabemos su forma",
    use: "Skeleton con la silueta del contenido",
    href: "#/components/skeleton",
    preview: (
      <AgendaCard>
        <SkeletonTableRows rows={3} columns={3} head={false} />
      </AgendaCard>
    ),
  },
  {
    id: "toast",
    when: "algo pasó y no hay nada que decidir",
    use: "toast",
    href: "#/components/thema-toaster",
    preview: <ToastLook icon="success" tone="text-success" title="Cobro registrado" detail="Corte clásico · $30.000 · Efectivo" />,
  },
  {
    id: "alert",
    when: "hay que avisar dentro de una sección y que se quede",
    use: "Alert (info, success, warning, destructive)",
    href: "#/components/alert",
    preview: (
      <Alert variant="warning" className="max-w-md">
        <AlertTitle>Quedan 3 citas sin cobrar</AlertTitle>
        <AlertDescription>El turno de Daniela Osorio cierra en 2 horas.</AlertDescription>
      </Alert>
    ),
  },
  {
    id: "attention",
    when: "hay temas por atender arriba de la pantalla, cada uno con sus casos",
    use: "AttentionCenter",
    href: "#/components/attention-center",
    preview: (
      <div className="w-full max-w-md space-y-2">
        {[
          ["wallet", "Citas sin cobrar", "2", "text-warning-text"],
          ["users", "Clientes que no vuelven", "5", "text-destructive-text"],
        ].map(([icon, label, count, tone]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3">
            <ThemaIcon name={icon as IconName} className={cn("size-4", tone)} />
            <span className="flex-1 text-sm font-medium text-text-primary">{label}</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-text-secondary">{count}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "strip",
    when: "un aviso con su decisión (aplicar o descartar una propuesta)",
    use: "AttentionStrip",
    href: "#/components/attention-strip",
    preview: (
      <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3">
        <span className="h-8 w-1 rounded-full bg-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-text-primary">Mover a Julián Mora a las 12:00</span>
          <span className="block text-xs text-text-muted">Así Santiago Pérez no queda con dos citas a la vez.</span>
        </span>
        <Button size="sm">Aplicar</Button>
      </div>
    ),
  },
];

export function EstadosDecision() {
  return <DecisionPicker items={DECISION} label="Situaciones" />;
}

/* ── Estados vacíos ────────────────────────────────────────────────────────────────────── */

const EMPTIES = [
  {
    id: "first",
    label: "Primera vez",
    exit: "Crear el primero",
    node: <EmptyState className="p-8" icon="calendar" title="Todavía no hay citas" description="Cuando agendes la primera aparecerá aquí con su barbero, su hora y su precio." action={<Button size="sm"><ThemaIcon name="plus" />Nueva cita</Button>} />,
  },
  {
    id: "filter",
    label: "Sin resultados",
    exit: "Aflojar el filtro",
    node: <EmptyState className="p-8" icon="search" title="Sin resultados para «Rojs»" description="Revisa la ortografía o quita alguno de los 2 filtros activos." action={<Button size="sm" variant="outline">Limpiar filtros</Button>} />,
  },
  {
    id: "fail",
    label: "No cargó",
    exit: "Reintentar",
    node: <EmptyState className="p-8" icon="refresh" iconTone="rose" title="No pudimos cargar la lista" description="Se perdió la conexión con el servidor. Inténtalo de nuevo en unos segundos." action={<Button size="sm" variant="outline">Intentar de nuevo</Button>} />,
  },
  {
    id: "access",
    label: "Sin acceso",
    exit: "Decir a quién pedirlo",
    node: <EmptyState className="p-8" icon="lock" iconTone="amber" title="No tienes acceso a este reporte" description="Pide a quien administra la barbería que te habilite el módulo de Métricas." />,
  },
] as const;

export function EmptyGallery() {
  const [selected, setSelected] = React.useState<string>(EMPTIES[0].id);
  const current = EMPTIES.find((item) => item.id === selected) ?? EMPTIES[0];
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Motivos de un vacío" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {EMPTIES.map((item, i) => {
          const isSelected = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className={cn(
                "dos-rise rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-0.5"
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="block text-sm font-semibold text-text-primary">{item.label}</span>
              <span className="block text-xs text-text-muted">Salida: {item.exit}</span>
            </button>
          );
        })}
      </div>
      <VisualStage className="min-h-[340px]">
        <div key={current.id} className="dos-rise w-full max-w-md">
          {current.node}
        </div>
      </VisualStage>
    </div>
  );
}

/* ── La vida de una consulta ───────────────────────────────────────────────────────────── */

const PHASES = [
  { id: "loading", label: "Cargando", note: "El skeleton copia la silueta: al llegar los datos nada salta." },
  { id: "error", label: "Error", note: "Título humano y reintento; nunca culpa a la persona." },
  { id: "empty", label: "Vacío", note: "Dice qué pasó y ofrece la salida." },
  { id: "data", label: "Datos", note: "Lo que la pantalla quería enseñar." },
] as const;

type Phase = (typeof PHASES)[number]["id"];

const PHASE_MS = 1800;
const RETRY_MS = 900;

export function QueryLifecycle() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = React.useState<Phase>("loading");
  const [auto, setAuto] = React.useState(true);
  const playing = auto && !reduced;

  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setPhase((current) => PHASES[(PHASES.findIndex((item) => item.id === current) + 1) % PHASES.length].id);
    }, PHASE_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const retry = () => {
    setAuto(false);
    setPhase("loading");
    window.setTimeout(() => setPhase("data"), RETRY_MS);
  };
  const note = PHASES.find((item) => item.id === phase)?.note;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
      <VisualStage className="min-h-[320px]">
        <AgendaCard>
          <div key={phase} className="dos-rise">
            {phase === "loading" && <SkeletonTableRows rows={3} columns={3} head={false} />}
            {phase === "error" && (
              <div className="p-4">
                <ErrorState error={NETWORK_ERROR} onRetry={retry} compact />
              </div>
            )}
            {phase === "empty" && (
              <div className="p-4">
                <EmptyState className="border-0 bg-transparent p-6" icon="calendar" title="Hoy no hay citas" description="Cuando alguien reserve aparecerá aquí." />
              </div>
            )}
            {phase === "data" && <AgendaRows />}
          </div>
        </AgendaCard>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{playing ? "Recorriendo los estados…" : "Elige un estado o toca «Intentar de nuevo»"}</span>
      </VisualStage>
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label="Estado de la consulta" className="flex flex-col gap-1.5">
          {PHASES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={phase === item.id}
              onClick={() => {
                setAuto(false);
                setPhase(item.id);
              }}
              className={cn(
                "flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition-all",
                phase === item.id ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
              )}
            >
              {item.label}
              {phase === item.id && <ThemaIcon name="check" className="size-4 text-primary" />}
            </button>
          ))}
        </div>
        <p key={phase} className="dos-rise px-1 text-sm text-text-secondary">
          {note}
        </p>
      </div>
    </div>
  );
}
