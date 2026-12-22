import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

/** Cómo entra cada pantalla: de dónde viene dice cómo se vuelve. */
interface Entry {
  id: string;
  icon: IconName;
  name: string;
  from: { x?: string; y?: string; opacity?: number };
  /** Cuánto tapa de lo que había. */
  cover: string;
  title: string;
  when: string;
  back: string;
}

const ENTRIES: readonly Entry[] = [
  { id: "siguiente", icon: "arrowRight", name: "Entra de lado", from: { x: "100%" }, cover: "inset-0", title: "Ficha de Andrés", when: "Bajas un nivel: de la lista a la ficha.", back: "Se vuelve con «Atrás» o deslizando desde el borde." },
  { id: "hoja", icon: "chevronUp", name: "Sube una hoja", from: { y: "100%" }, cover: "inset-x-0 bottom-0 top-1/3 rounded-t-3xl", title: "Cobrar cita", when: "Una tarea corta sin perder de vista dónde estabas.", back: "Se vuelve bajándola o con «Cerrar»." },
  { id: "completa", icon: "expand", name: "Ocupa todo", from: { y: "100%" }, cover: "inset-0", title: "Hablar con Clipper", when: "Algo que pide toda la atención: la voz, la cámara.", back: "Se vuelve solo con «Cerrar»: aquí no hay gesto." },
  { id: "fundido", icon: "image", name: "Aparece encima", from: { opacity: 0 }, cover: "inset-0", title: "Foto del corte", when: "Una foto que sale de la que tocaste.", back: "Se vuelve bajándola con el dedo." },
  { id: "pestana", icon: "dashboard", name: "Cambia de pestaña", from: {}, cover: "inset-0", title: "Clientes", when: "Vas a otra parte de la app, al mismo nivel.", back: "No hay vuelta: tocas la otra pestaña." },
];

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScreenTransitions() {
  const reduced = useReducedMotion();
  const [id, setId] = React.useState(ENTRIES[0].id);
  const [isOpen, setIsOpen] = React.useState(false);
  const entry = ENTRIES.find((item) => item.id === id) ?? ENTRIES[0];
  const isInstant = reduced || entry.id === "pestana";
  const transition = { duration: isInstant ? 0 : 0.42, ease: EXPO };
  const show = (next: string) => {
    setIsOpen(false);
    setId(next);
    window.setTimeout(() => setIsOpen(true), 60);
  };
  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative min-h-80 overflow-hidden bg-surface-subtle p-5">
        <p className="font-heading text-xl font-bold text-text-primary">Agenda</p>
        <ul aria-hidden className="mt-3 space-y-2">
          {["Andrés Gómez", "Carlos Rojas", "Julián Mora"].map((row) => (
            <li key={row} className="flex items-center justify-between rounded-xl border border-border/60 bg-card px-4 py-3 text-sm text-text-primary">
              {row}
              <ThemaIcon name="chevronRight" className="size-4 text-text-muted" />
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key={entry.id}
              initial={isInstant ? { opacity: 1 } : entry.from}
              animate={{ x: "0%", y: "0%", opacity: 1 }}
              exit={isInstant ? { opacity: 1, transition: { duration: 0 } } : { ...entry.from, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
              transition={transition}
              style={{ backgroundColor: "hsl(var(--popover))" }}
              className={cn("absolute flex flex-col items-start gap-4 border border-border/60 p-5 shadow-drawer", entry.cover)}
            >
              <p className="font-heading text-xl font-bold text-text-primary">{entry.title}</p>
              <span className="h-3 w-2/3 rounded-full bg-muted" />
              <span className="h-3 w-1/2 rounded-full bg-muted" />
              <Button size="sm" variant="outline" className="mt-auto" onClick={() => setIsOpen(false)}>
                Volver
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-col gap-1.5 border-t border-border/50 p-4 lg:border-l lg:border-t-0">
        {ENTRIES.map((item) => {
          const selected = item.id === id && isOpen;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => show(item.id)}
              className={cn("rounded-2xl p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "bg-primary/10" : "hover:bg-muted/60")}
            >
              <span className={cn("flex items-center gap-2 text-sm font-semibold", selected ? "text-primary" : "text-text-primary")}>
                <ThemaIcon name={item.icon} className="size-4" />
                {item.name}
              </span>
              <span className="mt-0.5 block pl-6 text-sm leading-relaxed text-text-secondary">
                {item.when} {selected && item.back}
              </span>
            </button>
          );
        })}
      </div>
    </GlowCard>
  );
}
