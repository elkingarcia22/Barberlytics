import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useLocalizer, type Localized } from "@/i18n";
import type { GlyphIcon } from "@/icons/glyphs";

import { COMPONENT_FILTERS, PLATFORM_ICON, countPieces, setComponentFilter, useComponentFilter, type ComponentFilter } from "../componentFilter";

const OPTIONS: Readonly<Record<ComponentFilter, { label: Localized; icon: GlyphIcon }>> = {
  all: { label: { es: "Todos", en: "All" }, icon: PLATFORM_ICON.both },
  web: { label: { es: "Web", en: "Web" }, icon: PLATFORM_ICON.web },
  movil: { label: { es: "Móvil", en: "Mobile" }, icon: PLATFORM_ICON.app },
};

/** El filtro del menú, en la misma línea del rótulo «Componentes»: solo iconos, con su nombre al pasar por encima. */
export function ComponentFilterToggle() {
  const tr = useLocalizer();
  const filter = useComponentFilter();
  return (
    <ToggleGroup
      type="single"
      variant="segmented"
      size="sm"
      aria-label={tr({ es: "Ver componentes", en: "Show components" })}
      value={filter}
      // Tocar el elegido manda "": siempre queda uno puesto.
      onValueChange={(value) => value && setComponentFilter(value as ComponentFilter)}
      className="shrink-0 data-[variant=segmented]:gap-0.5 data-[variant=segmented]:p-0.5"
    >
      {COMPONENT_FILTERS.map((option) => {
        const { label, icon: Icon } = OPTIONS[option];
        return (
          <Tooltip key={option}>
            {/* El tooltip va en el envoltorio: sobre el botón le pisaría el `data-state` que pinta el elegido. */}
            <TooltipTrigger asChild>
              <span className="flex">
                <ToggleGroupItem value={option} aria-label={tr(label)} className="h-6 min-w-6 data-[variant=segmented]:px-1 pointer-coarse:min-w-8">
                  <Icon className="size-3.5" />
                </ToggleGroupItem>
              </span>
            </TooltipTrigger>
            <TooltipContent>{`${tr(label)} · ${countPieces(option)} ${tr({ es: "componentes", en: "components" })}`}</TooltipContent>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
