import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Pasa por las capas sola, una cada `ms`, hasta que alguien elige una. */
export function useAutoStep(ids: readonly string[], ms: number) {
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(ids[0]);
  const [paused, setPaused] = React.useState(false);
  const key = ids.join("|");
  React.useEffect(() => {
    if (reduced || paused) return;
    const list = key.split("|");
    const timer = window.setInterval(() => setActive((current) => list[(list.indexOf(current) + 1) % list.length]), ms);
    return () => window.clearInterval(timer);
  }, [key, ms, reduced, paused]);
  const pick = React.useCallback((id: string) => {
    setPaused(true);
    setActive(id);
  }, []);
  return { active, pick, paused, resume: () => setPaused(false) };
}
