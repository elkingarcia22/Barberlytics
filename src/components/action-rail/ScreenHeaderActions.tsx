import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { usePublishSearchActions } from "@/components/search";
import { HeaderMoreMenu } from "./HeaderMoreMenu";
import { headerTiers, railScreenTiers, toSearchActions, type RailActionSpec } from "./railActions";
import { useRailLayoutActions } from "./railLayout";
import { withTextIcon } from "./textIcon";

export interface ScreenHeaderActionsProps {
  actions: readonly RailActionSpec[];
  /** La etiqueta del menú que recoge las terciarias. */
  moreLabel: string;
  /**
   * Todo lo que no es la principal va al menú: las de a diario arriba y,
   * tras un separador, las plegadas. Para cabeceras que comparten una sola
   * fila con otros controles y no pueden gastar ancho en botones con texto.
   */
  compact?: boolean;
  /** La principal en su icono, con el nombre en el tooltip: el último recurso para que la fila quepa en una línea. */
  iconOnly?: boolean;
  /** La pantalla cuya elección de «Editar acciones» se aplica; la misma que la barra (por defecto, la ruta). */
  layoutKey?: string;
}

/**
 * Las acciones de la pantalla cuando no manda la barra flotante.
 *
 * Una cabecera lleva poco: la principal, una sola secundaria y el resto en «más acciones» (`headerTiers`), además
 * de Clipper, que la cierra en todas las pantallas. Cuál es cuál lo decide `railScreenTiers`, el mismo reparto que
 * usa la barra, así que cambiar dónde se ven las acciones no les cambia cuál pesa más.
 */
export function ScreenHeaderActions({ actions: declared, moreLabel, compact = false, iconOnly = false, layoutKey }: ScreenHeaderActionsProps) {
  // La misma elección de «Editar acciones» que la barra: cambiar de sitio las acciones no cambia cuáles son.
  const { actions } = useRailLayoutActions(declared, layoutKey);
  const { primary, inline, menu } = headerTiers(railScreenTiers(actions), compact ? 0 : undefined);
  // Aquí no hay ancla del shell que marque el alcance: la cabecera de la
  // pantalla es, por definición, de la pantalla.
  usePublishSearchActions(toSearchActions(actions), true);

  return (
    <>
      {/* De menor a mayor peso: lo plegado abre la fila reducido a su icono,
          y la principal la cierra. Un «⋮» con su palabra al lado pesaría
          tanto como la acción que sí se usa a diario. */}
      <HeaderMoreMenu groups={menu} label={moreLabel} align={compact ? "end" : "start"} />

      {inline.map((action) => (
        // Un filtro rápido puesto se ve pulsado, como en la barra.
        // Como en la barra: lo que no se puede ahora se ve apagado y dice por qué.
        <Button key={action.id} variant={action.tone === "danger" ? "destructive" : action.filter && action.active ? "secondary" : "outline"} aria-pressed={action.filter ? Boolean(action.active) : undefined} disabled={Boolean(action.blockedReason)} title={action.blockedReason ?? undefined} onClick={() => action.onSelect?.()}>
          {withTextIcon(action.icon)} {action.label}
        </Button>
      ))}

      {primary && iconOnly && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon" aria-label={primary.label} disabled={Boolean(primary.blockedReason)} onClick={() => primary.onSelect?.()}>
                {withTextIcon(primary.icon)}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{primary.label}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      {primary && !iconOnly && (
        <Button disabled={Boolean(primary.blockedReason)} title={primary.blockedReason ?? undefined} onClick={() => primary.onSelect?.()}>
          {withTextIcon(primary.icon)} {primary.label}
        </Button>
      )}
    </>
  );
}
