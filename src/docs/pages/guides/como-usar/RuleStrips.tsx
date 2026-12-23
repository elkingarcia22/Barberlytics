import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RULES, ruleAnchor } from "./rules";

/**
 * Las seis reglas como franjas, igual que los colores: cerradas muestran su número y su icono;
 * la abierta crece y enseña la regla cumplida en vivo. Tocar o pasar el teclado abre otra.
 */
export function RuleStrips() {
  const [open, setOpen] = React.useState(0);
  return (
    <div role="radiogroup" aria-label="Las seis reglas" className="flex flex-col gap-2 lg:h-[520px] lg:flex-row">
      {RULES.map((rule, i) => {
        const isOpen = i === open;
        const Scene = rule.scene;
        return (
          <div
            key={rule.id}
            id={ruleAnchor(rule.id)}
            role="radio"
            aria-checked={isOpen}
            aria-label={`Regla ${i + 1}: ${rule.title}`}
            tabIndex={isOpen ? 0 : -1}
            onClick={() => setOpen(i)}
            onKeyDown={(event) => {
              const next = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
              if (!next) return;
              event.preventDefault();
              const target = (i + next + RULES.length) % RULES.length;
              setOpen(target);
              (event.currentTarget.parentElement?.children[target] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "dos-spill relative flex min-h-0 min-w-0 scroll-mt-24 max-lg:shrink-0 lg:basis-0 overflow-hidden rounded-3xl border transition-[flex-grow,background-color,border-color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isOpen ? "cursor-default border-primary/60 bg-surface lg:grow-[7]" : "cursor-pointer max-lg:h-16 lg:grow lg:hover:grow-[1.25] border-border/60 bg-surface/60 hover:bg-surface"
            )}
            style={{ "--i": i } as React.CSSProperties}
          >
            {isOpen ? (
              <div className="dos-rise grid w-full min-w-0 gap-4 p-5 sm:p-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-8">
                <div className="relative min-w-0 space-y-3">
                  <span aria-hidden className="block font-heading text-7xl font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_hsl(var(--primary))] lg:text-8xl">
                    0{i + 1}
                  </span>
                  <h3 className="flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight text-text-primary">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <ThemaIcon name={rule.icon} size="sm" className="text-current" />
                    </span>
                    {rule.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{rule.text}</p>
                  <a href={rule.href} onClick={(event) => event.stopPropagation()} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                    {rule.link} <ThemaIcon name="arrowRight" size="xs" />
                  </a>
                </div>
                <div className="flex min-w-0 items-center justify-center rounded-2xl border border-border/60 bg-muted/60 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-5 [background-size:18px_18px]">
                  <Scene />
                </div>
              </div>
            ) : (
              <div className="flex w-full items-center gap-3 px-4 lg:flex-col lg:justify-between lg:px-0 lg:py-6">
                <span className="font-heading text-3xl font-bold leading-none text-transparent [-webkit-text-stroke:1px_hsl(var(--primary))]">0{i + 1}</span>
                <span className="min-w-0 truncate text-sm font-medium text-text-secondary lg:hidden">{rule.title}</span>
                <span className="ml-auto flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary lg:ml-0">
                  <ThemaIcon name={rule.icon} size="sm" />
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
