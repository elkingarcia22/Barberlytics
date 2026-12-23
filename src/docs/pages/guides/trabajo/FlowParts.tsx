import * as React from "react";
import { motion } from "framer-motion";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { CopyAction } from "../../dos/DosDocLayout";
import { Terminal, type TerminalLine } from "./WorkBits";

/** Las partes de «Flujo de trabajo» bajo la portada: los tres comandos y el camino a main. */

const COMMANDS: readonly { command: string; icon: IconName; what: string; lines: TerminalLine[] }[] = [
  {
    command: "npm run check",
    icon: "palette",
    what: "Las reglas del sistema",
    lines: [
      { text: "Revisando src/features/reminders…" },
      { text: "▲ L42 [color-a-mano] Usa una clase del tema.", tone: "warn" },
      { text: "Arreglado y otra vez:" },
      { text: "✓ Sin problemas.", tone: "ok" },
    ],
  },
  {
    command: "npm run verify",
    icon: "code",
    what: "Lint, tipos, pruebas y build",
    lines: [
      { text: "lint        ✓", tone: "ok" },
      { text: "type-check  ✓", tone: "ok" },
      { text: "test        ✓", tone: "ok" },
      { text: "build       ✓", tone: "ok" },
    ],
  },
  {
    command: "npm run e2e",
    icon: "pointer",
    what: "Los recorridos críticos",
    lines: [
      { text: "login › entra con la sesión de desarrollo  ✓", tone: "ok" },
      { text: "calendario › crea una cita para Andrés Gómez  ✓", tone: "ok" },
      { text: "caja › cobra un corte clásico de $30.000  ✓", tone: "ok" },
    ],
  },
];

/** Tres luces: se enciende la que se corre y abajo sale su terminal. */
export function CommandLights() {
  const [index, setIndex] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const current = COMMANDS[index];
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Comandos" className="grid grid-cols-3 gap-3">
        {COMMANDS.map((item, i) => {
          const on = i === index;
          return (
            <button
              key={item.command}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setIndex(i);
                setRun((value) => value + 1);
              }}
              className={cn(
                "group flex flex-col items-center gap-3 rounded-3xl border p-4 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6",
                on ? "border-primary/60 bg-primary/10" : "border-border/60 bg-surface hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
              )}
            >
              <span className={cn("relative flex size-14 items-center justify-center rounded-full transition-colors sm:size-20", on ? "bg-primary text-primary-foreground shadow-glow-brand" : "bg-muted text-text-muted")}>
                {on && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-primary/30 motion-reduce:animate-none" style={{ animationIterationCount: 2 }} />}
                <ThemaIcon name={item.icon} size="lg" className="text-current" />
              </span>
              <code className="font-mono text-xs font-semibold text-text-primary sm:text-sm">{item.command}</code>
              <span className="hidden text-xs text-text-secondary sm:block">{item.what}</span>
            </button>
          );
        })}
      </div>
      <Terminal key={`${current.command}-${run}`} command={current.command} lines={current.lines} />
      <CopyAction text={current.command} label="Copiar el comando" variant="ghost" />
    </div>
  );
}

const STATIONS: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: "edit", title: "Tu copia", text: "Cada sesión trabaja en su copia, que nace de main." },
  { icon: "check", title: "Todo en verde", text: "check y verify. Si tocaste el registro, catalog; si cambiaste rutas, codemap." },
  { icon: "eyeOn", title: "Mírala", text: "En claro, en oscuro y a 375 px." },
  { icon: "code", title: "Commit", text: "En tu rama, con conventional commits: feat:, fix:, docs:…" },
  { icon: "rocket", title: "main y push", text: "Fusiona en main (fast-forward) y git push origin main." },
  { icon: "globe", title: "El 5195", text: "Trae main cada 30 s: lo que subes, se ve. Se revisa ahí, con enlace." },
];

const TRIP_S = 6;

/** El camino a main: una vía con sus estaciones y una ficha que la recorre en bucle. */
export function MainTrack() {
  const reduced = useReducedMotion();
  const [picked, setPicked] = React.useState(STATIONS.length - 1);
  const station = STATIONS[picked];
  return (
    <div className="space-y-6 rounded-[2rem] border border-border/60 bg-surface p-5 sm:p-8">
      <div className="relative">
        <span aria-hidden className="absolute inset-x-[8%] top-6 h-1 rounded-full bg-border/70" />
        {!reduced && (
          <motion.span
            aria-hidden
            className="absolute top-6 size-3 -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary shadow-glow-brand"
            animate={{ left: ["8%", "92%"] }}
            transition={{ duration: TRIP_S, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.8 }}
          />
        )}
        <ol className="relative grid grid-cols-6 gap-1">
          {STATIONS.map((item, i) => (
            <li key={item.title} className="flex justify-center">
              <button
                type="button"
                onClick={() => setPicked(i)}
                aria-pressed={i === picked}
                className="group flex flex-col items-center gap-2 focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-2xl border transition-all group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    i === picked ? "border-primary bg-primary text-primary-foreground shadow-glow-brand" : "border-border/60 bg-muted text-primary group-hover:-translate-y-0.5"
                  )}
                >
                  <ThemaIcon name={item.icon} size="sm" className="text-current" />
                </span>
                <span className={cn("hidden text-center text-xs font-medium sm:block", i === picked ? "text-text-primary" : "text-text-muted")}>{item.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p key={picked} className="dos-rise flex items-start gap-3 text-sm text-text-secondary">
        <span className="font-mono text-xs text-primary">0{picked + 1}</span>
        <span>
          <span className="font-semibold text-text-primary">{station.title}.</span> {station.text}
        </span>
      </p>
    </div>
  );
}
