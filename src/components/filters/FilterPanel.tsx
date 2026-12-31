import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { X } from "@/icons/glyphs/X";
import { SingleSelect, type SingleSelectOption } from "@/components/forms/SingleSelect";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useReportFilterCount } from "./filterHost";
import { FILTER_ANY } from "./filterValues";

export interface FilterPanelProps {
  /** Cuántos filtros del panel hay puestos: sale en el botón y, si hay alguno, aparece «Limpiar». */
  count: number;
  onClear: () => void;
  /** El texto del botón. */
  label?: string;
  /** Nombre accesible del botón cuando el texto solo no basta («Filtros de la lista»). */
  ariaLabel?: string;
  clearLabel?: string;
  /** Prefijo de los identificadores de prueba: `{testId}-button`, `{testId}` (el panel), `-count` y `-clear`. */
  testId?: string;
  /** Sustituye el identificador del botón o del panel cuando no siguen el prefijo. */
  triggerTestId?: string;
  contentTestId?: string;
  triggerClassName?: string;
  align?: "start" | "center" | "end";
  /** El botón sin su texto, que pasa al tooltip; cuántos hay puestos sale en la esquina. Para una fila sin sitio. */
  iconOnly?: boolean;
  children: React.ReactNode;
}

/**
 * El panel «Filtros (n)»: un botón con cuántos hay puestos y, al abrirlo, un campo por criterio
 * (`FilterPanelSelect`, `FilterPanelSwitch`, `AppliedFilter`) y «Limpiar» al final. Es el nivel de
 * filtro para combinar criterios que no tienen columna; para un dato de la tabla está el filtro de
 * columna, y para el alcance de un tablero, FilterBar.
 */
/** Dónde está abierto el panel: `FilterPanelAction` cierra el que toque. */
const FilterPanelSurface = React.createContext<"popover" | "sheet">("popover");

export function FilterPanel({ count, onClear, label: labelProp, ariaLabel, clearLabel: clearLabelProp, testId, triggerTestId, contentTestId, triggerClassName, align = "end", iconOnly = false, children }: FilterPanelProps) {
  const compact = useCompactViewport();
  const t = useT();
  const label = labelProp ?? t("common.filters");
  const clearLabel = clearLabelProp ?? t("common.clear");
  const host = useReportFilterCount(count);
  const trigger = iconOnly ? (
    <Button variant="outline" size="icon" className={cn("relative", triggerClassName)} aria-label={count > 0 ? `${ariaLabel ?? label}: ${count}` : (ariaLabel ?? label)} data-testid={triggerTestId ?? (testId && `${testId}-button`)}>
      <ListFilter className="text-text-muted" />
      <FilterCountDot count={count} testId={testId && `${testId}-count`} />
    </Button>
  ) : (
    <Button variant="outline" className={triggerClassName} aria-label={ariaLabel} data-testid={triggerTestId ?? (testId && `${testId}-button`)}>
      <ListFilter className="text-text-muted" />
      {label}
      {count > 0 && (
        <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground" data-testid={testId && `${testId}-count`}>
          {count}
        </span>
      )}
    </Button>
  );
  const clear = count > 0 && (
    <Button variant="ghost" size="sm" onClick={onClear} data-testid={testId && `${testId}-clear`}>
      {clearLabel}
    </Button>
  );

  // Dentro de la hoja de una lista: los campos ahí mismo, sin una hoja encima de otra.
  if (host?.mode === "count") return null;
  if (host) {
    return (
      <FilterPanelSurface.Provider value="sheet">
        <div className="space-y-4" data-testid={contentTestId ?? testId}>
          {children}
          {clear}
        </div>
      </FilterPanelSurface.Provider>
    );
  }

  // En pantalla chica, una hoja desde abajo como en el teléfono (ola D): el popover no cabe al lado.
  if (compact) {
    return (
      <FilterPanelSurface.Provider value="sheet">
        <Sheet>
          <SheetTrigger asChild>{trigger}</SheetTrigger>
          <SheetContent side="bottom" className="gap-0" data-testid={contentTestId ?? testId}>
            <SheetHeader className="flex-row items-center justify-between gap-2">
              <SheetTitle>{label}</SheetTitle>
              <SheetDescription className="sr-only">{t("blocks.filtersApplyOnChange")}</SheetDescription>
              {clear}
            </SheetHeader>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-2">{children}</div>
            <SheetFooter>
              <SheetClose asChild>
                <Button className="min-h-12 w-full">{t("blocks.done")}</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </FilterPanelSurface.Provider>
    );
  }

  return (
    <Popover>
      {iconOnly ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      )}
      <PopoverContent align={align} className="max-h-[min(36rem,var(--radix-popover-content-available-height))] w-80 space-y-4 overflow-y-auto p-3" data-testid={contentTestId ?? testId}>
        {children}
        {clear}
      </PopoverContent>
    </Popover>
  );
}

/** Cuántos filtros hay puestos, en la esquina de un botón de solo icono (que lleva `relative`). */
export function FilterCountDot({ count, testId }: { count: number; testId?: string }) {
  if (count === 0) return null;
  return (
    <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold tabular-nums text-primary-foreground" data-testid={testId}>
      {count}
    </span>
  );
}

/** Un botón del panel que lleva a otro sitio (un cajón, una ventana): al tocarlo el panel se cierra y no queda encima. */
export function FilterPanelAction(props: React.ComponentProps<typeof Button>) {
  const surface = React.useContext(FilterPanelSurface);
  const Close = surface === "sheet" ? SheetClose : PopoverPrimitive.Close;
  return (
    <Close asChild>
      <Button type="button" variant="outline" size="sm" className="w-full" {...props} />
    </Close>
  );
}

export interface FilterPanelOption {
  value: string;
  label: string;
  /** Cuántos hay con este valor, al lado del nombre. */
  meta?: string;
}

export interface FilterPanelSelectProps {
  /** Identificador del campo; también su `data-testid`. */
  id: string;
  label: string;
  /** `null` es «Cualquiera». */
  value: string | null;
  /** El texto de la primera opción, la que quita el filtro. */
  anyLabel: string;
  options: readonly FilterPanelOption[];
  /** Recibe `null` cuando se elige «Cualquiera». */
  onChange: (value: string | null) => void;
  searchPlaceholder?: string;
}

/** Un criterio de una opción: la etiqueta y el select con «Cualquiera» primero, que quita el filtro. */
export function FilterPanelSelect({ id, label, value, anyLabel, options, onChange, searchPlaceholder: searchPlaceholderProp }: FilterPanelSelectProps) {
  const t = useT();
  const searchPlaceholder = searchPlaceholderProp ?? t("common.search");
  const selectOptions: SingleSelectOption[] = [{ value: FILTER_ANY, label: anyLabel }, ...options.map((option) => ({ value: option.value, label: option.label, meta: option.meta }))];
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block">
        <Text as="span" variant="label">
          {label}
        </Text>
      </label>
      <SingleSelect
        id={id}
        data-testid={id}
        value={value ?? FILTER_ANY}
        onValueChange={(next) => onChange(next === FILTER_ANY ? null : next)}
        options={selectOptions}
        searchPlaceholder={searchPlaceholder}
        className="min-h-9 px-3 py-1.5"
      />
    </div>
  );
}

export interface FilterPanelSwitchProps {
  label: string;
  /** Qué deja ver, en una línea apagada bajo la etiqueta. */
  hint?: string;
  /** Cuántos hay, al lado de la etiqueta. */
  count?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  testId?: string;
}

/** Un criterio de sí o no: etiqueta (con su conteo) y ayuda a la izquierda, interruptor a la derecha. */
export function FilterPanelSwitch({ label, hint, count, checked, onCheckedChange, testId }: FilterPanelSwitchProps) {
  const id = React.useId();
  return (
    <div className={cn("flex justify-between gap-3", hint ? "items-start" : "items-center")}>
      <label htmlFor={id} className="min-w-0 space-y-0.5">
        <Text as="span" variant="label" className="block">
          {label}
          {count !== undefined && <span className="ml-1.5 tabular-nums text-text-muted">{count}</span>}
        </Text>
        {hint && (
          <Text as="span" variant="caption" className="block lg:line-clamp-1">
            {hint}
          </Text>
        )}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} data-testid={testId} />
    </div>
  );
}

export interface AppliedFilterProps {
  label: string;
  value: string;
  onRemove: () => void;
  /** El nombre del botón que lo quita; por defecto «Quitar {value}». */
  removeLabel?: string;
}

/** Un filtro que llegó de fuera del panel (una franja, un grupo guardado): dice cuál es y se quita con la cruz. */
export function AppliedFilter({ label, value, onRemove, removeLabel }: AppliedFilterProps) {
  const t = useT();
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border px-2.5 py-1.5">
      <Text as="span" variant="caption">
        {label}: <span className="font-medium text-text-primary">{value}</span>
      </Text>
      <Button variant="ghost" size="icon-xs" aria-label={removeLabel ?? t("filters.removeNamed", { name: value })} onClick={onRemove}>
        <X />
      </Button>
    </div>
  );
}
