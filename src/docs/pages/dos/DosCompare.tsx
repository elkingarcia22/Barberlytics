import * as React from "react";
import { ThemaIcon } from "@/icons";
import { PaginationShell } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FitToBox } from "../../components/FitToBox";
import "./dos.css";
import { RuleText } from "../../components/RuleText";

/**
 * «Haz y evita» como en el comparador de playground-ux: un caso a la vez, en grande. Se ve primero
 * el error; la versión buena entra encima de izquierda a derecha con una línea en el borde. Se
 * dispara de dos formas, las dos a la vista: el botón «Ver cómo se hace» de la escena, o
 * arrastrando la línea (su manija; también con las flechas del teclado). Debajo, las dos
 * explicaciones como texto, marcada la que se está viendo.
 */
export interface DosCase {
  title: string;
  good: { node: React.ReactNode; note: string };
  bad: { node: React.ReactNode; note: string };
}

/** Cuánto mueve la línea una flecha del teclado (en % del ancho). */
const KEY_STEP = 10;

const SIDES = [
  { side: "bad", label: "Evita", icon: "close", tone: "text-destructive" },
  { side: "good", label: "Haz", icon: "check", tone: "text-success" },
] as const;

const clamp = (value: number) => Math.min(100, Math.max(0, value));

function Case({ item }: { item: DosCase }) {
  const scene = React.useRef<HTMLDivElement>(null);
  /** Cuánto se ve de la versión buena, de 0 (solo el error) a 100 (solo la buena). */
  const [reveal, setReveal] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const showingGood = reveal >= 50;

  const moveTo = (clientX: number) => {
    const box = scene.current?.getBoundingClientRect();
    if (!box?.width) return;
    setReveal(clamp(((clientX - box.left) / box.width) * 100));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    moveTo(event.clientX);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowLeft: reveal - KEY_STEP, ArrowRight: reveal + KEY_STEP, Home: 0, End: 100 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    setReveal(clamp(keys[event.key]));
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={scene}
        data-dragging={dragging || undefined}
        className="dos-compare"
        style={{ "--reveal": `${reveal}%` } as React.CSSProperties}
      >
        {/* Los ejemplos van quietos: son para mirarlos, y el de «Evita» no debe poder usarse.
            Si no caben, se encogen enteros (FitToBox) en vez de cortarse por el borde. */}
        <div inert className="dos-compare-layer dos-compare-bad">
          <div className="dos-compare-view"><FitToBox>{item.bad.node}</FitToBox></div>
        </div>
        <div inert className="dos-compare-layer dos-compare-good">
          <div className="dos-compare-view"><FitToBox>{item.good.node}</FitToBox></div>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Línea entre el error y cómo se hace"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(reveal)}
          aria-valuetext={showingGood ? "Se ve cómo se hace" : "Se ve el error"}
          onPointerDown={onPointerDown}
          onPointerMove={(event) => dragging && moveTo(event.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={onKeyDown}
          className="dos-compare-line"
        >
          <span aria-hidden className="dos-compare-handle">
            <ThemaIcon name="chevronLeft" className="size-3.5" />
            <ThemaIcon name="chevronRight" className="size-3.5" />
          </span>
        </div>
        <Button
          size="sm"
          variant={showingGood ? "outline" : "default"}
          onClick={() => setReveal(showingGood ? 0 : 100)}
          className="absolute bottom-4 right-4 z-[2]"
        >
          {showingGood ? <ThemaIcon name="arrowLeft" /> : null}
          {showingGood ? "Ver el error" : "Ver cómo se hace"}
          {showingGood ? null : <ThemaIcon name="arrowRight" />}
        </Button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {SIDES.map((option) => {
          const active = (option.side === "good") === showingGood;
          return (
            <div
              key={option.side}
              className={cn(
                "flex items-start gap-2.5 rounded-2xl border p-4 transition-colors",
                active ? "border-border/60 bg-card" : "border-transparent opacity-60"
              )}
            >
              <ThemaIcon name={option.icon} className={cn("mt-0.5 size-5 shrink-0", option.tone)} />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-semibold text-text-primary">{option.label}</span>
                <span className="text-sm text-text-secondary"><RuleText text={option.side === "good" ? item.good.note : item.bad.note} /></span>
              </span>
            </div>
          );
        })}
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
        <p className="text-base font-semibold text-text-primary"><RuleText text={item.title} /></p>
        {cases.length > 1 && (
          <PaginationShell page={index + 1} pageCount={cases.length} onPageChange={(page) => setIndex(page - 1)} showSummary={false} className="py-0" />
        )}
      </div>
      {/* Una clave por caso: al cambiar, vuelve a empezar por el error. */}
      <Case key={item.title} item={item} />
    </div>
  );
}
