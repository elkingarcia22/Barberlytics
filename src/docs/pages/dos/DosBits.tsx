import * as React from "react";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/useReveal";

/**
 * Piezas comunes de las páginas del diseño nuevo: el contenedor de vidrio, el
 * rótulo pequeño y la aparición al entrar en pantalla.
 */

/**
 * El contenedor de las páginas del diseño nuevo: superficie de vidrio, borde suave y sombra. Sin
 * efectos bajo el cursor: el movimiento lo pone lo que va dentro, no la caja.
 */
export function GlowCard({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-3xl border border-border/60 bg-card/80 shadow-card backdrop-blur-sm", className)} {...props}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-semibold uppercase tracking-[0.18em] text-primary", className)}>{children}</p>;
}

/** Envuelve un bloque para que aparezca al hacer scroll (la utilidad `reveal` del sistema). */
export function Appear({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Título de bloque grande, con su número de orden como en una revista. */
export function BlockTitle({ id, index, title, lead, action }: { id?: string; index?: string; title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {index && <span className="font-mono text-xs text-text-muted">{index}</span>}
        <h2 id={id} className="mt-1 font-heading text-[clamp(1.6rem,1rem+1.6vw,2.4rem)] font-bold leading-tight tracking-tight text-text-primary">{title}</h2>
        {lead && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
