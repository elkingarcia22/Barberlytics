import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * Escenas de la guía de ventanas: elegir la pieza según la situación (con un esquema animado de
 * cómo aparece sobre la página), sus medidas reales y cómo se cierra cada una.
 */

type Kind = "drawer" | "panel" | "modal" | "alerta" | "popover" | "toast" | "agente";

interface Choice {
  id: Kind;
  ask: string;
  piece: string;
  href: string;
  why: string;
}

const CHOICES: readonly Choice[] = [
  { id: "drawer", ask: "Ver la ficha de Andrés Gómez", piece: "DrawerShell", href: "#/components/drawer-shell", why: "Ver o editar un registro, filtrar una lista o llenar un formulario largo sin perder la página de fondo." },
  { id: "panel", ask: "Cobrar mirando la agenda", piece: "SidePanelShell", href: "#/components/side-panel-shell", why: "Trabajar al lado de la página: la empuja y la deja usable. No es modal; solo uno abierto a la vez." },
  { id: "modal", ask: "Crear una etiqueta (2 campos)", piece: "ModalShell", href: "#/components/modal-shell", why: "Decidir o completar algo corto que no puede esperar: 2 o 3 campos, anunciar algo nuevo." },
  { id: "alerta", ask: "Eliminar el servicio «Corte clásico»", piece: "ConfirmDialog", href: "#/components/confirm-dialog", why: "Lo que no se puede dejar a medias: eliminar, salir sin guardar, sesión por expirar. Sin X y no se cierra afuera." },
  { id: "popover", ask: "Quitar 3 citas marcadas desde la barra", piece: "ConfirmActionPopover", href: "#/components/confirm-action-popover", why: "El sí o no de una acción de la barra, pegado al botón que la pide: no tapa la tabla que explica la decisión." },
  { id: "toast", ask: "Contar que salió el recordatorio", piece: "toast (ThemaToaster)", href: "#/components/thema-toaster", why: "Solo hay que contar que algo pasó y no hay nada que decidir: «Recordatorio enviado por SMS»." },
  { id: "agente", ask: "Que la IA redacte el SMS", piece: "AiAgentDrawer", href: "#/components/ai-agent-drawer", why: "El trabajo es sobre lo que ya está abierto y lo hace la IA: un campo, una selección, un dato." },
];

const ENTER = "animate-in fade-in duration-500 motion-reduce:animate-none";

function PageSkeleton({ narrow = false }: { narrow?: boolean }) {
  return (
    <div className={cn("absolute inset-y-0 left-0 space-y-2 p-4", narrow ? "right-[40%]" : "right-0")}>
      <div className="h-3 w-24 rounded-full bg-border/80" />
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex items-center gap-2 rounded-lg bg-border/40 p-2">
          <span className="size-4 rounded-full bg-border/80" />
          <span className="h-2 flex-1 rounded-full bg-border/80" />
        </div>
      ))}
    </div>
  );
}

function Veil() {
  return <div className={cn("absolute inset-0 bg-background/60", ENTER)} />;
}

function Sheet({ title, className, ai = false }: { title: string; className?: string; ai?: boolean }) {
  return (
    <div className={cn("absolute inset-y-2 right-2 flex w-[44%] flex-col rounded-xl border border-border/60 bg-surface shadow-premium", ENTER, "slide-in-from-right-1/4", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border/60 p-2.5">
        <span className="flex min-w-0 items-center gap-1.5 truncate text-[11px] font-semibold text-text-primary">
          {ai && <ThemaIcon name="sparkles" className="size-3.5 text-primary" />}
          {title}
        </span>
        <ThemaIcon name="close" className="size-3 shrink-0 text-text-muted" />
      </div>
      <div className="flex-1 space-y-1.5 p-2.5">
        <div className="h-2 w-3/4 rounded-full bg-border/80" />
        <div className="h-2 w-1/2 rounded-full bg-border/80" />
      </div>
      <div className="flex justify-end gap-1 border-t border-border/60 p-2">
        <span className="h-4 w-10 rounded-md border border-border" />
        <span className="h-4 w-12 rounded-md bg-primary" />
      </div>
    </div>
  );
}

function Dialog({ title, destructive = false, close = true }: { title: string; destructive?: boolean; close?: boolean }) {
  return (
    <div className={cn("absolute left-1/2 top-1/2 w-[52%] -translate-x-1/2 -translate-y-1/2", ENTER)}>
      <div className="animate-in zoom-in-95 rounded-xl border border-border/60 bg-surface p-3 shadow-premium duration-500 motion-reduce:animate-none">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold text-text-primary">{title}</span>
          {close && <ThemaIcon name="close" className="size-3 shrink-0 text-text-muted" />}
        </div>
        <div className="mt-2 h-2 w-4/5 rounded-full bg-border/80" />
        <div className="mt-3 flex justify-end gap-1">
          <span className="h-4 w-10 rounded-md border border-border" />
          <span className={cn("h-4 w-12 rounded-md", destructive ? "bg-destructive/60" : "bg-primary")} />
        </div>
      </div>
    </div>
  );
}

function Schematic({ kind }: { kind: Kind }) {
  return (
    <div className="relative aspect-[16/10] w-full max-w-lg overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card">
      <PageSkeleton narrow={kind === "panel"} />
      {kind === "drawer" && (
        <>
          <Veil />
          <Sheet title="Andrés Gómez" />
        </>
      )}
      {kind === "panel" && <Sheet title="Cobrar · $45.000" className="inset-y-0 right-0 w-[38%] rounded-none border-y-0 border-r-0 shadow-none" />}
      {kind === "modal" && (
        <>
          <Veil />
          <Dialog title="Nueva etiqueta" />
        </>
      )}
      {kind === "alerta" && (
        <>
          <Veil />
          <Dialog title="¿Eliminar «Corte clásico»?" destructive close={false} />
        </>
      )}
      {kind === "popover" && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <div className="relative flex items-center gap-1 rounded-full border border-border/60 bg-surface px-2 py-1.5 shadow-premium">
            <span className="px-1 text-[10px] text-text-secondary">3 marcadas</span>
            <span className="h-4 w-12 rounded-full bg-destructive/60" />
            <div className={cn("absolute bottom-full right-0 mb-2 w-40 rounded-xl border border-border/60 bg-surface p-2.5 shadow-premium", ENTER, "slide-in-from-bottom-2")}>
              <p className="text-[10px] font-semibold text-text-primary">¿Quitar 3 citas?</p>
              <div className="mt-2 flex justify-end gap-1">
                <span className="h-3.5 w-8 rounded-md border border-border" />
                <span className="h-3.5 w-10 rounded-md bg-destructive/60" />
              </div>
            </div>
          </div>
        </div>
      )}
      {kind === "toast" && (
        <div className={cn("absolute bottom-3 right-3 flex items-center gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2 shadow-premium", ENTER, "slide-in-from-bottom-4")}>
          <ThemaIcon name="success" className="size-3.5 text-success" />
          <span className="text-[11px] font-medium text-text-primary">Recordatorio enviado por SMS</span>
        </div>
      )}
      {kind === "agente" && <Sheet title="Agente IA" ai className="w-[40%]" />}
    </div>
  );
}

export function OverlayDecision() {
  const [selected, setSelected] = React.useState<Kind>("drawer");
  const current = CHOICES.find((item) => item.id === selected) ?? CHOICES[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div role="radiogroup" aria-label="Situaciones" className="flex flex-col gap-1.5">
        {CHOICES.map((item) => {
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
      <VisualStage className="min-h-[360px] flex-col gap-5">
        <div key={current.id} className="flex w-full flex-col items-center gap-5">
          <Schematic kind={current.id} />
          <div className="dos-rise flex max-w-lg flex-col items-center gap-2 text-center">
            <p className="font-mono text-sm font-semibold text-text-primary">{current.piece}</p>
            <p className="text-sm leading-relaxed text-text-secondary">{current.why}</p>
            <Button variant="link" size="sm" asChild>
              <a href={current.href}>
                Ver la ficha
                <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          </div>
        </div>
      </VisualStage>
    </div>
  );
}

/* ── Medidas ───────────────────────────────────────────────────────────────────────────── */

/** Anchos reales de `ModalShell` y `DrawerShell` (sm:max-w-*). */
const WIDTHS = {
  modal: [
    { size: "sm", px: 384, use: "Una pregunta" },
    { size: "md", px: 448, use: "Dos o tres campos" },
    { size: "lg", px: 512, use: "Una vista previa" },
    { size: "xl", px: 576, use: "Vista previa amplia" },
  ],
  drawer: [
    { size: "sm", px: 384, use: "Filtros" },
    { size: "md", px: 448, use: "Lo normal (por defecto)" },
    { size: "lg", px: 512, use: "Ficha con pestañas" },
    { size: "2xl", px: 672, use: "Formulario largo" },
  ],
} as const;

const WIDTH_OPTIONS = [
  { value: "modal", label: "Modal" },
  { value: "drawer", label: "Drawer" },
];

/** El lienzo representa una ventana de 1440 px. */
const SCREEN_PX = 1440;

export function OverlaySizes() {
  const [kind, setKind] = React.useState<keyof typeof WIDTHS>("modal");
  const [index, setIndex] = React.useState(1);
  const list = WIDTHS[kind];
  const item = list[Math.min(index, list.length - 1)];
  const ratio = item.px / SCREEN_PX;
  return (
    <div className="space-y-4">
      <SegmentedControl options={WIDTH_OPTIONS} value={kind} onChange={(value) => setKind(value as keyof typeof WIDTHS)} ariaLabel="Pieza" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
        <VisualStage className="min-h-[260px]">
          <div className="relative aspect-[16/9] w-full max-w-xl overflow-hidden rounded-2xl border border-border/60 bg-card">
            <PageSkeleton />
            <div className="absolute inset-0 bg-background/50" />
            <div
              className={cn(
                "absolute rounded-xl border border-primary/70 bg-primary/20 shadow-premium transition-transform duration-500 ease-out-expo motion-reduce:transition-none",
                kind === "modal" ? "inset-x-0 top-1/4 h-1/2 origin-center" : "inset-y-0 right-0 w-full origin-right rounded-none"
              )}
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>
          <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">
            {item.px} px de {SCREEN_PX}
          </span>
        </VisualStage>
        <div role="radiogroup" aria-label="Tamaño" className="flex flex-col gap-1.5">
          {list.map((option, i) => (
            <button
              key={option.size}
              type="button"
              role="radio"
              aria-checked={option.size === item.size}
              onClick={() => setIndex(i)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                option.size === item.size ? "border-primary/60 bg-primary/10 text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
              )}
            >
              <span>
                <span className="font-mono font-semibold">{option.size}</span> · {option.use}
              </span>
              <span className="font-mono text-xs text-text-muted">{option.px}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Cómo se cierra ────────────────────────────────────────────────────────────────────── */

const CLOSE_WAYS = ["Esc", "Clic afuera", "La X"] as const;

const CLOSING: readonly { piece: string; ways: readonly boolean[]; note: string }[] = [
  { piece: "Drawer", ways: [true, true, true], note: "Derecha para detalle y formularios, izquierda para navegar, abajo para acciones rápidas en celular." },
  { piece: "Modal", ways: [true, true, true], note: "Título que se entiende solo y una o dos líneas de descripción." },
  { piece: "Ventana de alerta", ways: [true, false, false], note: "Esc equivale a Cancelar; si no, hay que elegir un botón. Para borrar algo con nombre, se pide escribirlo." },
  { piece: "Panel lateral", ways: [true, false, true], note: "No atrapa el foco ni pone velo: la página sigue usable, así que tocarla no lo cierra." },
];

export function ClosingTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/60 bg-surface shadow-card">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b border-border/60 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            <th className="px-4 py-3">Pieza</th>
            {CLOSE_WAYS.map((way) => (
              <th key={way} className="whitespace-nowrap px-3 py-3 text-center">
                {way}
              </th>
            ))}
            <th className="px-4 py-3">Además</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {CLOSING.map((row) => (
            <tr key={row.piece}>
              <td className="px-4 py-3 font-semibold text-text-primary">{row.piece}</td>
              {row.ways.map((ok, i) => (
                <td key={CLOSE_WAYS[i]} className="px-3 py-3 text-center">
                  <ThemaIcon name={ok ? "check" : "close"} className={cn("mx-auto size-4", ok ? "text-success" : "text-text-muted")} label={ok ? "Sí" : "No"} decorative={false} />
                </td>
              ))}
              <td className="px-4 py-3 text-[13px] text-text-secondary">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
