import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { cappedScale, TEXT_CAPS, TEXT_STEPS } from "../../pages/mobile/mobileData";
import { Measure, MorphDevice, StageFrame } from "./StageFrame";
import { MORPH, type StageProps } from "./sides";

const SCALE = [
  { text: "Clientes", web: 24, app: 34, className: "font-heading font-bold text-text-primary" },
  { text: "Andrés viene cada 21 días", web: 14, app: 17, className: "text-text-primary" },
  { text: "Última visita: 3 dic", web: 12, app: 13, className: "text-text-secondary" },
] as const;

export function TypeScaleStage(props: StageProps) {
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Cuerpo" web="14 px" app="17 pt" />}>
      <MorphDevice side={props.side}>
        <div className="flex flex-1 flex-col justify-center gap-5 px-5">
          {SCALE.map((row) => (
            <p key={row.text} className={cn("flex items-baseline justify-between gap-3 leading-tight", row.className, MORPH)} style={{ fontSize: row[props.side] }}>
              {row.text}
              <span className="font-mono text-xs font-semibold tabular-nums text-primary">{row[props.side]}</span>
            </p>
          ))}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

const STEPS = [TEXT_STEPS[0], TEXT_STEPS[Math.floor(TEXT_STEPS.length / 2)], TEXT_STEPS[TEXT_STEPS.length - 1]];

export function LargeTextStage(props: StageProps) {
  const [value, setValue] = React.useState(String(STEPS[1].value));
  const scale = Number(value);
  const isApp = props.side === "app";
  const title = isApp ? 28 * cappedScale(scale, TEXT_CAPS.h2) : 24 * scale;
  const body = isApp ? 17 * cappedScale(scale, TEXT_CAPS.body) : 14 * scale;
  return (
    <StageFrame {...props} footer={<SegmentedControl ariaLabel="Tamaño de letra" size="sm" options={STEPS.map((step) => ({ value: String(step.value), label: step.label }))} value={value} onChange={setValue} />}>
      <MorphDevice side={props.side}>
        <div className="flex flex-col gap-3 p-5">
          <p className={cn("font-heading font-bold leading-tight text-text-primary", MORPH)} style={{ fontSize: title }}>
            Hoy
          </p>
          <p className={cn("leading-snug text-text-primary", MORPH)} style={{ fontSize: body }}>
            Carlos Pérez, corte y barba
          </p>
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

const LONG = "Corte clásico con barba y toalla caliente";

export function TruncateStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">{isApp ? "Se lee entero sin tocar nada." : "Pasa el puntero por la fila."}</p>}>
      <MorphDevice side={props.side}>
        <div className="flex flex-1 flex-col justify-center p-4">
          <div tabIndex={isApp ? undefined : 0} className="group relative rounded-xl border border-border bg-card p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <p className={cn("w-full text-text-primary", isApp ? "line-clamp-2 text-lg leading-snug" : "max-w-56 truncate text-sm")}>{LONG}</p>
            <p className="mt-1 text-xs text-text-secondary">10:30 · Andrés</p>
            {!isApp && (
              <span role="tooltip" className="pointer-events-none absolute bottom-full left-4 mb-2 rounded-lg bg-foreground px-2.5 py-1.5 text-xs text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {LONG}
              </span>
            )}
          </div>
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

export function BoldTextStage(props: StageProps) {
  const [isBold, setIsBold] = React.useState(true);
  const applies = isBold && props.side === "app";
  const labelId = React.useId();
  return (
    <StageFrame
      {...props}
      footer={
        <span className="flex items-center gap-2 text-sm text-text-secondary">
          <Switch checked={isBold} onCheckedChange={setIsBold} aria-labelledby={labelId} />
          <span id={labelId}>Texto en negrita</span>
        </span>
      }
    >
      <MorphDevice side={props.side}>
        <div className="flex flex-1 flex-col justify-center gap-4 px-6 text-text-primary">
          {[
            { text: "Cobrar cita", weight: 600, size: 22 },
            { text: "Carlos Pérez", weight: 500, size: 17 },
            { text: "Corte clásico, 10:30", weight: 400, size: 15 },
          ].map(({ text, weight, size }) => (
            <p key={text} className="flex items-baseline justify-between gap-2" style={{ fontSize: size, fontWeight: weight + (applies ? 100 : 0) }}>
              {text}
              <span className={cn("font-mono text-xs tabular-nums", applies ? "text-primary" : "text-text-muted")}>{weight + (applies ? 100 : 0)}</span>
            </p>
          ))}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}
