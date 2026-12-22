import * as React from "react";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Search } from "@/icons/glyphs/Search";
import { X } from "@/icons/glyphs/X";
import { AnimatedActionItem, railActionLabel, type RailActionSpec, type railSelectionTiers } from "@/components/action-rail";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/** Las piezas de la cabecera de `DataListBlock`: el buscador y las acciones de lo marcado. */

/** El radio del destello de entrada: el de los botones de la cabecera. */
const FLASH_RADIUS = "rounded-[min(var(--radius-md),12px)]";

/** Las acciones declaran su icono a 20 px (el de la barra); en un botón de 32 px se lee a 16. */
const smallIcon = (icon: React.ReactNode): React.ReactNode =>
  React.isValidElement<{ className?: string }>(icon) ? React.cloneElement(icon, { className: "size-4" }) : icon;

export function DataListSearch({ value, label, onChange }: { value: string; label: string; onChange: (text: string) => void }) {
  const compact = useCompactViewport();
  const t = useT();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [focused, setFocused] = React.useState(false);
  // En pantalla chica, como en el teléfono: más alto para el dedo, «Buscar» en el teclado y «Cancelar»
  // al lado mientras tiene el foco (vacía y cierra el teclado).
  const showsCancel = compact && focused;
  return (
    <span className="flex w-full items-center gap-2 sm:w-56">
      <span className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
        <Input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={label}
          aria-label={label}
          className={`${compact ? "h-10" : "h-8"} w-full pl-8 pr-8 [&::-webkit-search-cancel-button]:hidden`}
        />
        {value && (
          <button type="button" aria-label="Borrar la búsqueda" onClick={() => onChange("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
            <X className="size-3.5" />
          </button>
        )}
      </span>
      {showsCancel && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          // Al tocarlo el campo pierde el foco y el botón se iría antes del clic: actúa al apretar.
          onMouseDown={(event) => {
            event.preventDefault();
            onChange("");
            inputRef.current?.blur();
          }}
        >
          {t("blocks.cancelSearch")}
        </Button>
      )}
    </span>
  );
}

/** Lo que se puede hacer con lo marcado, en iconos; lo plegado, tras el «⋮». */
export function DataListRecordActions({ tiers, animKey, selectedCount }: { tiers: ReturnType<typeof railSelectionTiers<RailActionSpec>>; animKey: React.ComponentProps<typeof AnimatedActionItem>["animKey"]; selectedCount: number }) {
  return (
    <TooltipProvider>
      <span
        className="flex items-center gap-1"
        role="group"
        aria-label="Acciones de lo marcado"
      >
        {tiers.inline.length === 0 &&
          tiers.folded.length === 0 && (
            <AnimatedActionItem
              animKey={animKey}
              staggerIndex={1}
              skipColorFlash
            >
              <span className="px-1 text-xs text-text-muted">
                Sin acciones en común
              </span>
            </AnimatedActionItem>
          )}
        {tiers.inline.map((action, index) => (
          <AnimatedActionItem
            key={action.id}
            animKey={animKey}
            staggerIndex={1 + index}
            className={FLASH_RADIUS}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon-sm"
                  variant={
                    action.tone === "danger" ? "destructive" : "outline"
                  }
                  aria-label={railActionLabel(action, selectedCount)}
                  disabled={Boolean(action.blockedReason)}
                  onClick={() => action.onSelect?.()}
                >
                  {smallIcon(action.icon)}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {action.blockedReason ??
                  railActionLabel(action, selectedCount)}
              </TooltipContent>
            </Tooltip>
          </AnimatedActionItem>
        ))}
        {tiers.folded.length > 0 && (
          <AnimatedActionItem
            animKey={animKey}
            staggerIndex={1 + tiers.inline.length}
            className={FLASH_RADIUS}
          >
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      aria-label="Más acciones"
                    >
                      <EllipsisVertical />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent>Más acciones</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end" className="min-w-[19rem]">
                {tiers.folded.map((action) => (
                  <DropdownMenuItem
                    key={action.id}
                    disabled={Boolean(action.blockedReason)}
                    title={action.blockedReason ?? undefined}
                    variant={
                      action.tone === "danger"
                        ? "destructive"
                        : undefined
                    }
                    onSelect={() => action.onSelect?.()}
                  >
                    {smallIcon(action.icon)}
                    <span className="leading-tight">
                      {railActionLabel(action, selectedCount)}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </AnimatedActionItem>
        )}
      </span>
    </TooltipProvider>
  );
}
