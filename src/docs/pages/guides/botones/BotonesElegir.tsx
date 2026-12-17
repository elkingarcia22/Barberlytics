import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AIButton } from "@/components/ai-interaction/AIButton";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../../components/CodeBlock";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * Escenas de la guía de botones: elegir el botón según la situación y combinarlo con los demás
 * en los dos sitios que más se repiten (el pie de un formulario y la fila de una tabla).
 */

/* ── ¿Qué botón es? ────────────────────────────────────────────────────────────────────── */

interface Situation {
  id: string;
  ask: string;
  level: string;
  code: string;
  why: string;
  render: () => React.ReactNode;
}

const SITUATIONS: readonly Situation[] = [
  {
    id: "guardar",
    ask: "Guardar la cita de Andrés Gómez",
    level: "Primario",
    code: "<Button>Guardar cita</Button>",
    why: "Es la acción que cierra la tarea. Uno por pantalla, por tarjeta o por diálogo, y siempre al final del grupo.",
    render: () => <Button size="lg">Guardar cita</Button>,
  },
  {
    id: "cancelar",
    ask: "Salir del formulario sin guardar",
    level: "Secundario",
    code: '<Button variant="outline">Cancelar</Button>',
    why: "Acompaña al primario y va a su izquierda: cancelar, exportar, ver el detalle. «Cancelar» siempre es secundario.",
    render: () => (
      <Button size="lg" variant="outline">
        Cancelar
      </Button>
    ),
  },
  {
    id: "filtro",
    ask: "Ver solo las citas de Mateo Ruiz",
    level: "Relleno gris",
    code: '<Button variant="secondary">Mateo Ruiz</Button>',
    why: "Selecciones y filtros activos. No tiene color, así que no compite con el primario.",
    render: () => (
      <Button size="lg" variant="secondary">
        <ThemaIcon name="filter" />
        Mateo Ruiz
      </Button>
    ),
  },
  {
    id: "fila",
    ask: "Editar una cita desde su fila",
    level: "Terciario",
    code: '<Button variant="ghost" size="icon-sm" aria-label="Editar cita"><ThemaIcon name="edit" /></Button>',
    why: "Poco peso dentro de tablas, tarjetas y barras. Los botones de solo icono son terciarios y llevan aria-label.",
    render: () => (
      <Button size="icon-lg" variant="ghost" aria-label="Editar cita">
        <ThemaIcon name="edit" />
      </Button>
    ),
  },
  {
    id: "ver-todo",
    ask: "Ir a todas las citas de hoy",
    level: "Enlace",
    code: '<Button variant="link">Ver todo</Button>',
    why: "Para navegar dentro de un texto o al final de una lista: «Ver todo», enlaces legales. Nunca para algo que cambia datos.",
    render: () => (
      <Button size="lg" variant="link">
        Ver todo
      </Button>
    ),
  },
  {
    id: "borrar",
    ask: "Eliminar el servicio «Corte clásico»",
    level: "Peligro",
    code: '<Button variant="destructive">Eliminar</Button>',
    why: "Solo para borrar o suspender, y siempre después de pedir confirmación con ConfirmDialog.",
    render: () => (
      <Button size="lg" variant="destructive">
        <ThemaIcon name="close" />
        Eliminar
      </Button>
    ),
  },
  {
    id: "ia",
    ask: "Que la IA sugiera un horario",
    level: "IA",
    code: '<AIButton label="Sugerir horario" />',
    why: "Significa «esto lo hace la IA». Lleva la identidad de IA del tema; nunca se pinta a mano con un gradiente.",
    render: () => <AIButton label="Sugerir horario" />,
  },
];

export function ButtonDecision() {
  const [selected, setSelected] = React.useState(SITUATIONS[0].id);
  const current = SITUATIONS.find((item) => item.id === selected) ?? SITUATIONS[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div role="radiogroup" aria-label="Situaciones" className="flex flex-col gap-1.5">
        {SITUATIONS.map((item) => {
          const isSelected = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
              )}
            >
              {item.ask}
              {isSelected && <ThemaIcon name="arrowRight" className="size-4 shrink-0 text-primary" />}
            </button>
          );
        })}
      </div>
      <VisualStage className="min-h-[320px] flex-col items-stretch gap-6">
        <div key={current.id} className="dos-rise flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{current.level}</p>
          <div className="flex min-h-12 items-center justify-center">{current.render()}</div>
          <p className="max-w-md text-[15px] leading-relaxed text-text-secondary">{current.why}</p>
          <code className="max-w-full overflow-x-auto rounded-lg bg-surface px-3 py-1.5 font-mono text-xs text-text-primary">{current.code}</code>
        </div>
      </VisualStage>
    </div>
  );
}

/* ── Peso en la pantalla ───────────────────────────────────────────────────────────────── */

const WEIGHT_OPTIONS = [
  { value: "bien", label: "Con jerarquía" },
  { value: "mal", label: "Todo primario" },
];

export function SquintTest() {
  const [mode, setMode] = React.useState("bien");
  const [squint, setSquint] = React.useState(false);
  const flat = mode === "mal";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl options={WEIGHT_OPTIONS} value={mode} onChange={setMode} ariaLabel="Cómo se reparten los botones" />
        <label className="flex items-center gap-2.5 text-sm text-text-secondary">
          <Switch checked={squint} onCheckedChange={setSquint} aria-label="Entrecerrar los ojos" />
          Entrecerrar los ojos
        </label>
      </div>
      <VisualStage className="min-h-[260px]">
        <div
          className={cn("w-full max-w-md rounded-2xl border border-border/60 bg-surface shadow-premium transition-[filter] duration-500 motion-reduce:transition-none", squint && "blur-[3px]")}
          inert
        >
          <div className="flex items-start justify-between gap-3 border-b border-border/60 p-4">
            <div>
              <p className="text-sm font-semibold text-text-primary">Carlos Rojas · 10:30</p>
              <p className="text-xs text-text-muted">Corte clásico + barba · con Santiago Pérez</p>
            </div>
            <Button variant={flat ? "default" : "link"} size="sm">
              Ver historial
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 p-3">
            <Button variant={flat ? "default" : "ghost"} size="icon" aria-label="Enviar recordatorio">
              <ThemaIcon name="send" />
            </Button>
            <Button variant={flat ? "default" : "outline"}>Reagendar</Button>
            <Button>Cobrar $45.000</Button>
          </div>
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">
          {squint ? (flat ? "Todo pesa igual: no se sabe qué tocar" : "Solo se distingue «Cobrar»") : "Activa «Entrecerrar los ojos»"}
        </span>
      </VisualStage>
    </div>
  );
}

/* ── Pie de un formulario ──────────────────────────────────────────────────────────────── */

const FOOTERS = {
  formulario: {
    label: "Formulario",
    note: "Cancelar como secundario y el primario al final.",
    code: `<div className="flex justify-end gap-2">
  <Button variant="outline">Cancelar</Button>
  <Button>Guardar cambios</Button>
</div>`,
  },
  mas: {
    label: "Con más acciones",
    note: "Lo que no cabe va en «⋮», terciario y a la izquierda del grupo.",
    code: `<div className="flex justify-end gap-2">
  <Button variant="ghost" size="icon" aria-label="Más acciones"><ThemaIcon name="more" /></Button>
  <Button variant="outline">Cancelar</Button>
  <Button>Guardar cambios</Button>
</div>`,
  },
  borrar: {
    label: "Confirmar un borrado",
    note: "En la confirmación, el que borra es el principal y va en peligro.",
    code: `<div className="flex justify-end gap-2">
  <Button variant="outline">Cancelar</Button>
  <Button variant="destructive">Eliminar servicio</Button>
</div>`,
  },
} as const;

type FooterId = keyof typeof FOOTERS;

const FOOTER_OPTIONS = (Object.keys(FOOTERS) as FooterId[]).map((value) => ({ value, label: FOOTERS[value].label }));

function FooterButtons({ id }: { id: FooterId }) {
  return (
    <>
      {id === "mas" && (
        <Button variant="ghost" size="icon" aria-label="Más acciones">
          <ThemaIcon name="more" />
        </Button>
      )}
      <Button variant="outline">Cancelar</Button>
      {id === "borrar" ? <Button variant="destructive">Eliminar servicio</Button> : <Button>Guardar cambios</Button>}
    </>
  );
}

export function FormFooters() {
  const [id, setId] = React.useState<FooterId>("formulario");
  const footer = FOOTERS[id];
  return (
    <div className="space-y-4">
      <SegmentedControl options={FOOTER_OPTIONS} value={id} onChange={(value) => setId(value as FooterId)} ariaLabel="Tipo de pie" />
      <div className="space-y-4">
        <VisualStage className="min-h-[260px] pb-12">
          <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface shadow-premium">
            <div className="space-y-1 p-4">
              <p className="text-sm font-semibold text-text-primary">{id === "borrar" ? "¿Eliminar «Corte clásico»?" : "Editar servicio"}</p>
              <p className="text-xs text-text-muted">{id === "borrar" ? "Deja de aparecer en la agenda y en la reserva en línea." : "Corte clásico · $30.000 · 45 min"}</p>
            </div>
            <div key={id} className="dos-rise flex items-center justify-end gap-2 border-t border-border/60 p-3">
              <FooterButtons id={id} />
            </div>
          </div>
          <span className="absolute bottom-4 left-5 max-w-[80%] font-mono text-[11px] text-text-muted">{footer.note}</span>
        </VisualStage>
        <CodeBlock code={footer.code} language="tsx" />
      </div>
    </div>
  );
}

/* ── Fila de una tabla ─────────────────────────────────────────────────────────────────── */

const ROWS = [
  { time: "9:00", client: "Andrés Gómez", service: "Corte clásico", barber: "Mateo Ruiz" },
  { time: "10:30", client: "Carlos Rojas", service: "Corte + barba", barber: "Santiago Pérez" },
  { time: "11:15", client: "Julián Mora", service: "Barba", barber: "Daniela Osorio" },
];

const ROW_CODE = `<Button variant="ghost" size="icon-sm" aria-label="Editar cita"><ThemaIcon name="edit" /></Button>
<Button variant="ghost" size="icon-sm" aria-label="Más acciones"><ThemaIcon name="more" /></Button>`;

function RowIcon({ label, icon, onClick }: { label: string; icon: "edit" | "more"; onClick: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
          <ThemaIcon name={icon} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function TableRowActions() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-card">
        <ul className="divide-y divide-border/60">
          {ROWS.map((row) => (
            <li key={row.client} className="group/row flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
              <span className="w-11 shrink-0 font-mono text-xs text-text-muted tabular-nums">{row.time}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-text-primary">{row.client}</span>
                <span className="block truncate text-xs text-text-muted">
                  {row.service} · {row.barber}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <RowIcon label="Editar cita" icon="edit" onClick={() => toast(`Abrir la cita de ${row.client}`)} />
                <RowIcon label="Más acciones" icon="more" onClick={() => toast("Reagendar, enviar recordatorio, cancelar…")} />
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-end border-t border-border/60 px-2 py-1.5">
          <Button variant="link" size="sm">
            Ver todas las citas
          </Button>
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-[15px] leading-relaxed text-text-secondary">
          Las acciones de la fila son terciarias y de solo icono, con <code className="font-mono text-xs text-text-primary">aria-label</code> y tooltip. Al pie de la lista, un enlace para navegar. Pasa por encima o toca uno.
        </p>
        <CodeBlock code={ROW_CODE} language="tsx" />
      </div>
    </div>
  );
}
