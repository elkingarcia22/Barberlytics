import * as React from "react";
import { useT } from "@/i18n";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

export type SearchFieldSize = "sm" | "md";

export interface SearchFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "size" | "type"> {
  value: string;
  onChange: (value: string) => void;
  /** También es el nombre accesible si no se pasa `aria-label`. */
  placeholder: string;
  /** `sm` (32 px) en cajones, cabeceras de tabla y listas dentro de una tarjeta; `md` (40 px) junto a otros campos. */
  size?: SearchFieldSize;
  /** El texto del botón que borra la búsqueda; sale solo cuando hay algo escrito. */
  clearLabel?: string;
  /** En un buscador que se despliega: el botón está siempre y hace esto (cerrarlo) en vez de solo borrar. */
  onClear?: () => void;
}

const SIZE: Record<SearchFieldSize, { input: string; icon: string; pad: string }> = {
  sm: { input: "h-8 text-xs", icon: "left-2.5", pad: "pl-8 pr-8" },
  md: { input: "h-10", icon: "left-3", pad: "pl-9 pr-9" },
};

/**
 * El buscador de un trozo de la pantalla —una lista en un cajón, los servicios de una ficha, los
 * clientes al crear una cita—: la lupa a la izquierda, lo escrito y, si hay algo, el botón que lo
 * borra. Para buscar en todo el producto está GlobalSearch; para una tabla, el buscador de
 * DataListBlock.
 */
export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { value, onChange, placeholder, size = "md", clearLabel: clearLabelProp, onClear, className, "aria-label": ariaLabel, onKeyDown, ...props },
  ref
) {
  const t = useT();
  const clearLabel = clearLabelProp ?? t("table.clearSearch");
  const sizing = SIZE[size];
  return (
    <div data-slot="search-field" className={cn("relative w-full", className)}>
      <ThemaIcon name="search" size="sm" tone="muted" className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2", sizing.icon)} />
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          // Escape borra antes de cerrar lo que contenga al buscador.
          if (event.key === "Escape" && value) {
            event.stopPropagation();
            onChange("");
          }
          onKeyDown?.(event);
        }}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className={cn("[&::-webkit-search-cancel-button]:hidden", sizing.input, sizing.pad)}
        {...props}
      />
      {(value || onClear) && (
        <button
          type="button"
          onClick={() => (onClear ? onClear() : onChange(""))}
          aria-label={clearLabel}
          className="tap-target absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ThemaIcon name="close" size="xs" />
        </button>
      )}
    </div>
  );
});
