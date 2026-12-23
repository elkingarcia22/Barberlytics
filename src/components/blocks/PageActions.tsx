import { type RailActionSpec } from "@/components/action-rail/railActions";
import { ScreenActions } from "@/components/app-shell/ScreenActions";
import { Button } from "@/components/ui/button";
import { useCompactViewport } from "@/lib/viewport";

export interface PageAction extends Omit<RailActionSpec, "scope" | "countInLabel" | "filter" | "overflow"> {
  /** En escritorio, sin borde: para lo que se toca poco y acompaña a otro control. En el teléfono no cambia nada. */
  quiet?: boolean;
  /** En escritorio, solo el texto: el icono es para el «⋯» del teléfono. */
  textOnly?: boolean;
  /** Apagada sin explicación: mientras corre o sin nada sobre lo que actuar. Si hay un motivo que contar, `blockedReason`. */
  disabled?: boolean;
  /** Identificador de prueba del botón de escritorio. */
  testId?: string;
}

export interface PageActionsProps {
  /**
   * Las acciones de la pantalla, en el orden en que se leen. La que lleva `primary` va rellena en escritorio y en el
   * botón redondo en el teléfono; las demás van con borde y, en el teléfono, en el «⋯».
   */
  actions: readonly PageAction[];
  /** Un panel tomó la pantalla: en el teléfono el botón redondo y el «⋯» se recogen. */
  isBlocked?: boolean;
}

/**
 * PAGE ACTIONS
 *
 * Las acciones de una pantalla que en escritorio son botones a la vista en su cabecera (`actions` de `ModuleShell`).
 * Por debajo de 1024 px esos mismos botones no se apilan bajo el título: la principal pasa al botón redondo de abajo
 * y el resto, al «⋯» de la cabecera. Es una sola lista para los dos sitios, así que no hay una acción que exista en
 * uno y falte en el otro.
 *
 * Una pantalla con filas que se marcan usa `ScreenActions`: allí las acciones viven en la barra flotante.
 */
export function PageActions({ actions, isBlocked = false }: PageActionsProps) {
  const compact = useCompactViewport();
  // Lo apagado sin motivo no se ofrece en el teléfono: en una hoja no se entiende por qué no responde.
  const screen = actions.filter((action) => !action.disabled).map((action): RailActionSpec => ({ ...action, scope: ["screen"] }));
  if (compact) return <ScreenActions actions={screen} selectedCount={0} onClearSelection={() => undefined} isBlocked={isBlocked} />;
  return (
    <>
      {actions.map((action) => (
        <Button
          key={action.id}
          size="sm"
          variant={action.primary ? "default" : action.quiet ? "ghost" : "outline"}
          disabled={action.disabled || Boolean(action.blockedReason)}
          title={action.blockedReason ?? undefined}
          onClick={() => action.onSelect?.()}
          data-testid={action.testId}
        >
          {!action.textOnly && action.icon} {action.label}
        </Button>
      ))}
    </>
  );
}
