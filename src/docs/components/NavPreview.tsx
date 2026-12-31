import { createPortal } from "react-dom";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { useLocalizer } from "@/i18n";
import { PLATFORM_LABEL, platformOf } from "../componentFilter";
import { routeFromNavId } from "../docsNavigation";
import { useNavHover } from "../hooks/useNavHover";
import { LivePreview } from "../pages/dos/LivePreview";
import { findEntry, findGroup, type DocEntry } from "../registry";

const CARD_WIDTH = 340;
/** Salva el borde del menú: la fila acaba unos píxeles antes que el panel. */
const GAP = 34;
const EDGE = 16;
const STAGE_HEIGHT = 200;
const STAGE_PAD = 16;

/** El componente que hay detrás de un ítem del menú; las guías, los fundamentos y las familias no tienen pieza que enseñar. */
function entryFromNavId(id: string): DocEntry | undefined {
  const route = routeFromNavId(id);
  return route.kind === "component" ? findEntry(route.id) : undefined;
}

const hasPreview = (id: string): boolean => entryFromNavId(id) !== undefined;

/**
 * La vista previa del menú: al pasar por un componente (o llegar a él con Tab) sale a su lado la
 * pieza de verdad en miniatura, con su familia y para qué sirve. Es una sola tarjeta que cambia de
 * ítem, no una por fila. Para un lector de pantalla no existe: no dice nada que no esté en la ficha.
 */
export function NavPreview() {
  const tr = useLocalizer();
  const { hover, close } = useNavHover(hasPreview);
  const entry = hover ? entryFromNavId(hover.id) : undefined;
  if (!hover || !entry) return null;
  // Con el menú recogido sus filas siguen montadas fuera de la pantalla, y Tab puede llegar a ellas.
  if (hover.rect.left < 0) return null;
  // Sin sitio a la derecha taparía el propio menú.
  if (window.innerWidth - hover.rect.right < CARD_WIDTH + GAP + EDGE) return null;

  const group = findGroup(entry.group);
  const { left, top, width, height } = hover.rect;
  return createPortal(
    <HoverCard open onOpenChange={(open) => !open && close()}>
      <HoverCardTrigger asChild>
        <span aria-hidden className="pointer-events-none fixed" style={{ left, top, width, height }} />
      </HoverCardTrigger>
      <HoverCardContent
        aria-hidden
        side="right"
        align="start"
        sideOffset={GAP}
        updatePositionStrategy="always"
        className="pointer-events-none gap-0 overflow-hidden rounded-2xl p-2"
        style={{ width: CARD_WIDTH }}
      >
        <div
          className="relative shrink-0 overflow-hidden rounded-xl bg-muted/80 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]"
          style={{ height: STAGE_HEIGHT }}
        >
          <LivePreview key={entry.id} entry={entry} maxHeight={STAGE_HEIGHT - STAGE_PAD * 2} className="absolute inset-0 p-4" />
        </div>
        <div className="px-2 pb-1.5 pt-3">
          <p className="truncate text-xs text-text-muted">
            <span className="font-semibold text-text-primary">{entry.name}</span>
            {group && ` · ${tr(group.label)}`}
            {` · ${tr(PLATFORM_LABEL[platformOf(entry.id)])}`}
          </p>
          <p className="mt-1 line-clamp-3 text-sm leading-snug text-text-secondary">{tr(entry.description)}</p>
        </div>
      </HoverCardContent>
    </HoverCard>,
    document.body
  );
}
