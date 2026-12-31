import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons/ThemaIcon";
import type { ChipProps } from "./aiInteractionTypes";

const chipVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded-full border transition focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      tone: {
        default: "border-border bg-background text-foreground hover:bg-accent",
        muted: "border-transparent bg-muted text-muted-foreground hover:bg-muted/60",
        primary: "border-transparent bg-primary/10 text-primary hover:bg-primary/20",
        positive: "border-transparent bg-status-positive/10 text-success-text hover:bg-status-positive/20",
        negative: "border-transparent bg-status-negative/10 text-destructive-text hover:bg-status-negative/20",
        warning: "border-transparent bg-status-warning/10 text-warning-text hover:bg-status-warning/20",
        info: "border-transparent bg-status-info/10 text-info-text hover:bg-status-info/20",
        ai: "border-ai-gradient bg-ai-bg hover:bg-ai-bg",
      },
      size: {
        sm: "h-6 px-2 text-xs",
        md: "h-8 px-3 text-sm",
      },
      selected: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        tone: "primary",
        selected: true,
        className: "bg-primary text-primary-foreground hover:bg-primary/90",
      },
      {
        tone: "default",
        selected: true,
        className: "border-primary bg-primary/5 text-primary",
      },
      {
        tone: "positive",
        selected: true,
        className: "bg-status-positive text-primary-foreground hover:bg-status-positive/90",
      },
    ],
    defaultVariants: {
      tone: "default",
      size: "md",
      selected: false,
    },
  }
);

export function Chip({
  label,
  selected = false,
  removable = false,
  disabled = false,
  icon,
  count,
  tone = "default",
  size = "md",
  onClick,
  onRemove,
  className,
}: ChipProps) {
  const isClickable = !!onClick && !disabled;
  const isAI = tone === "ai";
  const t = useT();

  const Content = (
    <>
      {icon && (
        <ThemaIcon 
          name={icon} 
          size={size === "sm" ? "xs" : "sm"} 
          className={cn(
            "shrink-0", 
            selected ? "opacity-100" : "opacity-70",
            isAI && "text-ai-gradient"
          )}
        />
      )}
      <span className={cn("truncate font-medium", isAI && "text-ai-gradient")}>
        {label}
      </span>
      {typeof count === "number" && (
        <span className={cn(
          "ml-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-micro font-bold",
          selected ? "bg-white/20 text-current" : "bg-muted-foreground/10 text-muted-foreground",
          isAI && !selected && "bg-ai-bg text-ai-gradient"
        )}>
          {count}
        </span>
      )}
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className={cn(
            "tap-target relative z-[1] ml-1 -mr-1 flex h-4 w-4 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10",
            disabled && "pointer-events-none"
          )}
          aria-label={t("common.removeNamed", { name: label })}
        >
          <ThemaIcon name="close" size="xs" className={cn(isAI && "text-ai-gradient")} />
        </button>
      )}
    </>
  );

  // Se elige y además se quita: dos botones hermanos, porque un botón no puede llevar otro dentro.
  if (isClickable && removable) {
    return (
      <div className={cn(chipVariants({ tone, size, selected, className }), "relative cursor-pointer has-[>[aria-pressed]:focus-visible]:ring-2 has-[>[aria-pressed]:focus-visible]:ring-ring")}>
        <button type="button" onClick={onClick} aria-pressed={selected} aria-label={label} className="absolute inset-0 rounded-full focus-visible:outline-none" />
        {Content}
      </div>
    );
  }

  if (isClickable) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-pressed={selected}
        className={cn(chipVariants({ tone, size, selected, className }), "tap-target cursor-pointer")}
      >
        {Content}
      </button>
    );
  }

  return (
    <div className={cn(chipVariants({ tone, size, selected, className }))}>
      {Content}
    </div>
  );
}
