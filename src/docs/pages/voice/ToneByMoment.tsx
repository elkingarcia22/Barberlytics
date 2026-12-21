import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { Marked } from "./Marked";
import { MomentSurface } from "./MomentSurface";
import { SURFACE_LABEL } from "./surfaceLabels";
import { useVoice } from "./useVoice";
import type { VoiceMoment } from "./voiceData";
import "./voice.css";
import "../dos/dos.css";

const KNOBS: { key: "warmth" | "energy" | "detail"; label: string; icon: "sun" | "bolt" | "search" }[] = [
  { key: "warmth", label: "Calidez", icon: "sun" },
  { key: "energy", label: "Energía", icon: "bolt" },
  { key: "detail", label: "Detalle", icon: "search" },
];

const LEVELS = ["baja", "media", "alta"] as const;
/** Cuánto se ve el «antes» al elegir un momento, antes de pasar solo al «después». */
const BEFORE_MS = 2200;

type Side = "before" | "after";
const SIDE_OPTIONS = [
  { value: "before", label: "Antes" },
  { value: "after", label: "Después" },
];

/** Una perilla de 1 a 3: las barras crecen al cambiar de momento. */
function Knob({ label, icon, value }: { label: string; icon: "sun" | "bolt" | "search"; value: number }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface-subtle px-3 py-3">
      <p className="flex flex-col gap-0.5 text-xs text-text-secondary sm:flex-row sm:items-center sm:gap-1.5">
        <span className="flex items-center gap-1.5">
          <ThemaIcon name={icon} size="xs" tone="primary" />
          <span className="font-semibold text-text-primary">{label}</span>
        </span>
        <span className="sm:ml-auto">{LEVELS[value - 1]}</span>
      </p>
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3].map((step) => (
          <span key={step} className="h-2 flex-1 overflow-hidden rounded-full bg-border">
            <span className="voice-knob block h-full rounded-full bg-primary" style={{ transform: `scaleX(${step <= value ? 1 : 0})`, transitionDelay: `${step * 90}ms` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

function MomentStage({ moment }: { moment: VoiceMoment }) {
  const reduced = useReducedMotion();
  const [side, setSide] = React.useState<Side>(reduced ? "after" : "before");
  const [touched, setTouched] = React.useState(false);

  React.useEffect(() => {
    if (reduced || touched) return;
    const timer = window.setTimeout(() => setSide("after"), BEFORE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, touched]);

  const text = side === "before" ? moment.before : moment.after;
  const { review, locale } = useVoice();
  const findings = review(moment.before, { moment: moment.id });
  const render = (part: string) => (side === "before" ? <Marked text={part} findings={review(part, { moment: moment.id })} /> : part);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {KNOBS.map((knob) => (
          <Knob key={knob.key} label={knob.label} icon={knob.icon} value={moment[knob.key]} />
        ))}
      </div>

      <div
        className={cn(
          "relative flex min-h-[260px] flex-col items-center justify-center gap-4 overflow-hidden rounded-[28px] border p-5 transition-colors duration-500 sm:p-8",
          side === "before" ? "border-destructive/25 bg-destructive/[0.04]" : "border-success/25 bg-success/[0.05]"
        )}
      >
        <span className="absolute left-4 top-4 rounded-full bg-card/80 px-2.5 py-1 text-[11px] font-medium text-text-muted backdrop-blur">{SURFACE_LABEL[moment.id]}</span>
        <div key={`${moment.id}-${side}`} className="dos-rise flex w-full justify-center">
          <MomentSurface moment={moment.id} text={text} render={render} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          ariaLabel="Ver el texto"
          options={SIDE_OPTIONS}
          value={side}
          onChange={(value) => {
            setTouched(true);
            setSide(value as Side);
          }}
        />
        <p className="text-xs text-text-muted">{moment.exclaim ? "Admite una exclamación" : locale === "en" ? "Sin «!»" : "Sin «¡!»"}</p>
      </div>

      <div key={`${moment.id}-${side}-why`} className="dos-rise rounded-2xl bg-surface-subtle px-4 py-3.5">
        {side === "before" ? (
          <ul className="flex flex-col gap-1.5 text-sm text-text-primary">
            {findings.length === 0 && <li className="text-text-secondary">El revisor no encuentra palabras sueltas: falla la fórmula. {moment.formula}</li>}
            {findings.map((finding, index) => (
              <li key={`${finding.rule}-${index}`} className="flex items-start gap-2">
                <ThemaIcon name={finding.level === "error" ? "error" : "warning"} size="sm" tone={finding.level === "error" ? "negative" : "warning"} className="mt-0.5 shrink-0" />
                {finding.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-start gap-2 text-sm leading-relaxed text-text-primary">
            <ThemaIcon name="check" size="sm" tone="positive" className="mt-0.5 shrink-0" />
            {moment.formula}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * La voz no cambia; el tono sube o baja con cómo llega quien lee. Cada momento se ve en la pieza
 * donde aparece: primero como no va, con lo que falla subrayado por el revisor, y enseguida como sí.
 */
export function ToneByMoment() {
  const MOMENTS = useVoice().voice.moments;
  const [id, setId] = React.useState(MOMENTS[0].id);
  const moment = MOMENTS.find((item) => item.id === id) ?? MOMENTS[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start">
      <div role="radiogroup" aria-label="Momento" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {MOMENTS.map((item) => {
          const active = item.id === id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setId(item.id)}
              className={cn(
                "flex shrink-0 flex-col items-start gap-0.5 rounded-full px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:rounded-2xl lg:py-2.5",
                active ? "bg-primary/10 font-semibold text-text-primary" : "text-text-secondary hover:bg-muted"
              )}
            >
              <span className="whitespace-nowrap">{item.name}</span>
              <span className="hidden text-xs font-normal text-text-muted lg:block">{item.reader.replace(/\.$/, "")}</span>
            </button>
          );
        })}
      </div>
      <MomentStage key={moment.id} moment={moment} />
    </div>
  );
}
