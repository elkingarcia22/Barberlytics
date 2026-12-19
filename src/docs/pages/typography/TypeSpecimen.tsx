import * as React from "react";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ensureFontLoaded, fontFamiliesLabel, useTypographyOptions, type TypographyOption } from "@/themes";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

interface FamilyButtonProps {
  name: string;
  detail?: string;
  family: string;
  active: boolean;
  inUse?: boolean;
  onPick: () => void;
}

function FamilyButton({ name, detail, family, active, inUse, onPick }: FamilyButtonProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      className={cn(
        "block h-full w-full min-w-0 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "border-primary bg-primary/10" : "border-border/60 hover:border-border-strong"
      )}
    >
      <span className={cn("block truncate text-text-primary", detail ? "text-lg font-semibold leading-6" : "text-sm")} style={{ fontFamily: family }}>
        {name}
      </span>
      {detail && <span className="block text-[11px] leading-4 text-text-muted">{detail}</span>}
      {inUse && <span className="block text-[11px] font-medium leading-4 text-primary">En uso</span>}
    </button>
  );
}

/**
 * El espécimen: la pareja en uso escrita en grande. Ofrece las mismas opciones que Personalización y,
 * plegadas, las familias sueltas. Probar aquí cambia la muestra, no la app.
 */
export function TypeSpecimen() {
  const current = useTypographyOptions();
  const { recommended, families } = current;
  const [trial, setTrial] = React.useState<TypographyOption | null>(null);
  const [text, setText] = React.useState("Corte clásico con Mateo Ruiz");

  React.useEffect(() => recommended.forEach((option) => ensureFontLoaded(option.heading)), [recommended]);

  const body = trial?.body ?? current.body;
  const heading = trial?.heading ?? current.heading;
  const activeId = trial?.id ?? current.activeId;

  const pick = (next: TypographyOption) => {
    ensureFontLoaded(next.heading);
    ensureFontLoaded(next.body);
    setTrial(next.id === current.activeId ? null : next);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <GlowCard className="p-6 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          {fontFamiliesLabel(heading, body)}
          {trial && <span className="ml-2 normal-case tracking-normal text-text-muted">(prueba, la app sigue igual)</span>}
        </p>
        <p className="mt-4 break-words text-[clamp(2.5rem,1.5rem+4vw,5rem)] font-bold leading-none tracking-tight text-text-primary" style={{ fontFamily: heading.family }}>
          Aa Bb Cc 0123
        </p>
        <p className="mt-6 break-words text-2xl font-semibold tracking-tight text-text-primary" style={{ fontFamily: heading.family }}>
          {text || "Escribe algo abajo"}
        </p>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-text-secondary" style={{ fontFamily: body.family }}>
          Andrés Gómez tiene cita a las 10:30 para barba ($15.000). El recordatorio salió ayer por SMS y por correo; si no confirma, la silla de Daniela Osorio queda libre.
        </p>
        <p className="mt-4 break-all font-mono text-[13px] text-text-muted">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz ÁÉÍÓÚ ñ ¿? ¡! @ # % &amp; $ 0123456789</p>
        <label className="mt-8 block max-w-md">
          <span className="mb-1.5 block text-xs font-medium text-text-secondary">Texto de la muestra</span>
          <Input value={text} onChange={(event) => setText(event.target.value)} maxLength={60} />
        </label>
      </GlowCard>

      <div>
        <p className="mb-2 text-xs font-medium text-text-muted">Las mismas de Personalización</p>
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {recommended.map((option) => (
            <li key={option.id}>
              <FamilyButton
                name={option.name}
                detail={fontFamiliesLabel(option.heading, option.body)}
                family={option.heading.family}
                active={activeId === option.id}
                inUse={current.activeId === option.id}
                onPick={() => pick(option)}
              />
            </li>
          ))}
        </ul>
        <Collapsible className="mt-3" onOpenChange={(open) => open && families.forEach((option) => ensureFontLoaded(option.heading))}>
          <CollapsibleTrigger className="rounded-sm text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Ver todas las letras
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 lg:grid-cols-1">
              {families.map((option) => (
                <li key={option.id}>
                  <FamilyButton name={option.name} family={option.heading.family} active={activeId === option.id} inUse={current.activeId === option.id} onPick={() => pick(option)} />
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
        {trial && (
          <button type="button" onClick={() => setTrial(null)} className="mt-3 text-xs font-medium text-primary hover:underline">
            Volver a la que está en uso
          </button>
        )}
        <p className="mt-4 text-xs leading-relaxed text-text-muted">Para cambiarla en toda la app, usa Personalización o el selector de tema de la cabecera: cuerpo y títulos se leen de --font-body y --font-heading.</p>
      </div>
    </div>
  );
}
