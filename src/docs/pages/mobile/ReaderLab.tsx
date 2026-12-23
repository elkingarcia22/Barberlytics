import * as React from "react";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { READER_ROWS, READER_STOPS, type ReaderMode } from "./accessibilityData";

/** Lo que oye quien no ve la pantalla, parada por parada; el recuadro es el foco del lector. */
const MODES = [
  { value: "grouped", label: "Bien armada" },
  { value: "loose", label: "Suelta" },
];
const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

function speak(text: string) {
  window.speechSynthesis.cancel();
  const phrase = new SpeechSynthesisUtterance(text);
  phrase.lang = "es-CO";
  window.speechSynthesis.speak(phrase);
}

export function ReaderLab() {
  const [mode, setMode] = React.useState<ReaderMode>("loose");
  const [index, setIndex] = React.useState(0);
  const [isLoud, setIsLoud] = React.useState(false);
  const stops = READER_STOPS[mode];
  const stop = stops[index];

  React.useEffect(() => () => {
    if (canSpeak()) window.speechSynthesis.cancel();
  }, []);

  const goTo = (next: number, list = stops) => {
    setIndex(next);
    if (isLoud) speak(list[next].says);
  };
  const changeMode = (value: string) => {
    const next: ReaderMode = value === "grouped" ? "grouped" : "loose";
    setMode(next);
    goTo(0, READER_STOPS[next]);
  };
  const toggleVoice = () => {
    if (isLoud) window.speechSynthesis.cancel();
    else speak(stop.says);
    setIsLoud(!isLoud);
  };
  return (
    <GlowCard className="grid md:grid-cols-2">
      <div aria-hidden className="flex items-center justify-center bg-surface-subtle p-6">
        <div className="flex w-full max-w-xs flex-col gap-2 rounded-3xl border border-border/60 bg-background p-4">
          <span className="flex items-center justify-between">
            <Spot id="title" active={stop.target} className="font-heading text-2xl font-bold text-text-primary">Hoy</Spot>
            <Spot id="add" active={stop.target} className="flex size-11 items-center justify-center text-primary"><ThemaIcon name="plus" tone="primary" /></Spot>
          </span>
          {READER_ROWS.map((row) => (
            <Spot key={row.id} id={row.id} active={stop.target} className="flex items-center gap-2 border-t border-border/60 py-3">
              <Spot id={`${row.id}/photo`} active={stop.target}><span className="block size-9 rounded-full bg-foreground/15" /></Spot>
              <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <Spot id={`${row.id}/name`} active={stop.target} className="text-sm font-semibold text-text-primary">{row.name}</Spot>
                <Spot id={`${row.id}/service`} active={stop.target} className="text-xs text-text-muted">{row.service}</Spot>
              </span>
              <Spot id={`${row.id}/time`} active={stop.target} className="text-sm tabular-nums text-text-secondary">{row.time}</Spot>
              <Spot id={`${row.id}/more`} active={stop.target} className="flex size-8 items-center justify-center"><ThemaIcon name="more" className="size-4" /></Spot>
            </Spot>
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 p-6 md:border-l md:border-t-0">
        <SegmentedControl ariaLabel="Cómo está armada la pantalla" size="sm" options={MODES} value={mode} onChange={changeMode} className="self-start" />
        <div>
          <p className="text-xs tabular-nums text-text-muted">
            Parada {index + 1} de {stops.length}
          </p>
          <p aria-live="polite" className="mt-2 min-h-24 font-heading text-2xl font-bold leading-snug text-text-primary">
            «{stop.says}»
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="icon" aria-label="Parada anterior" disabled={index === 0} onClick={() => goTo(index - 1)}>
            <ThemaIcon name="arrowLeft" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Parada siguiente" disabled={index === stops.length - 1} onClick={() => goTo(index + 1)}>
            <ThemaIcon name="arrowRight" />
          </Button>
          {canSpeak() && (
            <Button variant="outline" aria-pressed={isLoud} onClick={toggleVoice}>
              <ThemaIcon name="volume" />
              {isLoud ? "Quitar la voz" : "Oír con voz"}
            </Button>
          )}
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary">
          {mode === "grouped"
            ? `Cuatro paradas. Cada cita se oye en una frase y sus botones van en «Acciones», sin alargar el camino.`
            : `${stops.length} paradas para dos citas. «Imagen» y «Botón» no dicen nada, y hay que recordar de quién era la hora.`}
        </p>
      </div>
    </GlowCard>
  );
}

function Spot({ id, active, className, children }: { id: string; active: string; className?: string; children: React.ReactNode }) {
  return <span className={cn("rounded-lg outline outline-2 outline-offset-2", id === active ? "outline-foreground" : "outline-transparent", className)}>{children}</span>;
}
