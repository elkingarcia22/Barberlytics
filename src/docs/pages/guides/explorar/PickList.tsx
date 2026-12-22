import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * La lista corta de los exploradores de Empezar: los grupos en acordeón, uno abierto a la vez, dentro de un
 * alto fijo. Lo elegido se ve al lado, así que la página no crece con la lista. Con ↑ y ↓ se recorre.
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
  /** Al buscar: todos los grupos abiertos, para ver lo encontrado sin abrir uno a uno. */
  isSearching?: boolean;
  /** Arranca con todos los grupos cerrados, también el de lo elegido. */
  startsClosed?: boolean;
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

export function PickList({ items, selectedId, onSelect, label, empty, isSearching = false, startsClosed = false, className }: PickListProps) {
  const list = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const groups = [...new Set(items.map((item) => item.group))];
  const selectedGroup = items.find((item) => item.id === selectedId)?.group;
  const [openGroup, setOpenGroup] = React.useState(startsClosed ? undefined : selectedGroup);
  // Lo elegido puede cambiar desde fuera (el calendario, un filtro): su grupo se abre con él.
  const [lastSelectedId, setLastSelectedId] = React.useState(selectedId);
  if (lastSelectedId !== selectedId) {
    setLastSelectedId(selectedId);
    setOpenGroup(selectedGroup);
  }

  React.useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[data-pick][aria-pressed="true"]');
    if (list.current && row) revealRow(list.current, row);
  }, [selectedId]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = STEP_OF[event.key];
    if (!step || !list.current) return;
    event.preventDefault();
    const stops = Array.from(list.current.querySelectorAll<HTMLElement>("button"));
    stops[stops.indexOf(event.target as HTMLElement) + step]?.focus();
  };

  if (items.length === 0) return <p className={cn("p-6 text-sm text-text-muted", className)}>{empty}</p>;
  return (
    <div ref={list} role="group" aria-label={label} onKeyDown={onKeyDown} className={cn("overflow-y-auto overscroll-contain p-2", className)}>
      {groups.map((group, index) => {
        const own = items.filter((item) => item.group === group);
        const isOpen = isSearching || groups.length === 1 || group === openGroup;
        const panelId = `${listId}-${index}`;
        return (
          <div key={group} className="border-b border-border/40 last:border-b-0">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                onClick={() => setOpenGroup(isOpen ? undefined : group)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left font-body text-sm font-semibold transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  isOpen ? "text-text-primary" : "text-text-secondary"
                )}
              >
                <span className="min-w-0 flex-1 truncate">{group}</span>
                <span className="font-mono text-xs font-normal tabular-nums text-text-muted">{own.length}</span>
                <ThemaIcon name="chevronDown" size="xs" tone="muted" className={cn("transition-transform duration-normal motion-reduce:transition-none", isOpen && "rotate-180")} />
              </button>
            </h3>
            {isOpen && (
              <ul id={panelId} className="dos-rise pb-2">
                {own.map((item) => (
                  <li key={item.id}>
                    <PickRow item={item} isSelected={item.id === selectedId} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PickRow({ item, isSelected, onSelect }: { item: PickItem; isSelected: boolean; onSelect: (id: string) => void }) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      data-pick={item.id}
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
}
