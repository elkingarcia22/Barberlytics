import * as React from "react";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { DurationRace, EaseRace, LayerStack } from "./motion/MotionTiming";
import { CascadeScene, CatalogBrowser, FramerScene, HoverScene, ReducedScene, TableScene } from "./motion/MotionScenes";

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-xl border border-border/60 bg-card px-3 py-2 font-mono text-sm text-text-primary">{children}</code>;
}

/** Una fila fantasma: dónde estaba antes de terminar de entrar. */
function GhostRow({ className, label }: { className?: string; label: string }) {
  return (
    <div className={cn("flex w-64 items-center justify-between rounded-xl border border-border/60 bg-card px-4 py-2.5 text-sm text-text-primary", className)}>
      <span>{label}</span>
      <span className="font-mono text-xs text-text-muted">9:00</span>
    </div>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "Las filas suben, no crecen",
    bad: {
      node: (
        <div className="relative flex flex-col items-center">
          <div aria-hidden className="absolute inset-y-0 w-64 rounded-xl border-2 border-dashed border-border" />
          <GhostRow label="Andrés Gómez" className="relative scale-x-[0.82] opacity-80" />
        </div>
      ),
      note: "Una fila ocupa todo el ancho: un scale() se lee como un salto de lado a lado.",
    },
    good: {
      node: (
        <div className="relative flex flex-col items-center">
          <div aria-hidden className="absolute inset-y-0 w-64 rounded-xl border-2 border-dashed border-border" />
          <GhostRow label="Andrés Gómez" className="relative translate-y-2.5 opacity-80" />
        </div>
      ),
      note: "Solo opacidad y 10px de ascenso: entra sin mover nada a los lados.",
    },
  },
  {
    title: "Tokens, nunca valores a mano",
    bad: { node: <Code>duration-[340ms] ease-[cubic-bezier(.2,.8,.2,1)]</Code>, note: "Cada pantalla inventa su ritmo y nada se siente de la misma familia." },
    good: { node: <Code>duration-normal ease-out-expo</Code>, note: "Una duración y una curva con nombre: se cambian en un solo sitio." },
  },
  {
    title: "Mueve con transform, no con el tamaño",
    bad: { node: <Code>transition: width 300ms</Code>, note: "Animar width, height, top o margin recalcula la página en cada cuadro y da tirones." },
    good: { node: <Code>transition: transform var(--duration-normal)</Code>, note: "transform, opacity y clip-path van por la tarjeta gráfica: fluidos incluso en un celular." },
  },
  {
    title: "Una cascada, no un parpadeo",
    bad: {
      node: (
        <div className="flex flex-col gap-1.5">
          {["Andrés Gómez", "Carlos Rojas", "Julián Mora"].map((name) => (
            <GhostRow key={name} label={name} className="opacity-40" />
          ))}
        </div>
      ),
      note: "Todo aparece a la vez: se lee como un destello y el ojo no sabe por dónde empezar.",
    },
    good: {
      node: (
        <div className="flex flex-col gap-1.5">
          {["Andrés Gómez", "Carlos Rojas", "Julián Mora"].map((name, i) => (
            <GhostRow key={name} label={name} className={cn(i === 1 && "translate-y-1 opacity-70", i === 2 && "translate-y-2 opacity-40")} />
          ))}
        </div>
      ),
      note: "Cada pieza entra un poco después de la anterior: el orden de lectura queda claro.",
    },
  },
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "tiempo",
    label: "Tiempo",
    sections: [
      { id: "duraciones", title: "Duraciones", lead: "Cuatro tiempos con nombre. Dispáralos juntos: cada uno llega cuando le toca.", content: <DurationRace /> },
      { id: "curvas", title: "Curvas", lead: "Una para entrar, una para salir y una para irse. Mismo recorrido, mismo tiempo: cambia cómo llegan.", content: <EaseRace /> },
      { id: "capas", title: "Capas", lead: "El orden de todo lo que flota. Un componente elige una capa; nunca escribe un z-index. Toca una para levantarla.", content: <LayerStack /> },
    ],
  },
  {
    id: "en-accion",
    label: "En acción",
    sections: [
      { id: "cascada", title: "Cascada de entrada", lead: "El día de la barbería al abrir la pantalla: .cascade-enter escalona los hijos directos. Cada pantalla, pestaña o paso nuevo la usa.", content: <CascadeScene /> },
      { id: "filas", title: "Filas de tabla", lead: "La agenda de la mañana. Las filas de cualquier tabla entran solas: opacidad y 10px de ascenso, sin escala.", content: <TableScene /> },
      { id: "framer", title: "Con Framer Motion", lead: "Para listas que el CSS no alcanza, como el detalle de un cobro: el contenedor escalona y cada fila hereda la variante.", content: <FramerScene /> },
      { id: "hover", title: "Hover de tarjeta", lead: "Dos capas que entran juntas: un lavado en el primario y 1px de elevación. Pasa por encima.", content: <HoverScene /> },
    ],
  },
  {
    id: "catalogo",
    label: "Catálogo",
    sections: [
      {
        id: "animaciones",
        title: "Animaciones a mano",
        lead: "Lo que el sistema deja listo para cualquier componente, por archivo. Todo se mueve con transform, opacity o clip-path. Toca una para copiar su nombre.",
        content: <CatalogBrowser />,
      },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      {
        id: "reducido",
        title: "Movimiento reducido",
        lead: "Con prefers-reduced-motion los overlays siguen apareciendo (Radix espera a que termine la animación para desmontar) pero en 1ms; las cascadas y los hover se anulan del todo.",
        content: <ReducedScene />,
      },
    ],
  },
];

const AI_BRIEF =
  "Motion en Thema: duraciones duration-instant (100ms, hover), duration-fast (150ms, toggles), duration-normal (300ms, diálogos y cascadas), duration-slow (500ms, drawers). Curvas ease-out-expo para entrar, ease-standard para salir, ease-in-standard para desaparecer. Capas z-raised…z-toast, nunca z-[…]. Animar solo transform, opacity y clip-path. Entradas con .cascade-enter o cascadeContainer/cascadeItem de @/lib/cascadeAnimation. Respetar prefers-reduced-motion (motion-reduce: y useReducedMotion).";

export function MotionPage() {
  const reduced = useReducedMotion();
  return (
    <DosDocLayout
      title="Motion"
      lead="Una curva para casi todo: llega rápido y frena al final. Las entradas se escalonan y todo respeta el movimiento reducido."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="clock" size="xs" />}>4 duraciones</DosChip>
          <DosChip>3 curvas</DosChip>
          <DosChip>10 capas</DosChip>
          {reduced && <DosChip>Movimiento reducido activo</DosChip>}
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
