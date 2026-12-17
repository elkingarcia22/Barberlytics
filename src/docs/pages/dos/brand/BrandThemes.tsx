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
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tema">
        {THEME_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPresetId(item.id)}
            aria-pressed={item.id === preset.id}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === preset.id ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            <ThemeSwatch preset={item} className="size-3.5" />
            {item.name}
          </button>
        ))}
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
      <p className="text-sm text-text-secondary">
        Cada tema pinta el logo con su propio primario y su propia gradación de IA. «Barber» siempre va en currentColor: el color del texto del modo.
      </p>
    </div>
  );
}
