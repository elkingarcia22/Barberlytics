import { useT } from "@/i18n";
import { HeaderMoreMenu } from "@/components/action-rail/HeaderMoreMenu";
import { headerTiers, type RailActionSpec } from "@/components/action-rail/railActions";
import { ScreenActions } from "@/components/app-shell/ScreenActions";
import { Button } from "@/components/ui/button";
import { useCompactViewport } from "@/lib/viewport";

export interface PageAction extends Omit<RailActionSpec, "scope" | "countInLabel" | "filter" | "overflow"> {
  /** En escritorio, sin borde: para lo que se toca poco y acompaña a otro control. En el teléfono no cambia nada. */
  quiet?: boolean;
  /** En escritorio, solo el texto: el icono es para la hoja del teléfono. */
  textOnly?: boolean;
  /** Apagada sin explicación: mientras corre o sin nada sobre lo que actuar. Si hay un motivo que contar, `blockedReason`. */
  disabled?: boolean;
  /** Identificador de prueba del botón de escritorio. */
  testId?: string;
}

export interface PageActionsProps {
  /**
   * Las acciones de la pantalla, en el orden en que se leen. La que lleva `primary` va rellena, también en
   * el teléfono. De las demás, una se queda a la vista con borde y el resto va en el «⋮».
   */
  actions: readonly PageAction[];
  /** Un panel tomó la pantalla: la barra flotante se recoge. */
  isBlocked?: boolean;
}

/**
 * PAGE ACTIONS
 *
 * Las acciones de una pantalla que en escritorio son botones a la vista en su cabecera (`actions` de `ModuleShell`).
 * Como en toda cabecera caben la principal y una secundaria: las demás se pliegan en «más acciones».
 * Por debajo de 1024 px esos mismos botones no se apilan bajo el título: van en la fila de la pantalla
 * (`CompactActionsRow`): la principal en su icono, a la derecha, y el resto en «⋮». Es una sola lista para los dos sitios, así que no hay una acción que exista en
 * uno y falte en el otro.
 *
 * Una pantalla con filas que se marcan usa `ScreenActions`: allí las acciones viven en la barra flotante.
 */
export function PageActions({ actions, isBlocked = false }: PageActionsProps) {
  const compact = useCompactViewport();
  const t = useT();
  // Lo apagado sin motivo no se ofrece en el teléfono: en una hoja no se entiende por qué no responde.
  const screen = actions.filter((action) => !action.disabled).map((action): RailActionSpec => ({ ...action, scope: ["screen"] }));
  if (compact) return <ScreenActions actions={screen} selectedCount={0} onClearSelection={() => undefined} isBlocked={isBlocked} />;
  const others = actions.filter((action) => !action.primary);
  // El sitio a la vista es de la que se usa: una discreta (`quiet`) solo lo toma si no hay otra.
  const { primary, inline, menu } = headerTiers({ primary: actions.find((action) => action.primary), inline: [...others].sort((a, b) => Number(Boolean(a.quiet)) - Number(Boolean(b.quiet))), folded: [] });
  return (
    <>
      <HeaderMoreMenu groups={menu} label={t("common.moreActions")} size="icon-sm" />
      {[...inline, ...(primary ? [primary] : [])].map((action) => (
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
