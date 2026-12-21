import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Los menús de fila abiertos y quietos, para la Anatomía: el de verdad vive en un portal y solo existe
 * abierto, así que no se puede señalar. Copian las clases de `DropdownMenuContent` y sus ítems; cada
 * parte lleva su `data-anatomy-part`.
 */

export interface StillMenuItem {
  id: string;
  label: string;
  icon: IconName;
  danger?: boolean;
  blocked?: boolean;
  part?: string;
}

function ItemStill({ item }: { item: StillMenuItem }) {
  return (
    <div data-anatomy-part={item.part} className={cn("flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm", item.danger ? "text-destructive" : "text-popover-foreground", item.blocked && "opacity-50")}>
      <ThemaIcon name={item.icon} className="size-4 shrink-0" />
      {item.label}
    </div>
  );
}

export function MenuStill({ label, labelPart, items, dangerPart, className }: { label?: string; labelPart?: string; items: readonly StillMenuItem[]; dangerPart?: string; className?: string }) {
  const regular = items.filter((item) => !item.danger);
  const danger = items.filter((item) => item.danger);
  return (
    <div className={cn("w-56 rounded-xl bg-popover p-2 text-popover-foreground shadow-drawer ring-1 ring-foreground/10", className)}>
      {label && <p data-anatomy-part={labelPart} className="truncate px-2.5 py-1.5 text-xs font-medium text-text-muted">{label}</p>}
      {regular.map((item) => <ItemStill key={item.id} item={item} />)}
      {danger.length > 0 && (
        <div data-anatomy-part={dangerPart}>
          <div className="-mx-2 my-1 h-px bg-border" />
          {danger.map((item) => <ItemStill key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
