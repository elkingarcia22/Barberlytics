import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ProgressRing } from "@/components/data-display";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RULES } from "./rules";

/**
 * «Rompe una regla»: la misma cita con un interruptor por regla. Al romper una, la parte de la
 * pantalla que la cumplía se rompe a la vista (borde rojo y un temblor) y la validación de abajo
 * dice qué encontró. Se aprende viendo lo que pasa, no leyendo.
 */

/** Lo que diría `npm run check` (o la revisión) por cada regla rota. */
const FINDINGS: Record<string, string> = {
  sistema: "▲ L14 [pieza-a-mano] Un <span> hace de Badge: usa el de @/components.",
  iconos: "▲ L9  [svg-pegado] Un <svg> suelto: pide el icono con ThemaIcon.",
  color: "▲ L21 [color-a-mano] text-blue-500 no es del tema: usa text-primary.",
  piezas: "▲ L27 [className-pinta] className cambia color y esquinas del Button.",
  validacion: "✖ Se entregó sin correr npm run check ni npm run verify.",
  ia: "▲ L33 [fuera-del-catalogo] La IA dibujó un div en vez de una pieza.",
};

const SHOWCASE = "outline-dashed outline-2 outline-offset-2 outline-destructive";

function Part({ broken, children, className }: { broken: boolean; children: React.ReactNode; className?: string }) {
  return <span className={cn("rounded-xl p-1 transition-shadow duration-300", broken && SHOWCASE, className)}>{children}</span>;
}

function Card({ broken }: { broken: ReadonlySet<string> }) {
  const is = (id: string) => broken.has(id);
  return (
    <div className="w-full max-w-md rounded-[1.75rem] border border-border/60 bg-surface p-5 shadow-premium sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-3">
          <Part broken={is("iconos")}>
            {is("iconos") ? (
              <span className="dos-buzz flex size-10 items-center justify-center rounded-md border border-dashed border-border-strong font-mono text-[10px] text-text-muted">svg</span>
            ) : (
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <ThemaIcon name="scissors" />
              </span>
            )}
          </Part>
          <span>
            <span className="block text-sm font-semibold text-text-primary">Andrés Gómez</span>
            <span className="block text-xs text-text-muted">Corte clásico · 10:30</span>
          </span>
        </span>
        <Part broken={is("sistema")}>
          {is("sistema") ? (
            <span className="dos-buzz inline-block border-2 border-foreground px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-text-primary">ok!!</span>
          ) : (
            <Badge variant="positive">Confirmada</Badge>
          )}
        </Part>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <Part broken={is("color")}>
          <span className="block text-xs text-text-muted">Total</span>
          <span className={cn("block font-heading text-3xl font-bold", is("color") ? "dos-buzz text-info" : "text-primary")}>$30.000</span>
        </Part>
        <Part broken={is("ia")}>
          {is("ia") ? (
            <code className="dos-buzz block rounded-md border border-dashed border-border-strong px-2 py-1 font-mono text-[10px] text-text-muted">{"<div class=…>"}</code>
          ) : (
            <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
              <ThemaIcon name="sparkles" size="xs" /> Ofrécele barba
            </span>
          )}
        </Part>
      </div>

      <Part broken={is("piezas")} className="mt-5 block">
        {is("piezas") ? (
          <span className="dos-buzz flex h-10 w-full items-center justify-center border-2 border-foreground font-mono text-xs font-bold uppercase tracking-widest text-text-primary">cobrar</span>
        ) : (
          <Button className="w-full">Cobrar $30.000</Button>
        )}
      </Part>

      <Part broken={is("validacion")} className="mt-3 block">
        <span className={cn("flex items-center gap-2 rounded-lg bg-surface-subtle px-3 py-2 font-mono text-[11px]", is("validacion") ? "dos-buzz text-text-muted" : "text-text-secondary")}>
          <ThemaIcon name={is("validacion") ? "warning" : "check"} size="xs" tone={is("validacion") ? "negative" : "positive"} />
          {is("validacion") ? "sin revisar · «en mi copia funciona»" : "npm run check · verify en verde"}
        </span>
      </Part>
    </div>
  );
}

function CheckOutput({ broken }: { broken: ReadonlySet<string> }) {
  const lines = RULES.filter((rule) => broken.has(rule.id)).map((rule) => FINDINGS[rule.id]);
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface-subtle font-mono text-xs">
      <div className="flex items-center gap-1.5 border-b border-border/60 px-3 py-2 text-text-muted">
        <span className="size-2 rounded-full bg-border-strong" />
        <span className="size-2 rounded-full bg-border-strong" />
        <span className="size-2 rounded-full bg-border-strong" />
        <span className="ml-2">npm run check</span>
      </div>
      <ul className="min-h-[7.5rem] space-y-1.5 p-3">
        {lines.length === 0 ? (
          <li className="dos-rise text-success-text">✔ Sin problemas. Lista para main.</li>
        ) : (
          lines.map((line) => (
            <li key={line} className="dos-rise break-words text-destructive-text">
              {line}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export function BreakLab() {
  const [broken, setBroken] = React.useState<ReadonlySet<string>>(new Set());
  const ok = RULES.length - broken.size;

  const toggle = (id: string) =>
    setBroken((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="relative flex min-h-[380px] items-center justify-center gap-3 overflow-hidden max-sm:flex-col-reverse rounded-[2rem] border border-border/60 bg-muted/60 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-6 [background-size:18px_18px]">
        <Card broken={broken} />
        <span className="max-sm:self-end sm:absolute sm:right-4 sm:top-4">
          <ProgressRing value={ok} max={RULES.length} size="md" color={broken.size === 0 ? "success" : broken.size > 2 ? "destructive" : "warning"} aria-label={`${ok} de ${RULES.length} reglas cumplidas`}>
            <span className="font-mono text-xs font-bold text-text-primary">{ok}/6</span>
          </ProgressRing>
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {RULES.map((rule, i) => {
            const isBroken = broken.has(rule.id);
            return (
              <li key={rule.id}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors",
                    isBroken ? "border-destructive/50 bg-destructive/10" : "border-border/60 hover:bg-muted"
                  )}
                >
                  <Switch checked={isBroken} onCheckedChange={() => toggle(rule.id)} aria-label={`Romper la regla ${i + 1}: ${rule.title}`} />
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] text-text-muted">Regla {i + 1}</span>
                    <span className={cn("block truncate text-sm font-medium", isBroken ? "text-destructive-text line-through" : "text-text-primary")}>{rule.title}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <CheckOutput broken={broken} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setBroken(new Set(RULES.map((rule) => rule.id)))}>
            <ThemaIcon name="bug" size="sm" /> Romper todo
          </Button>
          <Button size="sm" variant="ghost" disabled={broken.size === 0} onClick={() => setBroken(new Set())}>
            <ThemaIcon name="refresh" size="sm" /> Arreglar
          </Button>
        </div>
      </div>
    </div>
  );
}
