import type * as React from "react";
import { MetricRow } from "@/components/blocks";
import { DashboardPartTabs } from "@/components/blocks/DashboardParts";
import { MetricStrip } from "@/components/blocks/MetricSummary";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { DEMO_PARTS } from "../../registry/blocks/visuals/dashboardPartsVisuals";
import { NUMBERS } from "../../registry/blocks/visuals/metricRowVisuals";
import { Miniature } from "../../registry/layout/visuals/shared";
import { StageBackdrop } from "./StageFrame";
import { SIDES, type NoteSide, type StageProps } from "./sides";

/** Las dos caras de un bloque que en computador y en el teléfono no se parecen, vivas y una al lado de la otra. */
function TwoFaces({ side, onSide, faces }: StageProps & { faces: Readonly<Record<NoteSide, React.ReactNode>> }) {
  return (
    <StageBackdrop>
      <div className="relative grid h-full grid-cols-2 items-center gap-3 p-3 sm:gap-5 sm:p-6">
        {(Object.keys(SIDES) as NoteSide[]).map((key) => (
          <div key={key} className={cn("flex h-full max-h-[400px] min-w-0 flex-col gap-3 overflow-hidden rounded-3xl border bg-popover p-3 transition-[transform,opacity,border-color] duration-700 ease-out-expo motion-reduce:transition-none sm:p-4", key === side ? "border-primary/50 shadow-2xl" : "scale-95 border-border opacity-60")}>
            <button type="button" aria-pressed={key === side} onClick={() => onSide(key)} className={cn("flex items-center gap-2 rounded-lg text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", key === side ? "text-primary" : "text-text-secondary")}>
              <ThemaIcon name={SIDES[key].icon} className="size-4" />
              {SIDES[key].label}
            </button>
            <div className="min-w-0">{faces[key]}</div>
          </div>
        ))}
      </div>
    </StageBackdrop>
  );
}

const LABEL = "La clientela";
const Phone = ({ height, children }: { height: number; children: React.ReactNode }) => (
  <Miniature width={343} height={height} scale={0.42}>
    {children}
  </Miniature>
);

export function SummaryStage(props: StageProps) {
  return (
    <TwoFaces
      {...props}
      faces={{
        web: <Miniature width={640} height={150} scale={0.22}><MetricRow label={LABEL} items={NUMBERS.slice(0, 3)} className="grid-cols-3" /></Miniature>,
        app: <Phone height={110}><MetricStrip label={LABEL} items={NUMBERS.slice(0, 3)} /></Phone>,
      }}
    />
  );
}

export function PartsStage(props: StageProps) {
  return (
    <TwoFaces
      {...props}
      faces={{
        web: <Miniature width={640} height={760} scale={0.22}><div className="flex flex-col gap-section">{DEMO_PARTS.map((part) => <div key={part.id}>{part.content}</div>)}</div></Miniature>,
        app: <Phone height={380}><DashboardPartTabs parts={DEMO_PARTS} /></Phone>,
      }}
    />
  );
}
