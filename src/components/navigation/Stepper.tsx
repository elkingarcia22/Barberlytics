import * as React from "react";
import { AlertCircle } from "@/icons/glyphs/AlertCircle";
import { Check } from "@/icons/glyphs/Check";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";

export type StepStatus = "complete" | "current" | "upcoming" | "error";

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  /** Sobrescribe el estado que se deriva de `current` (p. ej. para marcar un error). */
  status?: StepStatus;
}

export interface StepperProps extends Omit<React.HTMLAttributes<HTMLOListElement>, "onClick"> {
  steps: readonly StepperStep[];
  /** Índice (base 0) del paso activo. */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** Si se pasa, los pasos completados, actuales o con error se vuelven botones. Los pendientes quedan deshabilitados. */
  onStepClick?: (index: number) => void;
  size?: "sm" | "default";
}

const CIRCLE_BY_STATUS: Record<StepStatus, string> = {
  current: "border-primary bg-primary text-primary-foreground",
  complete: "border-primary/30 bg-primary/10 text-primary",
  upcoming: "border-border bg-surface text-text-muted",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
};

const LABEL_BY_STATUS: Record<StepStatus, string> = {
  current: "text-text-primary",
  complete: "text-text-primary",
  upcoming: "text-text-muted",
  error: "text-destructive",
};

/* Círculo de 28px (24px en `sm`). El conector se calcula a partir de estas medidas. */
const MARK_BY_SIZE = {
  default: {
    mark: "size-7 text-xs [&>svg]:size-3.5",
    horizontalLine: "top-3.5 left-9",
    verticalLine: "left-3.5 top-8",
  },
  sm: {
    mark: "size-6 text-caption [&>svg]:size-3",
    horizontalLine: "top-3 left-8",
    verticalLine: "left-3 top-7",
  },
} as const;

function resolveStatus(step: StepperStep, index: number, current: number): StepStatus {
  if (step.status) return step.status;
  if (index < current) return "complete";
  if (index === current) return "current";
  return "upcoming";
}

function StepMark({ status, index, size }: { status: StepStatus; index: number; size: "sm" | "default" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border font-semibold tabular-nums transition-colors",
        MARK_BY_SIZE[size].mark,
        CIRCLE_BY_STATUS[status]
      )}
    >
      {status === "complete" ? <Check strokeWidth={2.5} /> : status === "error" ? <AlertCircle /> : index + 1}
    </span>
  );
}

/**
 * En pantalla chica los círculos en fila no caben: «Paso 2 de 4 · Barbero» y una barra, como en la app.
 * Volver a un paso lo hace el «Atrás» de la pantalla o de la hoja.
 */
function CompactStepper({ steps, current, className, ...props }: Pick<StepperProps, "steps" | "current"> & React.HTMLAttributes<HTMLElement>) {
  const t = useT();
  const index = Math.min(Math.max(current, 0), steps.length - 1);
  const step = steps[index];
  if (!step) return null;
  const isError = resolveStatus(step, index, current) === "error";
  return (
    <div role="group" aria-label={t("common.progress")} data-orientation="compact" {...props} className={cn("flex w-full flex-col gap-2", className)}>
      <p className="text-sm text-text-secondary">
        {t("stepper.stepOf", { current: index + 1, total: steps.length })} ·{" "}
        <span aria-current="step" className={cn("font-medium", isError ? "text-destructive" : "text-text-primary")}>
          {step.label}
        </span>
        {step.description && ` · ${step.description}`}
      </p>
      <span aria-hidden className="block h-1 overflow-hidden rounded-full bg-border">
        <span className={cn("block h-full origin-left rounded-full transition-transform motion-reduce:transition-none", isError ? "bg-destructive" : "bg-primary")} style={{ transform: `scaleX(${(index + 1) / steps.length})` }} />
      </span>
    </div>
  );
}

/**
 * Stepper
 *
 * Flujo por pasos: un círculo numerado por paso, unido por un conector que se
 * pinta en primario cuando el paso anterior ya está completo. El `<ol>` marca el
 * paso activo con `aria-current="step"`.
 */
export function Stepper({
  steps,
  current,
  orientation = "horizontal",
  onStepClick,
  size = "default",
  className,
  ...props
}: StepperProps) {
  const t = useT();
  const compact = useCompactViewport();
  const isVertical = orientation === "vertical";
  if (compact && !isVertical) return <CompactStepper steps={steps} current={current} className={className} {...props} />;
  const sizing = MARK_BY_SIZE[size];

  return (
    <ol
      aria-label={t("common.progress")}
      data-orientation={orientation}
      className={cn("flex", isVertical ? "flex-col" : "w-full items-start", className)}
      {...props}
    >
      {steps.map((step, index) => {
        const status = resolveStatus(step, index, current);
        const isLast = index === steps.length - 1;
        const isConnectorDone = status === "complete";
        const isClickable = Boolean(onStepClick) && status !== "upcoming";

        const stepClasses = cn(
          "relative flex min-w-0 text-left",
          isVertical ? "flex-row items-start gap-3" : "flex-col items-start gap-2",
          !isLast && !isVertical && "pr-4"
        );

        const content = (
          <>
            <StepMark status={status} index={index} size={size} />
            <span className={cn("flex min-w-0 flex-col gap-0.5", isVertical && "pt-1")}>
              <span className={cn("text-sm font-medium leading-tight", LABEL_BY_STATUS[status])}>{step.label}</span>
              {step.description && <span className="text-xs text-text-secondary lg:line-clamp-1">{step.description}</span>}
            </span>
          </>
        );

        return (
          <li
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            data-status={status}
            className={cn("relative flex", isVertical ? "flex-col" : "flex-1 last:flex-none", isVertical && !isLast && "pb-6")}
          >
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  "absolute",
                  isVertical ? cn("bottom-0 w-px -translate-x-1/2", sizing.verticalLine) : cn("right-2 h-px", sizing.horizontalLine),
                  isConnectorDone ? "bg-primary" : "bg-border"
                )}
              />
            )}
            {onStepClick ? (
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => onStepClick(index)}
                className={cn(
                  stepClasses,
                  "rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed pointer-coarse:min-h-11"
                )}
              >
                {content}
              </button>
            ) : (
              <span className={stepClasses}>{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
