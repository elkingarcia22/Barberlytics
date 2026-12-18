import type * as React from "react";
import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { CopyAction } from "../dos/DosDocLayout";
import { ReadyChecklist } from "./como-usar/ReadyChecklist";
import { RuleChapters } from "./como-usar/RuleChapters";
import { RulesHero } from "./como-usar/RulesHero";
import { RULES_TEXT } from "./como-usar/rules";
import { ZoneLanes } from "./como-usar/ZoneLanes";

/**
 * «Cómo usar el sistema», la primera página que abre alguien nuevo (persona o IA). No sigue el molde
 * de las fichas (pestañas e índice): es un recorrido de arriba abajo, como un manual. Una pantalla
 * con las seis reglas clavadas, un capítulo por regla, las tres zonas del repositorio y una lista
 * para revisar antes de entregar.
 */

function Part({ id, n, title, lead, children }: { id: string; n: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-8">
      <div className="flex flex-col gap-2 border-t border-border/60 pt-6 sm:flex-row sm:items-baseline sm:gap-6">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{n}</span>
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

const NEXT: readonly { icon: IconName; title: string; text: string; href: string }[] = [
  { icon: "rocket", title: "Flujo de trabajo", text: "De la copia a main, paso a paso.", href: "#/guides/flujo-de-trabajo" },
  { icon: "sparkles", title: "Trabajar con la IA", text: "Cómo pedirle una pantalla.", href: "#/guides/trabajar-con-ia" },
  { icon: "layers", title: "Los componentes", text: "Las piezas con las que se arma todo.", href: "#/" },
];

export function ComoUsarPage() {
  return (
    <article className="space-y-24 pb-16">
      <RulesHero
        actions={
          <>
            <CopyAction text={RULES_TEXT} label="Copiar las reglas" />
            <Button asChild variant="ghost">
              <a href="#/guides/flujo-de-trabajo">
                Flujo de trabajo <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          </>
        }
      />

      <Part id="reglas" n="01 — Las reglas" title="Una por una" lead="Cada regla, cumplida en una pantalla de la barbería.">
        <RuleChapters />
      </Part>

      <Part id="donde" n="02 — Dónde se trabaja" title="Tres carriles" lead="De lo que se toca sin pedir permiso a lo que aprueba ingeniería.">
        <ZoneLanes />
      </Part>

      <Part id="antes" n="03 — Antes de entregar" title="Seis preguntas" lead="Las reglas vueltas pregunta: si las seis dicen que sí, a main.">
        <ReadyChecklist />
      </Part>

      <nav aria-label="Sigue con" className="grid gap-3 md:grid-cols-3">
        {NEXT.map((item) => (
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
    </article>
  );
}
