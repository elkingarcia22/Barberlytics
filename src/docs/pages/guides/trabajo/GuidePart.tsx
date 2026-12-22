import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { MOBILE_SECTION_ID, mobileNotesFor } from "../../../mobileNotes";
import { MobileNotesSection } from "../../../mobileNotes/MobileNotesSection";
import { useHashRoute } from "../../../router";
import { useShowcaseMode } from "../../../showcase";
import { DOC_SECTION_EVENT } from "../../dos/docSection";

/**
 * Las piezas de las guías de Empezar, que no siguen el molde de las fichas: una parte numerada
 * con su título grande y, al final, las tarjetas para seguir.
 */

/** Lleva a la parte cuando la pide la dirección (`#/guides/como-usar/romper`) o el buscador. */
function useLinkedPart(id: string): React.RefObject<HTMLElement | null> {
  const ref = React.useRef<HTMLElement>(null);
  const { route } = useHashRoute();
  const isLinked = "section" in route && route.section === id;
  React.useEffect(() => {
    const go = () => ref.current?.scrollIntoView({ block: "start" });
    const onSection = (event: Event) => {
      if ((event as CustomEvent<string>).detail === id) go();
    };
    window.addEventListener(DOC_SECTION_EVENT, onSection);
    const frame = isLinked ? requestAnimationFrame(go) : 0;
    return () => {
      window.removeEventListener(DOC_SECTION_EVENT, onSection);
      cancelAnimationFrame(frame);
    };
  }, [id, isLinked]);
  return ref;
}

export function GuidePart({ id, n, title, lead, children }: { id: string; n: string; title: string; lead: string; children: React.ReactNode }) {
  const ref = useLinkedPart(id);
  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-8">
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

/** Qué cambia de esta guía en el teléfono (`mobileNotes/`): la última parte, antes de «Sigue con». */
export function GuideMobilePart({ n }: { n: string }) {
  const { route } = useHashRoute();
  const showcase = useShowcaseMode();
  const notes = showcase ? undefined : mobileNotesFor(route);
  if (!notes) return null;
  return (
    <GuidePart id={MOBILE_SECTION_ID} n={`${n} — En móvil`} title="En el teléfono" lead={notes.lead}>
      <MobileNotesSection notes={notes} />
    </GuidePart>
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
