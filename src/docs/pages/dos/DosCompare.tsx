import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import "./dos.css";

/**
 * «Haz y evita» como en el comparador de playground-ux: un caso a la vez, en grande. Se ve primero
 * el error y, al rato de verlo (o al elegir «Haz»), la versión buena entra encima de izquierda a
 * derecha con una línea en el borde. Las dos explicaciones están siempre a la vista: al señalarlas
 * con el ratón o tocarlas, la escena cambia a ese lado. Quien ya eligió manda: no cambia sola.
 */
export interface DosCase {
  title: string;
  good: { node: React.ReactNode; note: string };
  bad: { node: React.ReactNode; note: string };
}

type Side = "bad" | "good";

/** Lo que se deja mirar el error antes de que entre la versión buena. */
const LOOK_AT_ERROR_MS = 1100;
/** Lo que dura la cortina (igual que en `dos.css`). */
const WIPE_MS = 800;

const SIDES = [
  { side: "bad", label: "Evita", icon: "close", tone: "text-destructive" },
  { side: "good", label: "Haz", icon: "check", tone: "text-success" },
] as const;

function Case({ item }: { item: DosCase }) {
  const scene = React.useRef<HTMLDivElement>(null);
  const [side, setSide] = React.useState<Side>("bad");
  const [chosen, setChosen] = React.useState(false);
  const [moving, setMoving] = React.useState(false);

  // Al verse por primera vez, deja mirar el error un momento y pasa a la versión buena.
  React.useEffect(() => {
    const node = scene.current;
    if (chosen || !node || typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          setMoving(true);
          setSide("good");
          setChosen(true);
        }, LOOK_AT_ERROR_MS);
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [chosen]);

  React.useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setMoving(false), WIPE_MS);
    return () => window.clearTimeout(timer);
  }, [moving, side]);

  const show = (next: Side) => {
    if (next !== side) setMoving(true);
    setSide(next);
    setChosen(true);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Los ejemplos van quietos: son para mirarlos, y el de «Evita» no debe poder usarse. */}
      <div ref={scene} inert data-side={side} data-moving={moving || undefined} className="dos-compare">
        <div className="dos-compare-layer dos-compare-bad">
          <div className="dos-compare-view">{item.bad.node}</div>
        </div>
        <div className="dos-compare-layer dos-compare-good">
          <div className="dos-compare-view">{item.good.node}</div>
        </div>
        <div aria-hidden className="dos-compare-line" />
      </div>
      <div role="group" aria-label="Qué ejemplo se ve" className="flex flex-col gap-2 sm:flex-row">
        {SIDES.map((option) => (
          <button
            key={option.side}
            type="button"
            aria-pressed={side === option.side}
            onClick={() => show(option.side)}
            onPointerEnter={(event) => event.pointerType === "mouse" && show(option.side)}
            className={cn(
              "flex flex-1 items-start gap-2.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              side === option.side ? "border-border/60 bg-card" : "border-transparent hover:bg-muted/40"
            )}
          >
            <ThemaIcon name={option.icon} className={cn("mt-0.5 size-5 shrink-0", option.tone)} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-semibold text-text-primary">{option.label}</span>
              <span className="text-sm text-text-secondary">{option.side === "good" ? item.good.note : item.bad.note}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function DosCompare({ cases }: { cases: readonly DosCase[] }) {
  const [index, setIndex] = React.useState(0);
  const item = cases[index] ?? cases[0];
  if (!item) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-base font-semibold text-text-primary">{item.title}</p>
        {cases.length > 1 && (
          <div className="flex items-center gap-1">
            <Button size="icon-sm" variant="ghost" aria-label="Caso anterior" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ThemaIcon name="chevronLeft" />
            </Button>
            <span className="min-w-[5.5rem] text-center text-sm tabular-nums text-text-muted" aria-live="polite">
              Caso {index + 1} de {cases.length}
            </span>
            <Button size="icon-sm" variant="ghost" aria-label="Caso siguiente" disabled={index === cases.length - 1} onClick={() => setIndex(index + 1)}>
              <ThemaIcon name="chevronRight" />
            </Button>
          </div>
        )}
      </div>
      {/* Una clave por caso: al cambiar, vuelve a empezar por el error. */}
      <Case key={item.title} item={item} />
    </div>
  );
}
