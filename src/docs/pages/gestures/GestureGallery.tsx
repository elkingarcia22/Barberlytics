import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RuleText } from "../../components/RuleText";
import { NativePiece } from "../../mobile/NativePiece";
import { nativeDemoId } from "../../mobile/nativePreview";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { FingerTrace } from "./FingerTrace";
import { GESTURES, type Gesture } from "./gesturesData";
import { MOMENT_LABEL } from "./hapticsData";

/** Los gestos en una rejilla; el elegido abre su pieza real de la app con sus números al lado. */
export function GestureGallery() {
  const [id, setId] = React.useState(GESTURES[2].id);
  const gesture = GESTURES.find((item) => item.id === id) ?? GESTURES[0];
  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Gestos" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {GESTURES.map((item) => {
          const selected = item.id === id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setId(item.id)}
              className={cn(
                "flex items-center gap-2 rounded-2xl border py-1.5 pl-1.5 pr-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-primary/60 bg-primary/10 text-primary" : "border-border/60 bg-card/70 text-text-secondary hover:border-border-strong hover:text-text-primary"
              )}
            >
              <FingerTrace trace={item.trace} active={selected} />
              <span className="min-w-0 leading-snug">{item.name}</span>
            </button>
          );
        })}
      </div>
      <GestureDetail gesture={gesture} />
    </div>
  );
}

function GestureDetail({ gesture }: { gesture: Gesture }) {
  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:divide-x lg:divide-border/50">
      <div className="flex min-w-0 flex-col items-center justify-center gap-4 bg-surface-subtle p-5 sm:p-8">
        <NativePiece id={nativeDemoId(gesture.piece.id) ?? gesture.piece.id} name={gesture.piece.name} />
        <p className="max-w-sm text-center text-sm text-text-muted">{gesture.tryIt}</p>
      </div>
      <div key={gesture.id} className="dos-rise flex min-w-0 flex-col gap-6 border-t border-border/50 p-6 lg:border-t-0">
        <div>
          <h3 className="font-heading text-2xl font-bold text-text-primary">{gesture.name}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            {gesture.finger} {gesture.result}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
          {gesture.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs text-text-muted">{fact.label}</dt>
              <dd className="mt-0.5 font-heading text-xl font-bold tabular-nums text-text-primary">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="flex flex-col gap-3 border-t border-border/50 pt-5 text-sm leading-relaxed text-text-secondary">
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
        <a
          href={routeToHash({ kind: "component", id: gesture.piece.id })}
          className="mt-auto inline-flex items-center gap-1.5 self-start rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ver ficha de {gesture.piece.name}
          <ThemaIcon name="arrowRight" className="size-4" />
        </a>
      </div>
    </GlowCard>
  );
}

function Line({ icon, title, children }: { icon: React.ComponentProps<typeof ThemaIcon>["name"]; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <ThemaIcon name={icon} className="mt-0.5 size-4 shrink-0 text-primary" />
      <span className="min-w-0">
        <span className="font-semibold text-text-primary">{title}. </span>
        {children}
      </span>
    </li>
  );
}
