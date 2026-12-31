import * as React from "react";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { toneChip, type Tone } from "@/lib/tone";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /**
   * Un número que cuelga de la pestaña — cuántas descargas se están
   * preparando, cuántos elementos esperan ahí dentro. Se omite cuando es 0:
   * un cero en un contador es ruido, no información.
   */
  badge?: number;
  /**
   * De qué color va el contador. Por defecto es sólido en azul de marca —un
   * contador es una cantidad, no un estado—, pero una tira cuyas pestañas
   * *son* estados (lo que falta alinear, lo que Thema rechaza, lo que ya
   * puede cargar) lee mejor si cada número lleva el tono de su pestaña, con
   * el mismo tratamiento que cualquier otro badge de estado del sistema:
   * fondo claro, texto del color, nunca un relleno sólido.
   */
  badgeTone?: Tone;
  /**
   * Cuántos hay dentro, apagado junto al nombre: una cantidad, no un aviso (para avisar está
   * `badge`). Con `hideEmpty`, una pestaña en 0 no sale.
   */
  count?: number;
}

interface ThemaTabsProps {
  tabs: TabItem[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  className?: string;
  /**
   * Which of the two tiers this strip belongs to.
   *
   * `page` switches what the whole screen is showing — the home's two
   * dashboards, a measurement's five readings. It gets the filled pill, the
   * one treatment in the app loud enough to survive sitting alone above a
   * full page of content.
   *
   * `view` switches a panel inside the page and is the default. It inherits
   * the sidebar's own segmented control: recessed track, raised surface on
   * the active segment, label in the accent. Same shape the "Workspace /
   * Agente IA" switch uses two columns to the left.
   */
  variant?: "view" | "page";
  /**
   * Sizes the strip to its labels instead of stretching it across the row.
   * With six tabs, splitting the full width reads as a nav bar; with two it
   * reads as two oversized buttons, so a short set sits compact on the left.
   * Si no cabe (un teléfono), la tira se desplaza por dentro y no empuja la página.
   */
  fitContent?: boolean;
  /**
   * Esconde las pestañas con `count` en 0 —las que no traen nada— y la tira entera si queda una
   * sola: no hay nada entre qué elegir. Para el detalle de una cifra, donde a veces falta un grupo.
   */
  hideEmpty?: boolean;
  /** Deja que la tira se desplace de lado en vez de apretar los nombres. Para cajones angostos. */
  scrollable?: boolean;
}

/** Cuánto se desvanece el borde por el que sigue la tira. */
const EDGE_FADE = "1.5rem";
/** Menos de esto es redondeo del navegador, no una pestaña escondida. */
const EDGE_TOLERANCE = 2;

interface HiddenEdges {
  start: boolean;
  end: boolean;
}

/** Por qué lados quedan pestañas fuera de la vista: sin esa pista, una tira que se desliza parece completa. */
function useHiddenEdges(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean): HiddenEdges {
  const [edges, setEdges] = React.useState<HiddenEdges>({ start: false, end: false });
  React.useEffect(() => {
    const strip = ref.current;
    if (!enabled || !strip) return;
    const measure = () => {
      const start = strip.scrollLeft > EDGE_TOLERANCE;
      const end = strip.scrollWidth - strip.clientWidth - strip.scrollLeft > EDGE_TOLERANCE;
      setEdges((current) => (current.start === start && current.end === end ? current : { start, end }));
    };
    measure();
    strip.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(strip);
    if (strip.firstElementChild) observer?.observe(strip.firstElementChild);
    return () => {
      strip.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [ref, enabled]);
  return enabled ? edges : { start: false, end: false };
}

function edgeMask({ start, end }: HiddenEdges): React.CSSProperties | undefined {
  if (!start && !end) return undefined;
  const maskImage = `linear-gradient(to right, ${start ? "transparent" : "black"}, black ${EDGE_FADE}, black calc(100% - ${EDGE_FADE}), ${end ? "transparent" : "black"})`;
  return { maskImage, WebkitMaskImage: maskImage };
}

/**
 * Thema TABS
 *
 * The two tiers above are the only two tab treatments in the app. Everything
 * that switches a view builds on `ui/tabs`, so a strip declared here and a
 * strip declared inline in a results panel come out identical.
 */
export const ThemaTabs: React.FC<ThemaTabsProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  className,
  variant = "view",
  fitContent = false,
  hideEmpty = false,
  scrollable: scrollableProp = false,
}) => {
  const compact = useCompactViewport();
  const stripRef = React.useRef<HTMLDivElement>(null);
  // Se reparten el ancho por igual mientras quepan; ninguna baja de lo que mide su nombre (dos nombres
  // se montarían) y, si no caben, la tira se desliza. En pantalla chica, además, van más apretadas.
  const scrollable = scrollableProp || (compact && !fitContent);
  // La elegida siempre a la vista. Se mueve la tira y no la página, que es lo que haría `scrollIntoView`.
  React.useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[data-state="active"]');
    if (!strip || !active || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.clientWidth) / 2;
  }, [activeTabId]);
  const shown = hideEmpty ? tabs.filter((tab) => tab.count !== 0) : tabs;
  const isHidden = hideEmpty && shown.length < 2;
  const edges = useHiddenEdges(stripRef, !isHidden);
  if (isHidden) return null;
  return (
    <Tabs ref={stripRef} value={activeTabId} onValueChange={onTabChange} className={cn("mb-section w-full overflow-x-auto [scrollbar-width:none]", className)} style={edgeMask(edges)} data-hidden-start={edges.start || undefined} data-hidden-end={edges.end || undefined}>
      <TabsList
        variant={variant}
        // La tira recorta la zona de toque invisible de sus pestañas: con el dedo crece de verdad.
        className={cn("pointer-coarse:h-11", fitContent && !scrollable ? "w-auto" : "w-full min-w-max")}
      >
        {shown.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id} aria-controls={undefined /* la tira no lleva panel propio: no hay a qué apuntar */} className={cn(fitContent ? "px-5" : "flex-1", scrollable && "flex-1 gap-1.5 px-2 sm:px-3")}>
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && <span className={cn("text-xs font-normal tabular-nums", variant === "page" ? "opacity-70" : "text-text-muted")}>{tab.count}</span>}
            {tab.badge !== undefined && tab.badge > 0 && (
              <span
                style={variant === "page" || !tab.badgeTone ? undefined : toneChip(tab.badgeTone)}
                className={cn(
                  "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-caption font-bold tabular-nums",
                  variant === "page"
                    ? "bg-primary-foreground/25 text-primary-foreground"
                    : !tab.badgeTone && "bg-primary text-primary-foreground"
                )}
              >
                {tab.badge}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};
