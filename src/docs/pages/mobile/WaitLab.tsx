import * as React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { GlowCard } from "../dos/DosBits";
import { WAITS } from "./usabilityData";

/** Lo que se ve mientras se espera, según cuánto dura: se prueba con un cobro. */
const OPTIONS = WAITS.map((wait) => ({ value: wait.id, label: wait.label }));
const TICK_MS = 100;

type Phase = "idle" | "running" | "done";

export function WaitLab() {
  const [id, setId] = React.useState<string>("medium");
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [elapsed, setElapsed] = React.useState(0);
  const wait = WAITS.find((option) => option.id === id) ?? WAITS[0];

  React.useEffect(() => {
    if (phase !== "running") return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const passed = performance.now() - start;
      setElapsed(passed);
      if (passed >= wait.ms) setPhase("done");
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [phase, wait.ms]);

  const start = () => {
    setElapsed(0);
    setPhase("running");
  };
  const isBusy = phase === "running" && wait.id !== "short";
  const isLong = phase === "running" && wait.id === "long";
  return (
    <GlowCard>
      <div className="overflow-x-auto p-5">
        <SegmentedControl
          ariaLabel="Cuánto dura"
          size="sm"
          options={OPTIONS}
          value={wait.id}
          onChange={(value) => {
            setId(value);
            setPhase("idle");
          }}
          className="w-max"
        />
      </div>
      <div className="grid border-t border-border/50 md:grid-cols-2">
        <div className="flex min-h-72 items-center justify-center bg-surface-subtle p-6">
          <div className="flex w-full max-w-xs flex-col gap-4 rounded-3xl border border-border/60 bg-background p-5">
            <p className="flex items-baseline justify-between text-sm text-text-secondary">
              Total
              <span className="font-heading text-2xl font-bold tabular-nums text-text-primary">$45.000</span>
            </p>
            <div aria-live="polite" className="flex min-h-10 flex-col justify-center gap-2 text-sm text-text-secondary">
              {isLong && (
                <>
                  <Progress aria-label="Avance del cobro" value={Math.min(100, (elapsed / wait.ms) * 100)} />
                  <span>Puedes seguir. Te avisamos al terminar.</span>
                </>
              )}
              {phase === "done" && (
                <span className="flex items-center gap-2 font-medium text-text-primary">
                  <ThemaIcon name="success" className="size-5 text-success" />
                  Cobro registrado
                </span>
              )}
            </div>
            <Button size="lg" className="h-11 w-full active:scale-[0.98] motion-reduce:active:scale-100" disabled={isBusy} onClick={start}>
              {isBusy ? "Cobrando…" : "Cobrar $45.000"}
            </Button>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-3 border-t border-border/50 p-6 md:border-l md:border-t-0">
          <h3 className="font-heading text-2xl font-bold text-text-primary">{wait.shows}</h3>
          <p className="text-[15px] leading-relaxed text-text-secondary">{wait.why}</p>
          <p className="text-sm text-text-muted">Toca «Cobrar» para verlo.</p>
        </div>
      </div>
    </GlowCard>
  );
}
