import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { ensureFontLoaded, findFont, resolveHeadingFont } from "./fonts";
import { useTheme } from "./themeContext";
import { fontFamiliesLabel, useFontPairingOptions, type FontPairingOption } from "./useFontPairingOptions";

/**
 * Elegir la tipografía de la app: la del tema o una de las cinco parejas para barbería. Cada opción
 * está escrita con su propia letra, así que se compara sin tener que probarlas una a una; al elegir,
 * cambian a la vez los títulos y el cuerpo de toda la interfaz.
 */
export function FontPairingPicker({ className }: { className?: string }) {
  const { font, headingFont, fontPairing, setFontPairing } = useTheme();
  const options = useFontPairingOptions();
  const labelId = React.useId();

  // Las muestras necesitan su letra: solo se piden cuando el selector está a la vista.
  React.useEffect(() => options.forEach((option) => ensureFontLoaded(option.heading)), [options]);

  const active = options.find((option) => option.id === fontPairing);
  const hint = active?.description ?? `Mezcla propia: ${resolveHeadingFont(headingFont, font).name} y ${findFont(font).name}.`;

  return (
    <div className={cn("min-w-0 space-y-2", className)} data-testid="font-pairing">
      <p id={labelId} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
        Tipografía
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={fontPairing ?? ""}
        onValueChange={(id) => setFontPairing(id as FontPairingOption["id"])}
        className="grid grid-cols-2 gap-2"
      >
        {options.map((option) => (
          <RadioGroupPrimitive.Item
            key={option.id}
            value={option.id}
            aria-label={option.name}
            data-testid={`font-pairing-${option.id}`}
            className={cn(
              "min-w-0 rounded-lg border border-border/60 px-3 py-2 text-left transition-colors",
              "hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "data-[state=checked]:border-primary data-[state=checked]:bg-primary/10"
            )}
          >
            <span className="block truncate text-lg font-semibold leading-6 text-text-primary" style={{ fontFamily: option.heading.family }}>
              {option.name}
            </span>
            <span className="block text-[11px] leading-4 text-text-muted">{fontFamiliesLabel(option.heading, option.body)}</span>
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
      <p className="text-xs text-text-muted">{hint}</p>
    </div>
  );
}
