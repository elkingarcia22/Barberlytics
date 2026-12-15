import * as React from "react";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/useReveal";

/**
 * Piezas comunes de las páginas del diseño nuevo: la tarjeta que brilla bajo el cursor, el
 * rótulo pequeño y la aparición al entrar en pantalla.
 */

/** Tarjeta con un halo del primario que sigue al cursor (`.dos-glow` en dos.css). */
export function GlowCard({ className, children, ...props }: React.ComponentProps<"div">) {
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };
  return (
    <div
      onPointerMove={onPointerMove}
      className={cn("dos-glow overflow-hidden rounded-3xl border border-border/60 bg-surface/80 shadow-card backdrop-blur-sm", className)}
      {...props}
    >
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
export function BlockTitle({ index, title, lead, action }: { index?: string; title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {index && <span className="font-mono text-xs text-text-muted">{index}</span>}
        <h2 className="mt-1 font-heading text-[clamp(1.6rem,1rem+1.6vw,2.4rem)] font-bold leading-tight tracking-tight text-text-primary">{title}</h2>
        {lead && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
