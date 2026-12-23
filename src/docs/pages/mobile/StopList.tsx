import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import type { PieceStop } from "./usageData";

interface StopListProps {
  label: string;
  stops: readonly PieceStop[];
  openId: string;
  onOpen: (id: string) => void;
}

/** Los casos para elegir: una columna y, en el teléfono, una tira que se desliza. */
export function StopList({ label, stops, openId, onOpen }: StopListProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
      {stops.map((stop) => {
        const isOpen = stop.id === openId;
        return (
          <button
            key={stop.id}
            type="button"
            aria-pressed={isOpen}
            onClick={() => onOpen(stop.id)}
            className={cn("flex shrink-0 items-center gap-3 rounded-2xl p-3 text-left transition-colors lg:shrink lg:items-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isOpen ? "bg-primary/10" : "hover:bg-muted/60")}
          >
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors", isOpen ? "bg-primary text-primary-foreground" : "bg-muted text-text-secondary")}>
              <ThemaIcon name={stop.icon} tone={isOpen ? "inverse" : "muted"} className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-text-primary">{stop.title}</span>
              <span className="mt-0.5 hidden text-sm leading-relaxed text-text-secondary lg:block">{stop.scene}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
