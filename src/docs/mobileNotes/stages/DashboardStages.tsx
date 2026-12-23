import type * as React from "react";
import { MetricRow } from "@/components/blocks";
import { DashboardPartTabs } from "@/components/blocks/DashboardParts";
import { MetricStrip } from "@/components/blocks/MetricSummary";
import { FAVORABILITY_BANDS, HeatmapExplorer, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { CohortCards } from "@/features/customers2/retention/CohortCards";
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

const RETURNS: readonly HeatmapColumn[] = [
  { id: "d30", label: "A 30 días" },
  { id: "d60", label: "A 60 días" },
  { id: "d90", label: "A 90 días" },
  { id: "active", label: "Siguen viniendo" },
];
const MONTHS: readonly HeatmapRow[] = [
  { id: "jun", label: "jun 2026", total: 7, values: { d30: 29, d60: 43, d90: 43, active: 43 } },
  { id: "jul", label: "jul 2026", total: 12, values: { d30: 58, d60: 75, d90: 83, active: 67 } },
  { id: "ago", label: "ago 2026", total: 9, values: { d30: 67, d60: 89, d90: 89, active: 78 } },
];
const TABLE = { title: "¿Vuelven los nuevos?", description: "28 nuevos en 3 grupos" } as const;
const percent = (value: number) => `${value} %`;
const noop = () => undefined;

export function WideTableStage(props: StageProps) {
  return (
    <TwoFaces
      {...props}
      faces={{
        web: <Miniature width={820} height={440} scale={0.17}><HeatmapExplorer {...TABLE} columns={RETURNS} rows={MONTHS} rowHeaderLabel="Mes" totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }} expandable={false} /></Miniature>,
        app: <Phone height={480}><CohortCards {...TABLE} groupLabel="Mes" actions={null} columns={RETURNS} rows={MONTHS} bands={FAVORABILITY_BANDS} formatValue={percent} onOpen={noop} /></Phone>,
      }}
    />
  );
}
