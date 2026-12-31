import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemaIcon } from "@/icons/ThemaIcon";
import type { AILoaderProps } from "./aiInteractionTypes";

export function AILoader({
  variant = "block",
  label,
  description,
  progress,
  status = "thinking",
  className,
}: AILoaderProps) {
  const t = useT();
  const statusLabels: Record<string, string> = {
    thinking: t("ai.loader.thinking"),
    generating: t("ai.loader.generating"),
    analyzing: t("ai.loader.analyzing"),
    complete: t("ai.loader.complete"),
    error: t("ai.loader.error"),
  };

  const currentLabel = label || statusLabels[status];
  const value = typeof progress === "number" ? Math.max(0, Math.min(100, Math.round(progress))) : null;

  if (variant === "inline") {
    return (
      <div className={cn("inline-flex items-center gap-2 text-sm", className)} role="status" aria-live="polite">
        <svg className="animate-spin h-4 w-4 text-ai-gradient" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-muted-foreground font-medium">{currentLabel}</span>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div className={cn("flex flex-col gap-4 rounded-2xl border border-ai-gradient bg-surface p-6 shadow-ai-premium", className)} role="status" aria-live="polite">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ai-gradient text-primary-foreground shadow-drawer">
              <ThemaIcon name="sparkles" size="sm" tone="inverse" />
            </div>
            <div>
              <p className="text-sm font-bold">{currentLabel}</p>
              {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </div>
          </div>
          {status === "thinking" && (
            <svg className="animate-spin h-4 w-4 text-ai-gradient" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
        </div>
        
        {value !== null ? (
          <div className="space-y-2">
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
               <div 
                  className="h-full bg-ai-gradient transition-[width] duration-slow ease-out" 
                  style={{ width: `${value}%` }}
               />
            </div>
            <div className="flex justify-end text-micro font-black text-ai-gradient uppercase tracking-widest">
              {value}%
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <Skeleton className="h-2.5 w-full rounded-full opacity-30" />
            <Skeleton className="h-2.5 w-4/5 rounded-full opacity-20" />
          </div>
        )}
      </div>
    );
  }

  // Default: block
  return (
    <div className={cn("flex flex-col gap-4 p-4 rounded-xl border border-dashed border-ai-border bg-ai-bg", className)} role="status" aria-live="polite">
      <div className="flex items-center gap-2">
        <ThemaIcon name="sparkles" size="sm" className="animate-pulse text-ai-gradient" />
        <span className="text-sm font-bold text-ai-gradient uppercase tracking-tight">{currentLabel}</span>
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-2 w-full rounded-full bg-ai-bg" />
        <Skeleton className="h-2 w-11/12 rounded-full bg-ai-bg" />
        <Skeleton className="h-2 w-4/5 rounded-full bg-ai-bg opacity-50" />
      </div>
    </div>
  );
}
