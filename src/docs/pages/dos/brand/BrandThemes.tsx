import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { cn } from "@/lib/utils";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { BrandModePanel } from "./BrandModePanel";

/**
 * «En los diez temas»: se elige un tema en la tira y el logo se pinta con su primario y su
 * gradación de IA, en claro y en oscuro, sin cambiar el tema de la página.
 */
export function BrandThemes() {
  const { preset: current } = useTheme();
  const [presetId, setPresetId] = React.useState(current.id);
  const preset = THEME_PRESETS.find((item) => item.id === presetId) ?? current;
  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label="Tema" className="flex flex-wrap items-center gap-2">
        {THEME_PRESETS.map((item) => {
          const selected = item.id === preset.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.name}
              title={item.name}
              onClick={() => setPresetId(item.id)}
              className={cn(
                "rounded-full p-1 ring-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-ring motion-reduce:transition-none",
                selected ? "scale-110 ring-primary" : "ring-transparent"
              )}
            >
              <ThemeSwatch preset={item} className="size-7" />
            </button>
          );
        })}
        <span className="ml-2 text-sm font-semibold text-text-primary">{preset.name}</span>
      </div>
      <div key={preset.id} className="dos-rise grid gap-3 md:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <BrandModePanel key={mode} preset={preset} mode={mode} className="min-h-[220px]">
            <div className="flex flex-col items-center gap-6">
              <BarberlyticsLogo height={40} className="max-w-full" />
              <div className="flex items-center gap-6">
                {(["brand", "ai", "mono"] as const).map((gradient) => (
                  <span key={gradient} className="flex flex-col items-center gap-1.5">
                    <BarberlyticsLogo variant="mark" height={22} gradient={gradient} />
                    <span className="text-[10px]" style={{ color: "var(--color-text-muted)" }}>
                      {gradient === "brand" ? "Marca" : gradient === "ai" ? "IA" : "Una tinta"}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </BrandModePanel>
        ))}
      </div>
    </div>
  );
}
