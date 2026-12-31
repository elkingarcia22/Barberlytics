import { useAppT } from "@/app/i18n";
import { useRailVisible } from "@/components/action-rail";
import { ClipperOrb } from "@/components/ai-interaction";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCompactViewport } from "@/lib/viewport";

/** Del alto de los demás botones de la fila, sin borde que lo encierre: el orbe ya es el botón. */
const ORB_SIZE = 28;

/**
 * El agente de IA en la cabecera de todas las pantallas: solo su orbe, con el
 * nombre en el tooltip. Abre la conversación con el contexto de la pantalla.
 * El nombre escrito va donde Clipper se presenta (su panel y su bienvenida).
 *
 * Cuando las acciones viven en la barra flotante, el agente va en ella (ver
 * `RailAgentProvider`) y este botón se quita para no estar dos veces. En
 * pantalla chica tampoco sale: Clipper tiene su pestaña abajo.
 */
export function AgentButton({ onOpen }: { onOpen: () => void }) {
  const t = useAppT();
  const inRail = useRailVisible();
  const isCompact = useCompactViewport();
  if (inRail || isCompact) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full transition hover:bg-transparent hover:brightness-110 active:scale-95" aria-label={t("agent.name")} onClick={onOpen} data-testid="agent-open">
          <ClipperOrb bare size={ORB_SIZE} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t("agent.name")}</TooltipContent>
    </Tooltip>
  );
}
