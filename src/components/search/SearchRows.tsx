import * as React from "react";
import { ClipperIcon } from "@/components/ai-interaction";
import { Button } from "@/components/ui/button";
import { CommandItem, CommandShortcut } from "@/components/ui/command";
import { CornerDownLeft } from "@/icons/glyphs/CornerDownLeft";
import { Zap } from "@/icons/glyphs/Zap";
import type { SearchActionItem } from "./searchActions";

/* Las filas de la búsqueda general: las comparten sus grupos de siempre y los de un motor propio. */

/** El recuadro del icono: da a todas las filas el mismo arranque, traigan el icono que traigan. */
export function Tile({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-text-secondary [&_svg]:size-4">
      {children}
    </span>
  );
}

export function AskTile() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-muted [&_svg]:size-5">
      <ClipperIcon />
    </span>
  );
}

/** Una acción de la pantalla. Bloqueada sigue a la vista, apagada y con su motivo. */
export function ActionRow({ item, onSelect }: { item: SearchActionItem; onSelect: () => void }) {
  const secondary = item.blockedReason ?? item.hint;
  return (
    <SearchRow
      value={`action-${item.id}`}
      icon={<Tile>{item.icon ?? <Zap />}</Tile>}
      title={item.label}
      secondary={secondary}
      ariaLabel={secondary ? `${item.label}, ${secondary}` : item.label}
      action="Ejecutar"
      disabled={Boolean(item.blockedReason)}
      onSelect={onSelect}
    />
  );
}

/**
 * Una fila de resultado: icono, título y, debajo, su contexto. La acción solo
 * se enseña en la fila activa: diez «Abrir» apilados no dicen nada, y uno al
 * lado de lo que se va a abrir sí.
 */
export function SearchRow({
  value,
  icon,
  title,
  secondary,
  detail,
  action,
  secondaryAction,
  ariaLabel,
  disabled,
  onSelect,
}: {
  value: string;
  icon?: React.ReactNode;
  title: string;
  /** La segunda línea: el contexto, la ruta o qué pasa al elegirla. */
  secondary?: string;
  /** La frase donde aparece lo buscado, en hasta dos líneas. */
  detail?: string;
  action?: string;
  /** Otra cosa que se hace con el resultado, en su propio botón: se llega con Tab y no abre la fila. */
  secondaryAction?: { label: string; icon?: React.ReactNode; onSelect: () => void };
  /**
   * Etiqueta explícita: los «·» y «›» que separan las partes son decorativos,
   * así que sin esto un lector de pantalla leía "Corte clásicoservicio"
   * todo junto. Con comas hace las pausas donde toca.
   */
  ariaLabel: string;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <CommandItem value={value} aria-label={ariaLabel} disabled={disabled} onSelect={onSelect} className="mx-1 items-center gap-3 px-2 py-2">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-text-primary">{title}</span>
        {secondary && <span className="block truncate text-ui leading-snug text-text-secondary">{secondary}</span>}
        {detail && <span className="mt-0.5 line-clamp-2 text-ui leading-snug text-text-muted">{detail}</span>}
      </span>
      {secondaryAction && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={`${secondaryAction.label}, ${title}`}
          onClick={(event) => {
            event.stopPropagation();
            secondaryAction.onSelect();
          }}
          // La lista abre la fila activa con Enter: dentro del botón, Enter y espacio son suyos.
          onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && event.stopPropagation()}
          data-testid={`${value}-secondary`}
        >
          {secondaryAction.icon}
          <span className="max-sm:sr-only">{secondaryAction.label}</span>
        </Button>
      )}
      {action && (
        <CommandShortcut className="flex shrink-0 items-center gap-1.5 text-ui font-medium tracking-normal opacity-0 group-data-selected/command-item:opacity-100 max-lg:hidden">
          {action}
          <kbd className="grid h-5 w-6 place-items-center rounded-md border border-border/70 bg-surface">
            <CornerDownLeft className="size-3" />
          </kbd>
        </CommandShortcut>
      )}
    </CommandItem>
  );
}
