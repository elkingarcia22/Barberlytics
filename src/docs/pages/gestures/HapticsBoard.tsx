import * as React from "react";
import { ThemaIcon } from "@/icons";
import { HAPTICS } from "@/lib/haptics/haptics";
import { cn } from "@/lib/utils";
import { HAPTIC_SCENES, MOMENT_LABEL, patternSegments, type HapticScene } from "./hapticsData";

/** Lo que mide la pista entera: el patrón más largo (error, 210 ms) con aire. */
const TRACK_MS = 240;
const SHOWN_MS = 1400;

/** Los seis momentos: tocar uno enseña lo que se ve y, en un Android, lo hace vibrar. */
export function HapticsBoard() {
  const [playing, setPlaying] = React.useState<{ moment: string; run: number } | null>(null);
  const canVibrate = typeof navigator !== "undefined" && "vibrate" in navigator && window.matchMedia?.("(pointer: coarse)").matches;

  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setPlaying(null), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [playing]);

  const play = (scene: HapticScene) => {
    if (canVibrate) navigator.vibrate([...HAPTICS[scene.moment].web]);
    setPlaying((prev) => ({ moment: scene.moment, run: (prev?.run ?? 0) + 1 }));
  };

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {HAPTIC_SCENES.map((scene) => {
          const isPlaying = playing?.moment === scene.moment;
          return (
            <li key={scene.moment}>
              <button
                type="button"
                onClick={() => play(scene)}
                className={cn(
                  "flex h-full w-full flex-col gap-4 rounded-3xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isPlaying ? "border-primary/60 bg-primary/10" : "border-border/60 bg-card/70 hover:border-border-strong"
                )}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="font-heading text-xl font-bold text-text-primary">{MOMENT_LABEL[scene.moment]}</span>
                  <code className="font-mono text-[11px] text-text-muted">{`haptic("${scene.moment}")`}</code>
                </span>
                <span
                  key={isPlaying ? playing.run : "still"}
                  className={cn("flex items-center gap-2 self-start rounded-full border border-border/60 bg-background px-3 py-1.5 text-sm font-medium text-text-primary", isPlaying && "dos-pop motion-reduce:animate-none")}
                >
                  <ThemaIcon name={scene.icon} className="size-4 text-primary" />
                  {scene.screen}
                </span>
                <Wave scene={scene} active={isPlaying} />
                <span className="flex flex-col gap-1.5 text-sm leading-relaxed text-text-secondary">
                  <span>{scene.when}</span>
                  <span className="text-text-muted">Nunca: {scene.never.replace(/^./, (c) => c.toLowerCase())}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-text-muted">{canVibrate ? "Tócalos con el teléfono en la mano." : "Aquí se ven. Para sentirlos, abre esta página en un Android: en iPhone solo vibra la app, no la web."}</p>
    </div>
  );
}

/** El patrón a escala: cada barra es un tramo que vibra; el hueco, una pausa. */
function Wave({ scene, active }: { scene: HapticScene; active: boolean }) {
  const pattern = HAPTICS[scene.moment].web;
  const total = pattern.reduce((sum, value) => sum + value, 0);
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden className="relative h-8 flex-1 rounded-lg bg-muted/60">
        {patternSegments(pattern)
          .filter((segment) => segment.on)
          .map((segment) => (
            <span
              key={segment.at}
              className={cn("absolute inset-y-1.5 min-w-1 rounded-full transition-colors", active ? "bg-primary" : "bg-primary/40")}
              style={{ left: `${(segment.at / TRACK_MS) * 100}%`, width: `${(segment.ms / TRACK_MS) * 100}%` }}
            />
          ))}
      </span>
      <span className="w-14 text-right font-mono text-[11px] tabular-nums text-text-muted">{total} ms</span>
    </span>
  );
}
