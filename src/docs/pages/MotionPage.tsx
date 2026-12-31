import * as React from "react";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { MotionTokens } from "./motion/MotionTokens";
import { DurationStrips, EaseStrips } from "./motion/TimeStrips";
import { ZLayers } from "./motion/ZLayers";
import { CascadeScene, FramerScene, HoverScene, TableScene } from "./motion/MotionScenes";
import { MotionCatalog } from "./motion/MotionCatalog";
import { ReducedCompare } from "./motion/ReducedCompare";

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

const DOES = [
  "Usa las duraciones con nombre: `duration-fast` para un toggle, `duration-normal` para un diálogo.",
  "Entra con `ease-out-expo`; cambia de estado con `ease-standard`.",
  "Escalona las entradas con `.cascade-enter` o `cascadeContainer`.",
  "Elige una capa (`z-drawer`, `z-popover`…) para todo lo que flota.",
];
const DONTS = [
  "No escribas `duration-[340ms]` ni curvas a mano.",
  "No animes `width`, `height`, `top` ni `margin`: da tirones.",
  "No escribas `z-[999]`: el check lo marca y rompe el orden de las capas.",
  "No olvides el movimiento reducido: `motion-reduce:` o `useReducedMotion()`.",
];

const TOKENS_CODE = `:root {
  --duration-instant: 100ms;   /* hover y foco */
  --duration-fast: 150ms;      /* toggles, chips, tooltips */
  --duration-moderate: 200ms;  /* globos, menús, tarjetas que se eligen */
  --duration-normal: 300ms;    /* diálogos, velos, cascadas */
  --duration-slow: 500ms;      /* drawers */

  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);

  --z-raised: 10;  --z-sticky: 20;  --z-rail: 30;  --z-sidebar: 40;  --z-header: 50;
  --z-drawer: 60;  --z-overlay: 70; --z-dialog: 80; --z-popover: 90; --z-toast: 100;
}`;

const CLASSES_CODE = `<button className="transition-colors duration-instant hover:bg-muted">…</button>
<div className="transition-transform duration-normal ease-out-expo data-[open]:translate-y-0">…</div>
<aside className="fixed inset-y-0 right-0 z-drawer">…</aside>

{/* La cascada: los hijos directos entran escalonados 90 ms */}
<ul key={tab} className="cascade-enter">…</ul>`;

const FRAMER_CODE = `import { motion } from "framer-motion";
import { cascadeContainer, cascadeItem } from "@/lib/cascadeAnimation";

<motion.ul initial="hidden" animate="show" variants={cascadeContainer} custom={0}>
  {items.map((item) => (
    <motion.li key={item.id} variants={cascadeItem}>{item.label}</motion.li>
  ))}
</motion.ul>`;

const REDUCED_CODE = `import { useReducedMotion } from "@/hooks/useReducedMotion";

const reduced = useReducedMotion();
<motion.div animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }} />

// En clases: motion-reduce:transition-none · motion-reduce:animate-none`;

const REDUCED_CSS = `@media (prefers-reduced-motion: reduce) {
  [data-slot="sheet-content"], [data-slot="dialog-content"], /* … */ {
    animation-duration: 1ms !important;
  }
  .cascade-enter > *, tbody > tr { animation: none; }
  .magic-card-lift:hover { transform: none; }
}`;

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "tiempo",
    label: "Tiempo",
    sections: [
      { id: "duraciones", title: "Duraciones", lead: "Cuatro tiempos con nombre. Abre uno y míralo correr.", content: <DurationStrips /> },
      { id: "curvas", title: "Curvas", lead: "Una para entrar, una para cambiar y una para irse. Mismo recorrido y mismo tiempo: cambia cómo llegan.", content: <EaseStrips /> },
      { id: "capas", title: "Capas", lead: "Una pantalla desarmada: la página abajo y, encima, cada pieza que flota en su capa. Pasa por una para levantarla.", content: <ZLayers /> },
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
        lead: "Lo que el sistema deja listo, por archivo, cada una con su muestra. Toca una para copiar su nombre.",
        content: <MotionCatalog />,
      },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      {
        id: "reducido",
        title: "Movimiento reducido",
        lead: "El mismo momento dos veces: se abre el día y entra el panel de la cita. Con menos movimiento queda el cambio, no el recorrido.",
        content: <ReducedCompare />,
      },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "tokens-css", title: "Los tokens", lead: "Tiempo, curvas y capas, en un solo sitio.", content: <CodeCard code={TOKENS_CODE} language="css" file="src/styles/tokens.css" /> },
      { id: "clases", title: "En clases", lead: "Duración, curva y capa con nombre; la cascada con una clase.", content: <CodeCard code={CLASSES_CODE} /> },
      { id: "framer-codigo", title: "Con Framer Motion", lead: "Para listas que el CSS no alcanza.", content: <CodeCard code={FRAMER_CODE} file="src/lib/cascadeAnimation.ts" /> },
      { id: "reducido-codigo", title: "Movimiento reducido", lead: "El hook para JavaScript y la variante para clases.", content: <CodeCard code={REDUCED_CODE} file="src/hooks/useReducedMotion.ts" /> },
      { id: "reducido-css", title: "Lo que hace el CSS", lead: "Los overlays en 1 ms; cascadas y hover, anulados.", content: <CodeCard code={REDUCED_CSS} language="css" file="src/styles/globals.css" /> },
      { id: "tokens", title: "Tokens", lead: "Los valores de ahora, leídos del tema.", content: <MotionTokens /> },
    ],
  },
];

const AI_BRIEF =
  "Motion en Vaho: duraciones duration-instant (100ms, hover), duration-fast (150ms, toggles), duration-moderate (200ms, globos y menús), duration-normal (300ms, diálogos y cascadas), duration-slow (500ms, drawers). Curvas ease-out-expo para entrar, ease-standard para salir, ease-in-standard para desaparecer. Capas z-raised…z-toast, nunca z-[…]. Animar solo transform, opacity y clip-path. Entradas con .cascade-enter o cascadeContainer/cascadeItem de @/lib/cascadeAnimation. Respetar prefers-reduced-motion (motion-reduce: y useReducedMotion).";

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
