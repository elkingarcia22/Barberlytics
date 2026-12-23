import * as React from "react";
import { motion, useAnimationControls } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { HAPTICS } from "@/lib/haptics/haptics";
import { cn } from "@/lib/utils";
import { RuleText } from "../../components/RuleText";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { FingerTrace } from "./FingerTrace";
import { GESTURES, type Gesture } from "./gesturesData";
import { MOMENT_LABEL } from "./hapticsData";
import { GESTURE_SCENES } from "./scenes";
import { StageContext, type StageApi } from "./scenes/stageContext";

const BUZZ_MS = 500;

/** Los gestos en una lista; el elegido se enseña solo, con un objeto y un dedo, hasta que lo haces tú. */
export function GestureGallery() {
  const [id, setId] = React.useState(GESTURES[2].id);
  const gesture = GESTURES.find((item) => item.id === id) ?? GESTURES[0];
  return (
    <GlowCard className="grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <div role="group" aria-label="Gestos" className="flex min-w-0 gap-1 overflow-x-auto p-2.5 max-lg:border-b max-lg:border-border/50 lg:flex-col lg:justify-between lg:border-r lg:border-border/50">
        {GESTURES.map((item) => {
          const selected = item.id === id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setId(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-2xl pr-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                selected ? "bg-primary/15 text-primary" : "text-text-secondary hover:bg-muted hover:text-text-primary"
              )}
            >
              <FingerTrace trace={item.trace} active={selected} />
              {item.name}
            </button>
          );
        })}
      </div>
      <GestureStage key={gesture.id} gesture={gesture} />
    </GlowCard>
  );
}

function GestureStage({ gesture }: { gesture: Gesture }) {
  const Scene = GESTURE_SCENES[gesture.id];
  const reduced = useReducedMotion();
  const [isDemo, setIsDemo] = React.useState(!reduced);
  const [live, setLive] = React.useState<{ text: string; fact?: string }>({ text: gesture.tryIt });
  const [isBuzzing, setIsBuzzing] = React.useState(false);
  const shake = useAnimationControls();
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const moment = gesture.haptic?.moment;

  const say = React.useCallback((text: string, fact?: string) => setLive((prev) => (prev.text === text && prev.fact === fact ? prev : { text, fact })), []);
  const buzz = React.useCallback(() => {
    window.clearTimeout(timer.current);
    setIsBuzzing(true);
    timer.current = window.setTimeout(() => setIsBuzzing(false), BUZZ_MS);
    if (!reduced) void shake.start({ x: [0, -2, 2, -1, 0], transition: { duration: 0.16 } });
    // La muestra no vibra: solo lo que hace la persona.
    if (moment && !isDemo && "vibrate" in navigator) navigator.vibrate([...HAPTICS[moment].web]);
  }, [isDemo, moment, reduced, shake]);
  const takeOver = React.useCallback(() => setIsDemo(false), []);
  const api = React.useMemo<StageApi>(() => ({ isDemo, takeOver, say, buzz }), [isDemo, takeOver, say, buzz]);

  return (
    <div className="flex min-w-0 flex-col">
      <div className="relative flex h-[420px] flex-col overflow-hidden bg-surface-subtle bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]">
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.14),transparent_60%)]" />
        <div className="relative flex items-center justify-between gap-3 p-4">
          <span className="rounded-full border border-border bg-popover px-3 py-1.5 text-xs font-semibold text-text-secondary">{isDemo ? "Así se hace. Tócalo y sigues tú" : "Ahora tú"}</span>
          <button type="button" onClick={() => setIsDemo(!isDemo)} className="flex items-center gap-1.5 rounded-full border border-border bg-popover px-3 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ThemaIcon name={isDemo ? "pause" : "refresh"} className="size-3.5" />
            {isDemo ? "Pausar" : "Ver cómo se hace"}
          </button>
        </div>
        <motion.div animate={shake} className="relative grid min-h-0 flex-1 place-items-center">
          <StageContext.Provider value={api}>
            <Scene />
          </StageContext.Provider>
        </motion.div>
        <div className="relative flex min-h-16 items-center justify-center gap-2 px-4 pb-4">
          <p aria-live={isDemo ? "off" : "polite"} className="rounded-full bg-foreground px-4 py-2 text-center text-sm font-semibold tabular-nums text-background">
            {live.text}
          </p>
          {moment && (
            <span className={cn("flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold transition-[color,background-color,border-color,transform] duration-200", isBuzzing ? "scale-105 border-primary bg-primary text-primary-foreground" : "border-border bg-popover text-text-muted")}>
              <ThemaIcon name="audioWave" size="sm" tone={isBuzzing ? "inverse" : undefined} />
              <span className={cn(!isBuzzing && "max-sm:sr-only")}>Vibra</span>
            </span>
          )}
        </div>
      </div>
      <GestureNotes gesture={gesture} reached={live.fact} />
    </div>
  );
}

function GestureNotes({ gesture, reached }: { gesture: Gesture; reached?: string }) {
  return (
    <div className="flex flex-1 flex-col gap-5 border-t border-border/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-heading text-2xl font-bold text-text-primary">{gesture.name}</h3>
        <a href={routeToHash({ kind: "component", id: gesture.piece.id })} className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Ver ficha de {gesture.piece.name}
          <ThemaIcon name="arrowRight" className="size-4" />
        </a>
        <p className="w-full text-[15px] leading-relaxed text-text-secondary">
          {gesture.finger} {gesture.result}
        </p>
      </div>
      <dl className="flex flex-wrap gap-2">
        {gesture.facts.map((fact) => (
          <div key={fact.label} className={cn("flex-1 basis-32 rounded-2xl border px-3.5 py-2.5 transition-colors duration-300", reached === fact.label ? "border-primary/60 bg-primary/15" : "border-border/60")}>
            <dt className="text-xs text-text-secondary">{fact.label}</dt>
            <dd className={cn("mt-0.5 font-heading text-lg font-bold tabular-nums transition-colors", reached === fact.label ? "text-primary" : "text-text-primary")}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="grid gap-x-6 gap-y-3 text-sm leading-relaxed text-text-secondary sm:grid-cols-3">
        <Line icon="audioWave" title="Vibra">
          {gesture.haptic ? `«${MOMENT_LABEL[gesture.haptic.moment]}» ${gesture.haptic.when}.` : "Nada: el cambio ya se ve."}
        </Line>
        <Line icon="check" title="Sin el gesto">
          <RuleText text={gesture.alternative} />
        </Line>
        <Line icon="globe" title="En la web">
          <RuleText text={gesture.web} />
        </Line>
      </ul>
    </div>
  );
}

function Line({ icon, title, children }: { icon: React.ComponentProps<typeof ThemaIcon>["name"]; title: string; children: React.ReactNode }) {
  return (
    <li className="min-w-0">
      <span className="flex items-center gap-2 font-semibold text-text-primary">
        <ThemaIcon name={icon} className="size-4 shrink-0 text-primary" />
        {title}
      </span>
      <span className="mt-1 block">{children}</span>
    </li>
  );
}
