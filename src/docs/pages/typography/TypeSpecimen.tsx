import * as React from "react";
import { Input } from "@/components/ui/input";
import { FONT_OPTIONS, ensureFontLoaded, findFont, resolveHeadingFont, useTheme, type FontId } from "@/themes";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

/**
 * El espécimen: la pareja de familias del tema escrita en grande. Se puede probar otra familia aquí
 * mismo sin tocar el tema (la muestra cambia, la app no) y escribir el texto que se quiera medir.
 */
export function TypeSpecimen() {
  const { font, headingFont } = useTheme();
  const themeBody = findFont(font);
  const themeHeading = resolveHeadingFont(headingFont, font);
  const [trial, setTrial] = React.useState<FontId | null>(null);
  const [text, setText] = React.useState("Corte clásico con Mateo Ruiz");

  const body = trial ? findFont(trial) : themeBody;
  const heading = trial ? findFont(trial) : themeHeading;

  const pick = (id: FontId) => {
    ensureFontLoaded(findFont(id));
    setTrial(id === font ? null : id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <GlowCard className="p-6 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          {heading.name} · {body.name}
          {trial && <span className="ml-2 normal-case tracking-normal text-text-muted">(prueba, el tema sigue igual)</span>}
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
        <p className="mb-2 text-xs font-medium text-text-muted">Prueba una familia</p>
        <ul className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
          {FONT_OPTIONS.map((option) => {
            const isTheme = option.id === font && !trial;
            const active = trial ? trial === option.id : isTheme;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  onClick={() => pick(option.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted"
                  )}
                >
                  <span className="truncate text-sm text-text-primary" style={{ fontFamily: option.family }}>
                    {option.name}
                  </span>
                  {option.id === font && <span className="shrink-0 text-[10px] font-medium text-primary">Tema</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {trial && (
          <button type="button" onClick={() => setTrial(null)} className="mt-3 text-xs font-medium text-primary hover:underline">
            Volver a la del tema
          </button>
        )}
        <p className="mt-4 text-xs leading-relaxed text-text-muted">Para cambiarla en toda la app, usa Personalización o el selector de tema de la cabecera: cuerpo y títulos se leen de --font-body y --font-heading.</p>
      </div>
    </div>
  );
}
