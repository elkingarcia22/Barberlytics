import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { ensureFontLoaded, findFont, FONT_PAIRINGS, resolveHeadingFont, type FontPairingId } from "./fonts";
import { useTheme } from "./themeContext";

const THEME_OPTION = "theme";

interface PairingTile {
  id: FontPairingId | typeof THEME_OPTION;
  name: string;
  /** Las familias que usa, para quien las conoce por su nombre. */
  families: string;
  headingFamily: string;
}

const PAIRING_TILES: readonly PairingTile[] = FONT_PAIRINGS.map((pairing) => {
  const heading = findFont(pairing.heading);
  return { id: pairing.id, name: pairing.name, families: heading.name, headingFamily: heading.family };
});

/**
 * Elegir la tipografía de la app: la del tema o una de las cinco parejas para barbería. Cada opción
 * está escrita con su propia letra, así que se compara sin tener que probarlas una a una; al elegir,
 * cambian a la vez los títulos y el cuerpo de toda la interfaz.
 */
export function FontPairingPicker({ className }: { className?: string }) {
  const { preset, font, headingFont, fontPairing, setFontPairing } = useTheme();
  const labelId = React.useId();

  // Las muestras necesitan su letra: solo se piden cuando el selector está a la vista.
  React.useEffect(() => {
    FONT_PAIRINGS.forEach((pairing) => ensureFontLoaded(findFont(pairing.heading)));
  }, []);

  const themeBody = findFont(preset.fonts?.body);
  const themeHeading = resolveHeadingFont(preset.fonts?.heading ?? "same", themeBody.id);
  const themeHeadingId = themeHeading.id;
  React.useEffect(() => ensureFontLoaded(findFont(themeHeadingId)), [themeHeadingId]);

  const tiles: PairingTile[] = [
    { id: THEME_OPTION, name: "La del tema", families: themeHeading.name, headingFamily: themeHeading.family },
    ...PAIRING_TILES,
  ];
  const active = FONT_PAIRINGS.find((pairing) => pairing.id === fontPairing);
  const hint =
    fontPairing === THEME_OPTION
      ? "Cambia con el color que elijas."
      : (active?.description ?? `Mezcla propia: ${resolveHeadingFont(headingFont, font).name} y ${findFont(font).name}.`);

  return (
    <div className={cn("min-w-0 space-y-2", className)} data-testid="font-pairing">
      <p id={labelId} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
        Tipografía
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={fontPairing ?? ""}
        onValueChange={(id) => setFontPairing(id as PairingTile["id"])}
        className="grid grid-cols-2 gap-2"
      >
        {tiles.map((tile) => (
          <RadioGroupPrimitive.Item
            key={tile.id}
            value={tile.id}
            aria-label={tile.name}
            data-testid={`font-pairing-${tile.id}`}
            className={cn(
              "min-w-0 rounded-lg border border-border/60 px-3 py-2 text-left transition-colors",
              "hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "data-[state=checked]:border-primary data-[state=checked]:bg-primary/10"
            )}
          >
            <span className="block truncate text-lg font-semibold leading-6 text-text-primary" style={{ fontFamily: tile.headingFamily }}>
              {tile.name}
            </span>
            <span className="block truncate text-[11px] leading-4 text-text-muted">{tile.families}</span>
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
      <p className="text-xs text-text-muted">{hint}</p>
    </div>
  );
}
