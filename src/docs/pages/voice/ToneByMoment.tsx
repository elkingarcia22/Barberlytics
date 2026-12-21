import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { MOMENTS, type VoiceMoment } from "./voiceData";

const KNOBS: { key: "warmth" | "energy" | "detail"; label: string }[] = [
  { key: "warmth", label: "Calidez" },
  { key: "energy", label: "Energía" },
  { key: "detail", label: "Detalle" },
];

const LEVELS = ["baja", "media", "alta"] as const;

/** Una perilla de 1 a 3, en tres barras. */
function Knob({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3].map((step) => (
          <span key={step} className={cn("h-2 flex-1 rounded-full transition-colors duration-300", step <= value ? "bg-primary" : "bg-border")} />
        ))}
      </div>
      <p className="text-xs text-text-secondary">
        <span className="font-semibold text-text-primary">{label}</span> {LEVELS[value - 1]}
      </p>
    </div>
  );
}

function MomentCard({ moment }: { moment: VoiceMoment }) {
  return (
    <div key={moment.id} className="dos-rise flex min-w-0 flex-col gap-5 rounded-3xl border border-border/60 bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-2xl font-bold text-text-primary">{moment.name}</h3>
        <p className="text-sm text-text-muted">Quien lee: {moment.reader.replace(/\.$/, "").toLowerCase()}</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {KNOBS.map((knob) => (
          <Knob key={knob.key} label={knob.label} value={moment[knob.key]} />
        ))}
      </div>
      <p className="text-sm leading-relaxed text-text-primary">{moment.formula}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3">
          <ThemaIcon name="close" size="sm" tone="negative" className="mt-0.5 shrink-0" />
          <p className="text-sm leading-relaxed text-text-secondary">{moment.before}</p>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-success/30 bg-success/5 px-4 py-3">
          <ThemaIcon name="check" size="sm" tone="positive" className="mt-0.5 shrink-0" />
          <p className="text-sm font-medium leading-relaxed text-text-primary">{moment.after}</p>
        </div>
      </div>
      <p className="text-xs text-text-muted">{moment.exclaim ? "Admite una exclamación." : "Sin «¡!»."}</p>
    </div>
  );
}

/**
 * La voz no cambia; el tono sube o baja con cómo llega quien lee. Se elige un momento y se ven sus
 * tres perillas, la fórmula y un texto antes y después.
 */
export function ToneByMoment() {
  const [id, setId] = React.useState(MOMENTS[0].id);
  const moment = MOMENTS.find((item) => item.id === id) ?? MOMENTS[0];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start">
      <div role="radiogroup" aria-label="Momento" className="flex flex-wrap gap-1.5 lg:flex-col lg:flex-nowrap">
        {MOMENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === id}
            onClick={() => setId(item.id)}
            className={cn(
              "rounded-full px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:rounded-2xl",
              item.id === id ? "bg-primary/10 font-semibold text-text-primary" : "text-text-secondary hover:bg-muted"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
      <MomentCard moment={moment} />
    </div>
  );
}
