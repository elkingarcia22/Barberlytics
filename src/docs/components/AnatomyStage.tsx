import * as React from "react";
import { cn } from "@/lib/utils";
import { FitOverflow } from "./FitToBox";
import { RuleText } from "./RuleText";
import { AnatomyActiveContext } from "./anatomyActive";

/**
 * La anatomía que se recorre: al elegir una parte en la lista, la pieza se oscurece entera menos esa
 * parte, y su número crece. Empieza en la 1.
 *
 * No hace falta tocar cada ficha: los números que ya pinta (`AnatomyPin`, `Pin`, `Mark`…) se
 * reconocen solos (un círculo `bg-primary` con un número dentro). La parte que se destaca es la caja
 * que contiene al número; si esa caja es casi toda la pieza, se destaca un círculo alrededor del
 * número. Cuando eso no basta, la ficha marca la parte con `data-anatomy-part="2"` o da un selector
 * en `anatomy.parts`, y si la pieza no lleva números, el escenario los pone.
 */

/** Holgura alrededor de la parte destacada, en px. */
const SPOT_PAD = 6;
/** Radio del círculo cuando la parte no tiene caja propia. */
const SPOT_RADIUS = 44;
/** Si la caja del número ocupa más que esto de la pieza, no es «la parte»: es la pieza entera. */
const MAX_PART_SHARE = 0.6;
const PIN_TEXT = /^\d{1,2}$/;
/** Lo que se aparta del borde un número puesto por el escenario, para que no se corte. */
const AUTO_PIN_INSET = 12;

interface Spot {
  x: number;
  y: number;
  width: number;
  height: number;
  round: boolean;
}

/** Los números de la pieza, por parte. */
function findPins(root: HTMLElement): Map<number, HTMLElement[]> {
  const pins = new Map<number, HTMLElement[]>();
  const candidates = root.querySelectorAll<HTMLElement>("[data-anatomy-pin], span.rounded-full.bg-primary");
  candidates.forEach((element) => {
    const text = element.textContent?.trim() ?? "";
    if (!PIN_TEXT.test(text)) return;
    const n = Number(text);
    pins.set(n, [...(pins.get(n) ?? []), element]);
  });
  return pins;
}

function rectOf(element: Element, origin: DOMRect): Spot {
  const rect = element.getBoundingClientRect();
  return { x: rect.left - origin.left, y: rect.top - origin.top, width: rect.width, height: rect.height, round: false };
}

function union(spots: Spot[]): Spot {
  const left = Math.min(...spots.map((spot) => spot.x));
  const top = Math.min(...spots.map((spot) => spot.y));
  const right = Math.max(...spots.map((spot) => spot.x + spot.width));
  const bottom = Math.max(...spots.map((spot) => spot.y + spot.height));
  return { x: left, y: top, width: right - left, height: bottom - top, round: spots.length === 1 && spots[0].round };
}

/** Dónde está la parte `n`: la marcada a mano, la del selector o la caja de su número. */
function locatePart(content: HTMLElement, n: number, pins: HTMLElement[], selector: string | undefined, origin: DOMRect): Spot | null {
  const marked = content.querySelectorAll(`[data-anatomy-part~="${n}"]`);
  if (marked.length > 0) return union([...marked].map((element) => rectOf(element, origin)));
  if (selector) {
    const found = content.querySelector(selector);
    if (found) return rectOf(found, origin);
  }
  if (pins.length === 0) return null;
  const contentRect = content.getBoundingClientRect();
  const contentArea = Math.max(contentRect.width * contentRect.height, 1);
  const spots = pins.map((pin) => {
    const box = pin.parentElement;
    const boxRect = box?.getBoundingClientRect();
    if (box && boxRect && boxRect.width * boxRect.height < contentArea * MAX_PART_SHARE && box !== content) return rectOf(box, origin);
    const pinRect = rectOf(pin, origin);
    const cx = pinRect.x + pinRect.width / 2;
    const cy = pinRect.y + pinRect.height / 2;
    return { x: cx - SPOT_RADIUS, y: cy - SPOT_RADIUS, width: SPOT_RADIUS * 2, height: SPOT_RADIUS * 2, round: true };
  });
  return union(spots);
}

/** Cuánto puede apartarse un número de la parte que la ficha marcó para seguir siendo su número. */
const PIN_REACH = 28;

function near(pin: Spot, part: Spot): boolean {
  return (
    pin.x + pin.width >= part.x - PIN_REACH &&
    pin.x <= part.x + part.width + PIN_REACH &&
    pin.y + pin.height >= part.y - PIN_REACH &&
    pin.y <= part.y + part.height + PIN_REACH
  );
}

/**
 * Un círculo con un número puede ser contenido de la pieza (el paso 3 de un Stepper, un contador). Si la
 * ficha marcó dónde está la parte N, solo cuenta como su número el que esté junto a ella.
 */
function keepRealPins(pins: Map<number, HTMLElement[]>, content: HTMLElement, count: number, parts: readonly (string | null)[] | undefined, origin: DOMRect): Map<number, HTMLElement[]> {
  const kept = new Map<number, HTMLElement[]>();
  pins.forEach((list, n) => {
    if (n > count) return;
    const part = locatePart(content, n, [], parts?.[n - 1] ?? undefined, origin);
    const real = part ? list.filter((pin) => near(rectOf(pin, origin), part)) : list;
    if (real.length > 0) kept.set(n, real);
  });
  return kept;
}

/** Lo mínimo entre dos números puestos por el escenario, para que ninguno tape al otro. */
const AUTO_PIN_GAP = 21;

interface PinPosition {
  left: number;
  top: number;
}

/** La esquina de arriba a la derecha de cada parte; si ya hay un número ahí, se corre a la izquierda. */
function placePins(spots: readonly (Spot | null)[], width: number): (PinPosition | null)[] {
  return spots.reduce<(PinPosition | null)[]>((placed, spot) => {
    if (!spot) return [...placed, null];
    const top = Math.max(spot.y, AUTO_PIN_INSET);
    let left = Math.min(spot.x + spot.width, width - AUTO_PIN_INSET);
    const isTaken = () => placed.some((pin) => pin && Math.hypot(pin.left - left, pin.top - top) < AUTO_PIN_GAP);
    while (isTaken() && left - AUTO_PIN_GAP > AUTO_PIN_INSET) left -= AUTO_PIN_GAP;
    return [...placed, { left, top }];
  }, []);
}

/** Los números que pone el escenario en las partes marcadas de una pieza que no trae los suyos. */
function AutoPins({ spots, active, bounds }: { spots: (Spot | null)[]; active: number; bounds: { width: number; height: number } }) {
  return (
    <>
      {placePins(spots, bounds.width).map((pin, index) =>
        pin ? (
          <span
            key={index}
            aria-hidden="true"
            data-anatomy-pin=""
            data-anatomy-state={index === active ? "on" : "off"}
            className="pointer-events-none absolute z-raised flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card ring-2 ring-background"
            style={pin}
          >
            {index + 1}
          </span>
        ) : null
      )}
    </>
  );
}

/** Dónde está la parte (desde 0) en la ventana, para una pieza que no vive en esta página. */
type LocatePart = (index: number) => DOMRect | null;

interface SpotlightState {
  spot: Spot | null;
  autoSpots: (Spot | null)[];
  bounds: { width: number; height: number };
}

function useSpotlight(
  stageRef: React.RefObject<HTMLDivElement | null>,
  contentRef: React.RefObject<HTMLDivElement | null>,
  active: number,
  count: number,
  parts: readonly (string | null)[] | undefined,
  locate: LocatePart | undefined
): SpotlightState {
  const [state, setState] = React.useState<SpotlightState>({ spot: null, autoSpots: [], bounds: { width: 0, height: 0 } });

  const measure = React.useCallback(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;
    const origin = stage.getBoundingClientRect();
    if (locate) {
      const spots = Array.from({ length: count }, (_, index) => {
        const box = locate(index);
        return box && { x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height, round: false };
      });
      setState({ spot: spots[active] ?? null, autoSpots: spots, bounds: { width: origin.width, height: origin.height } });
      return;
    }
    const pins = keepRealPins(findPins(content), content, count, parts, origin);
    pins.forEach((list, n) => list.forEach((pin) => pin.setAttribute("data-anatomy-state", n === active + 1 ? "on" : "off")));
    // Las partes sin número propio lo reciben del escenario, si la ficha dice dónde están.
    const autoSpots = Array.from({ length: count }, (_, index) =>
      pins.has(index + 1) ? null : locatePart(content, index + 1, [], parts?.[index] ?? undefined, origin)
    );
    setState({
      spot: locatePart(content, active + 1, pins.get(active + 1) ?? [], parts?.[active] ?? undefined, origin),
      autoSpots,
      bounds: { width: origin.width, height: origin.height },
    });
  }, [stageRef, contentRef, active, count, parts, locate]);

  React.useLayoutEffect(() => {
    measure();
    // Algunas piezas entran con animación o cargan su letra: se mide otra vez cuando ya están quietas.
    const late = window.setTimeout(measure, 450);
    const stage = stageRef.current;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (stage && observer) observer.observe(stage);
    return () => {
      window.clearTimeout(late);
      observer?.disconnect();
    };
  }, [measure, stageRef]);

  return state;
}

interface AnatomyStageProps {
  render: () => React.ReactNode;
  marks: string[];
  parts?: readonly (string | null)[];
  locate?: LocatePart;
}

export function AnatomyStage({ render, marks, parts, locate }: AnatomyStageProps) {
  const [active, setActive] = React.useState(0);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLOListElement>(null);
  const { spot, autoSpots, bounds } = useSpotlight(stageRef, contentRef, active, marks.length, parts, locate);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (active + step + marks.length) % marks.length;
    setActive(next);
    listRef.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <div
        ref={stageRef}
        className={cn(
          "relative flex min-h-[220px] min-w-0 items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-muted/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-8 [background-size:18px_18px] max-sm:p-5",
          "[&_[data-anatomy-state]]:transition-[opacity,scale] [&_[data-anatomy-state]]:duration-300 [&_[data-anatomy-state]]:ease-out-expo motion-reduce:[&_[data-anatomy-state]]:transition-none",
          "[&_[data-anatomy-state=off]]:opacity-30 [&_[data-anatomy-state=on]]:[scale:1.3]"
        )}
      >
        <AnatomyActiveContext.Provider value={active}>
          <div ref={contentRef} className="relative flex w-full min-w-0 items-center justify-center">
            <FitOverflow>{render()}</FitOverflow>
          </div>
        </AnatomyActiveContext.Provider>
        <AutoPins spots={autoSpots} active={active} bounds={bounds} />
        {spot && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-0 top-0 outline outline-2 outline-offset-0 outline-primary/80 transition-[transform,width,height,border-radius] duration-500 ease-out-expo motion-reduce:transition-none",
              spot.round ? "rounded-full" : "rounded-xl"
            )}
            style={{
              width: spot.width + SPOT_PAD * 2,
              height: spot.height + SPOT_PAD * 2,
              transform: `translate(${spot.x - SPOT_PAD}px, ${spot.y - SPOT_PAD}px)`,
              boxShadow: "0 0 0 200vmax hsl(var(--background) / 0.62)",
            }}
          />
        )}
      </div>
      <ol ref={listRef} className="space-y-1" aria-label="Partes" onKeyDown={onKeyDown}>
        {marks.map((mark, index) => {
          const on = index === active;
          return (
            <li key={mark} className="dos-rise" style={{ "--i": index } as React.CSSProperties}>
              <button
                type="button"
                aria-pressed={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition-[background-color,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "bg-primary/10" : "opacity-60 hover:opacity-100"
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors duration-300",
                    on ? "border-primary bg-primary text-primary-foreground" : "border-primary/50 text-primary"
                  )}
                >
                  {index + 1}
                </span>
                <span className={cn("pt-1 text-[15px]", on ? "text-text-primary" : "text-text-secondary")}>
                  <RuleText text={mark} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
