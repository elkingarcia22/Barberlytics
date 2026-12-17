import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AIButton } from "@/components/ai-interaction/AIButton";
import { SegmentedControl } from "@/components/selection";
import { CodeBlock } from "../../../components/CodeBlock";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * Escenas de la guía de botones: qué tamaño según el lugar, dónde va el icono y cuándo el
 * botón es de IA. Los tamaños y alturas salen de `src/components/ui/button.tsx`.
 */

/* ── Tamaño según el lugar ─────────────────────────────────────────────────────────────── */

const PLACES = {
  densa: { label: "Fila densa", size: "xs", px: 24, note: "xs (24 px): dentro de chips y filas apretadas." },
  tarjeta: { label: "Tabla o tarjeta", size: "sm", px: 28, note: "sm (28 px): tablas, tarjetas y barras." },
  pantalla: { label: "Pantalla", size: "default", px: 32, note: "Por defecto (32 px): lo normal del producto." },
  portada: { label: "Portada o vacío", size: "lg", px: 36, note: "lg (36 px): solo en portadas, vacíos y pies de drawer." },
} as const;

type PlaceId = keyof typeof PLACES;

const PLACE_OPTIONS = (Object.keys(PLACES) as PlaceId[]).map((value) => ({ value, label: PLACES[value].label }));

function PlaceScene({ id }: { id: PlaceId }) {
  if (id === "densa") {
    return (
      <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface px-3 py-2">
        <span className="min-w-0 truncate text-xs text-text-secondary">Recordatorio por SMS · Andrés Gómez · 9:00</span>
        <Button size="xs" variant="outline">
          <ThemaIcon name="refresh" />
          Reenviar
        </Button>
      </div>
    );
  }
  if (id === "tarjeta") {
    return (
      <div className="w-full max-w-xs rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
        <p className="text-sm font-semibold text-text-primary">Daniela Osorio</p>
        <p className="text-xs text-text-muted">6 citas hoy · primera a las 9:00</p>
        <div className="mt-3 flex justify-end">
          <Button size="sm" variant="outline">
            Ver agenda
          </Button>
        </div>
      </div>
    );
  }
  if (id === "pantalla") {
    return (
      <div className="flex w-full max-w-md items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div>
          <p className="font-heading text-xl font-bold text-text-primary">Agenda</p>
          <p className="text-xs text-text-muted">Martes · 14 citas</p>
        </div>
        <Button>
          <ThemaIcon name="plus" />
          Nueva cita
        </Button>
      </div>
    );
  }
  return (
    <div className="flex max-w-xs flex-col items-center gap-3 text-center">
      <ThemaIcon name="scissors" className="size-8 text-text-muted" />
      <p className="text-sm font-semibold text-text-primary">Aún no hay servicios</p>
      <p className="text-xs text-text-muted">Crea el primero para que aparezca en la agenda y en la reserva.</p>
      <Button size="lg">
        <ThemaIcon name="plus" />
        Crear servicio
      </Button>
    </div>
  );
}

export function SizeByPlace() {
  const [id, setId] = React.useState<PlaceId>("pantalla");
  const place = PLACES[id];
  return (
    <div className="space-y-4">
      <SegmentedControl options={PLACE_OPTIONS} value={id} onChange={(value) => setId(value as PlaceId)} ariaLabel="Lugar del botón" />
      <VisualStage className="min-h-[260px]">
        <div key={id} className="dos-rise flex w-full justify-center pb-6">
          <PlaceScene id={id} />
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{place.note}</span>
        <span className="absolute right-5 top-4 flex items-end gap-1.5" aria-hidden>
          {(Object.keys(PLACES) as PlaceId[]).map((key) => (
            <span
              key={key}
              className={key === id ? "w-1.5 rounded-full bg-primary transition-colors" : "w-1.5 rounded-full bg-border transition-colors"}
              style={{ height: PLACES[key].px }}
            />
          ))}
        </span>
      </VisualStage>
    </div>
  );
}

/* ── Dónde va el icono ─────────────────────────────────────────────────────────────────── */

const ICON_CASES = {
  delante: {
    label: "Delante",
    note: "El sitio de siempre: el icono refuerza el verbo.",
    code: '<Button><ThemaIcon name="plus" />Nueva cita</Button>',
  },
  detras: {
    label: "Detrás",
    note: "Solo cuando indica dirección: lleva a otra pantalla.",
    code: '<Button variant="outline">Ver agenda<ThemaIcon name="arrowRight" /></Button>',
  },
  solo: {
    label: "Solo icono",
    note: "Terciario, con aria-label y tooltip, siempre. Pasa por encima.",
    code: '<Button variant="ghost" size="icon" aria-label="Descargar recibo"><ThemaIcon name="download" /></Button>',
  },
  peligro: {
    label: "Con peligro",
    note: "El icono toma el color del texto de la variante; nunca trae color propio.",
    code: '<Button variant="destructive"><ThemaIcon name="close" />Eliminar</Button>',
  },
} as const;

type IconCaseId = keyof typeof ICON_CASES;

const ICON_OPTIONS = (Object.keys(ICON_CASES) as IconCaseId[]).map((value) => ({ value, label: ICON_CASES[value].label }));

function IconButton({ id }: { id: IconCaseId }) {
  if (id === "delante") {
    return (
      <Button size="lg">
        <ThemaIcon name="plus" />
        Nueva cita
      </Button>
    );
  }
  if (id === "detras") {
    return (
      <Button size="lg" variant="outline">
        Ver agenda
        <ThemaIcon name="arrowRight" />
      </Button>
    );
  }
  if (id === "solo") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label="Descargar recibo">
            <ThemaIcon name="download" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Descargar recibo</TooltipContent>
      </Tooltip>
    );
  }
  return (
    <Button size="lg" variant="destructive">
      <ThemaIcon name="close" />
      Eliminar
    </Button>
  );
}

export function IconPlacement() {
  const [id, setId] = React.useState<IconCaseId>("delante");
  const item = ICON_CASES[id];
  return (
    <div className="space-y-4">
      <SegmentedControl options={ICON_OPTIONS} value={id} onChange={(value) => setId(value as IconCaseId)} ariaLabel="Posición del icono" />
      <VisualStage className="min-h-[220px] flex-col gap-5">
        <div key={id} className="dos-rise flex min-h-10 items-center">
          <IconButton id={id} />
        </div>
        <p className="max-w-sm text-center text-sm text-text-secondary">{item.note}</p>
        <code className="max-w-full overflow-x-auto rounded-lg bg-surface px-3 py-1.5 font-mono text-xs text-text-primary">{item.code}</code>
      </VisualStage>
    </div>
  );
}

/* ── El botón de IA ────────────────────────────────────────────────────────────────────── */

const AI_CODE = `import { AIButton } from "@/components/ai-interaction";

<AIButton label="Resumir visitas" />                          // la acción de IA de la pantalla
<AIButton label="Mejorar texto" variant="secondary" size="sm" />
<Button variant="ghost"><ThemaIcon name="sparkles" />Resumir</Button>  // dentro de una fila o tarjeta`;

const AI_WAIT_MS = 1300;

export function AiScene() {
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done">("idle");
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = () => {
    setPhase("busy");
    timer.current = window.setTimeout(() => setPhase("done"), AI_WAIT_MS);
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <VisualStage className="min-h-[300px]">
        <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Julián Mora</p>
              <p className="text-xs text-text-muted">12 visitas · última hace 3 semanas</p>
            </div>
            <Button variant="ghost" size="sm" onClick={run} disabled={phase === "busy"}>
              <ThemaIcon name="sparkles" />
              Resumir
            </Button>
          </div>
          <div className="mt-4 min-h-[64px]">
            {phase === "done" ? (
              <p className="dos-rise text-sm leading-relaxed text-text-secondary">
                Viene cada tres semanas con Mateo Ruiz. Casi siempre pide corte clásico ($30.000) y, una de cada dos veces, barba ($15.000).
              </p>
            ) : (
              <p className="text-sm text-text-muted">{phase === "busy" ? "La IA está leyendo sus visitas…" : "Pide un resumen de sus visitas."}</p>
            )}
          </div>
          <div className="mt-4 flex justify-end gap-2 border-t border-border/60 pt-3">
            {phase === "done" ? (
              <Button variant="outline" size="sm" onClick={() => setPhase("idle")}>
                Volver a empezar
              </Button>
            ) : null}
            <AIButton label="Resumir visitas" size="sm" loading={phase === "busy"} onClick={run} disabled={phase === "busy"} />
          </div>
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">Toca «Resumir visitas»</span>
      </VisualStage>
      <div className="space-y-3">
        <ul className="space-y-2 text-[15px] leading-relaxed text-text-secondary">
          <li>
            <span className="font-semibold text-text-primary">AIButton</span> para la acción de IA de la pantalla o de la tarjeta.
          </li>
          <li>
            <span className="font-semibold text-text-primary">AIButton secondary</span> cuando la IA ayuda pero no es lo principal.
          </li>
          <li>
            <span className="font-semibold text-text-primary">Terciario con la chispa</span> dentro de una fila o una cabecera, donde no cabe más peso.
          </li>
        </ul>
        <CodeBlock code={AI_CODE} language="tsx" />
      </div>
    </div>
  );
}
