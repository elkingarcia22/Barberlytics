import * as React from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ensureFontLoaded } from "./fonts";
import { fontFamiliesLabel, useTypographyOptions, type TypographyOption } from "./useTypographyOptions";

function renderOption({ id, name, heading, body }: TypographyOption) {
  const families = fontFamiliesLabel(heading, body);
  return (
    <SelectItem key={id} value={id} data-testid={`typography-${id}`}>
      <span style={{ fontFamily: heading.family }}>{name}</span>
      {families !== name && <span className="ml-2 text-xs text-text-muted">{families}</span>}
    </SelectItem>
  );
}

/**
 * Elegir la tipografía de la app: primero la del tema y las parejas pensadas para barbería, y debajo
 * todas las familias del catálogo. Cada opción está escrita con su propia letra y, al elegirla,
 * cambian a la vez los títulos y los textos de toda la interfaz.
 */
export function TypographySelect({ className }: { className?: string }) {
  const { recommended, families, activeId, heading, body, select } = useTypographyOptions();
  const [open, setOpen] = React.useState(false);
  const labelId = React.useId();

  // Las muestras necesitan su letra: solo se descargan al abrir la lista.
  const handleOpenChange = (next: boolean) => {
    if (next) [...recommended, ...families].forEach((option) => ensureFontLoaded(option.heading));
    setOpen(next);
  };

  const active = [...recommended, ...families].find((option) => option.id === activeId);

  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <p id={labelId} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
        Tipografía
      </p>
      <Select value={activeId ?? ""} onValueChange={select} open={open} onOpenChange={handleOpenChange}>
        <SelectTrigger aria-labelledby={labelId} data-testid="typography-select">
          <SelectValue placeholder={fontFamiliesLabel(heading, body)} />
        </SelectTrigger>
        {/* `popper`: con `item-aligned` la lista sale detrás del panel que la contiene. */}
        <SelectContent position="popper">
          <SelectGroup>
            <SelectLabel>Recomendadas</SelectLabel>
            {recommended.map(renderOption)}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Todas las letras</SelectLabel>
            {families.map(renderOption)}
          </SelectGroup>
        </SelectContent>
      </Select>
      <p className="text-xs text-text-muted">{active?.description ?? "Tu propia mezcla de títulos y textos."}</p>
    </div>
  );
}
