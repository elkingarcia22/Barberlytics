import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * La lista corta de los exploradores de Empezar: una línea por elemento, con su grupo pegado arriba, dentro de
 * un alto fijo. Lo elegido se ve al lado, así que la página no crece con la lista. Con ↑ y ↓ se recorre.
 */
export interface PickItem {
  id: string;
  label: React.ReactNode;
  group: string;
  /** El color del punto: dice de qué clase es. */
  tone: string;
  /** Lo que dice el punto, para quien no lo ve. */
  toneLabel: string;
  /** Una segunda línea, cuando el nombre solo no basta. */
  detail?: string;
}

interface PickListProps {
  items: readonly PickItem[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  label: string;
  empty: string;
  className?: string;
}

const STEP_OF: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

/** Lleva la fila a la vista moviendo solo la lista, nunca la página. */
function revealRow(list: HTMLElement, row: HTMLElement) {
  const box = list.getBoundingClientRect();
  const item = row.getBoundingClientRect();
  const isVisible = item.top >= box.top + row.offsetHeight && item.bottom <= box.bottom;
  if (!isVisible) list.scrollTop += item.top - box.top - (box.height - item.height) / 2;
}

export function PickList({ items, selectedId, onSelect, label, empty, className }: PickListProps) {
  const list = React.useRef<HTMLDivElement>(null);
  const groups = [...new Set(items.map((item) => item.group))];

  React.useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list.current && row) revealRow(list.current, row);
  }, [selectedId]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = STEP_OF[event.key];
    if (!step) return;
    event.preventDefault();
    const next = items[items.findIndex((item) => item.id === selectedId) + step];
    if (!next) return;
    onSelect(next.id);
    list.current?.querySelector<HTMLElement>(`[data-pick="${CSS.escape(next.id)}"]`)?.focus({ preventScroll: true });
  };

  if (items.length === 0) return <p className={cn("p-6 text-sm text-text-muted", className)}>{empty}</p>;
  return (
    <div ref={list} role="listbox" aria-label={label} tabIndex={-1} onKeyDown={onKeyDown} className={cn("overflow-y-auto overscroll-contain px-2 pb-2", className)}>
      {groups.map((group) => {
        const own = items.filter((item) => item.group === group);
        return (
          <div key={group} role="group" aria-label={group}>
            <p aria-hidden className="sticky top-0 z-raised flex justify-between bg-popover px-3 pb-1.5 pt-3 text-xs font-semibold text-text-muted">
              {group}
              <span className="font-mono font-normal tabular-nums">{own.length}</span>
            </p>
            {own.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-pick={item.id}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    isSelected ? "bg-primary/15 font-medium text-text-primary" : "text-text-secondary hover:bg-muted/60 hover:text-text-primary"
                  )}
                >
                  <span className={cn("size-2 shrink-0 rounded-full", item.tone)}>
                    <span className="sr-only">{item.toneLabel}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {item.detail && <span className="block truncate text-xs font-normal text-text-muted">{item.detail}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
