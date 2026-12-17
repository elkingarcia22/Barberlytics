import * as React from "react";
import { ActionRailShell, RailButton, RailPrimaryAction } from "@/components/action-rail";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { RailFrame } from "../railDemo";

/**
 * Piezas comunes de las fichas de la barra de acciones: iconos del sistema al tamaño de la barra,
 * la clientela de la barbería para marcar filas y el número de cada parte en las anatomías.
 */

/** Un icono de la barra: 20 px, como el resto de botones de la pastilla. */
export function railIcon(name: IconName) {
  return <ThemaIcon name={name} className="size-5" />;
}

/** El icono de la acción principal, un poco más chico porque va junto a su rótulo. */
export function primaryIcon(name: IconName = "plus") {
  return <ThemaIcon name={name} className="size-4" />;
}

export const NOOP = () => undefined;

/** El asa sin gesto: para dibujar la barra quieta en Tipos y Estados. */
export const STILL_GRIP = {
  isDragging: false,
  onPointerDown: NOOP,
  onPointerMove: NOOP,
  onPointerUp: NOOP,
  onPointerCancel: NOOP,
  onDoubleClick: NOOP,
} as const;

/** La lista de clientes de hoy, para que la barra tenga algo que marcar. */
export const CLIENTS = [
  { id: "c1", name: "Santiago Pérez", detail: "Corte clásico · 10:00 a. m." },
  { id: "c2", name: "Mateo Rojas", detail: "Fade y barba · 11:30 a. m." },
  { id: "c3", name: "Andrés Gómez", detail: "Arreglo de barba · 1:00 p. m." },
  { id: "c4", name: "Julián Torres", detail: "Corte niño · 3:30 p. m." },
] as const;

export function useClientSelection(initial: readonly string[] = []) {
  const [selected, setSelected] = React.useState<readonly string[]>(initial);
  const toggle = React.useCallback((id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);
  const clear = React.useCallback(() => setSelected([]), []);
  return { selected, toggle, clear } as const;
}

/** Las filas con su casilla: la selección que alimenta a la barra. */
export function ClientRows({ selected, onToggle, className, rows = CLIENTS.length }: { selected: readonly string[]; onToggle: (id: string) => void; className?: string; rows?: number }) {
  return (
    <div className={cn("space-y-1", className)}>
      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Clientes de hoy</p>
      {CLIENTS.slice(0, rows).map((client) => {
        const isChecked = selected.includes(client.id);
        return (
          <label key={client.id} className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-surface-subtle", isChecked && "bg-primary/5")}>
            <input type="checkbox" checked={isChecked} onChange={() => onToggle(client.id)} className="size-4 accent-[var(--color-brand)]" />
            <span className="flex-1 font-medium text-text-primary">{client.name}</span>
            <span className="text-xs text-text-muted">{client.detail}</span>
          </label>
        );
      })}
    </div>
  );
}

/** El número de una parte en las anatomías, encima de la pieza que nombra. */
export function Mark({ n, children, className }: { n: number; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-flex", className)}>
      {children}
      <span aria-hidden className="pointer-events-none absolute -top-3 left-1/2 z-raised flex size-5 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card">
        {n}
      </span>
    </span>
  );
}

/**
 * La barra de verdad recogida en su pastilla (`isBlocked`), dentro de un marco sin borde que la
 * contiene: así se ve en una tarjeta en vez de pegarse al borde de la ventana.
 */
export function CollapsedShell({ height = 110, className }: { height?: number; className?: string }) {
  return (
    <RailFrame height={height} className={cn("w-[260px] border-0 bg-transparent", className)}>
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <ActionRailShell
          isBlocked
          persistent={
            <>
              <RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} />
              <RailPrimaryAction icon={primaryIcon()} label="Nuevo cliente" />
            </>
          }
        />
      </div>
    </RailFrame>
  );
}

export const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;
