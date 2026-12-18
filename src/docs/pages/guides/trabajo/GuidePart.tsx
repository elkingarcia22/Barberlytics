import type * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";

/**
 * Las piezas de las guías de Empezar, que no siguen el molde de las fichas: una parte numerada
 * con su título grande y, al final, las tarjetas para seguir.
 */

export function GuidePart({ id, n, title, lead, children }: { id: string; n: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-8">
      <div className="flex flex-col gap-2 border-t border-border/60 pt-6 sm:flex-row sm:items-baseline sm:gap-6">
        <span className="shrink-0 font-mono text-xs uppercase tracking-[0.2em] text-primary">{n}</span>
        <div className="space-y-1">
          <h2 id={`${id}-title`} className="font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            {title}
          </h2>
          <p className="text-base text-text-secondary">{lead}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export interface GuideLink {
  icon: IconName;
  title: string;
  text: string;
  href: string;
}

export function GuideNext({ links }: { links: readonly GuideLink[] }) {
  return (
    <nav aria-label="Sigue con" className="grid gap-3 md:grid-cols-3">
      {links.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="group flex items-center gap-4 rounded-3xl border border-border/60 bg-surface p-5 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <ThemaIcon name={item.icon} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-text-primary">{item.title}</span>
            <span className="block text-sm text-text-secondary">{item.text}</span>
          </span>
          <ThemaIcon name="arrowRight" size="sm" tone="muted" className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0" />
        </a>
      ))}
    </nav>
  );
}

/** El encabezado de una guía: sobretítulo, título en dos líneas (la segunda en el primario) y una frase. */
export function GuideTitle({ eyebrow, first, second, lead }: { eyebrow: string; first: string; second: string; lead: string }) {
  return (
    <div className="space-y-5">
      <p className="dos-rise font-mono text-xs uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h1 className="dos-rise font-heading text-[clamp(2.6rem,1.6rem+3vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary" style={{ "--i": 1 } as React.CSSProperties}>
        {first}
        <br />
        <span className="text-primary">{second}</span>
      </h1>
      <p className="dos-rise max-w-md text-base text-text-secondary" style={{ "--i": 2 } as React.CSSProperties}>
        {lead}
      </p>
    </div>
  );
}
