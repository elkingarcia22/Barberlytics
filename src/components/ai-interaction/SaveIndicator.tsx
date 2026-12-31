import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { ThemaIcon } from "@/icons/ThemaIcon";
import type { IconName } from "@/icons/iconTypes";
import type { SaveIndicatorProps } from "./aiInteractionTypes";

export function SaveIndicator({
  status,
  label,
  timestamp,
  compact = false,
  className,
}: SaveIndicatorProps) {
  const t = useT();
  const config: Record<string, { icon: IconName; color: string; label: string }> = {
    idle: {
      icon: "layers",
      color: "text-muted-foreground",
      label: t("save.idle"),
    },
    saving: {
      icon: "bolt",
      color: "text-primary",
      label: t("save.saving"),
    },
    saved: {
      icon: "success",
      color: "text-status-positive",
      label: t("save.saved"),
    },
    error: {
      icon: "error",
      color: "text-status-negative",
      label: t("save.error"),
    },
    offline: {
      icon: "warning",
      color: "text-muted-foreground",
      label: t("save.offline"),
    },
  };

  const { icon, color, label: defaultLabel } = config[status];
  const displayLabel = label || defaultLabel;

  return (
    <div 
      className={cn(
        "inline-flex items-center gap-1.5 transition duration-normal", 
        color,
        className
      )}
      role="status"
      aria-live="polite"
    >
      <ThemaIcon 
        name={icon} 
        size="xs" 
        className={cn(status === "saving" && "animate-spin")} 
      />
      {compact ? (
        <span className="sr-only">{displayLabel}</span>
      ) : (
        <div className="flex items-baseline gap-1.5">
          <span className="text-caption font-medium leading-none">{displayLabel}</span>
          {timestamp && status === "saved" && (
            <span className="text-micro text-text-secondary leading-none">
              {timestamp}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
