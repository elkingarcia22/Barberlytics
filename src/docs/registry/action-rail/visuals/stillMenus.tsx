import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Lo que abren las piezas de la barra, pintado abierto y quieto para la Anatomía: el popover de verdad
 * se monta en un portal fuera de la ficha y solo existe mientras está abierto, así que no se puede señalar.
 * Copian las clases de `RailOverflowMenu`, `RailSettingsMenu`, `ConfirmActionPopover` y `ActionFab`.
 * Cada parte lleva su `data-anatomy-part`.
 */

const PANEL = "rounded-2xl border border-primary/15 bg-surface-nav p-2 text-nav-foreground/60 shadow-rail";

export interface StillRow {
  id: string;
  label: string;
  icon: IconName;
  tone?: "danger";
  blocked?: boolean;
  active?: boolean;
  part?: string;
}

function RowStill({ row }: { row: StillRow }) {
  return (
    <div data-anatomy-part={row.part} className={cn("flex items-center gap-3 rounded-xl px-2.5 py-2", row.blocked && "opacity-40")}>
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", row.tone === "danger" ? "bg-status-negative/10 text-status-negative" : "bg-nav-foreground/5 text-nav-foreground/60")}>
        <ThemaIcon name={row.icon} className="size-4" />
      </span>
      <span className={cn("text-[13px] font-semibold tracking-tight", row.tone === "danger" ? "text-status-negative" : "text-nav-foreground")}>{row.label}</span>
      {row.active && <ThemaIcon name="check" className="ml-auto size-4 text-nav-foreground" />}
    </div>
  );
}

const OVERFLOW_ROWS: readonly StillRow[] = [
  { id: "duplicate", label: "Duplicar servicio", icon: "copy", part: "2" },
  { id: "share", label: "Compartir", icon: "share", part: "2" },
  { id: "archive", label: "Archivar", icon: "folderAdd", blocked: true, part: "3" },
  { id: "delete", label: "Eliminar", icon: "close", tone: "danger", part: "4" },
];

/** El menú «Más acciones» abierto: 2 las filas, 3 la bloqueada, 4 la destructiva. */
export function OverflowMenuStill() {
  return (
    <div className={cn("w-[248px]", PANEL)}>
      {OVERFLOW_ROWS.map((row) => <RowStill key={row.id} row={row} />)}
    </div>
  );
}

function SettingGroupStill({ label, part, rows, className }: { label: string; part: string; rows: readonly StillRow[]; className?: string }) {
  return (
    <div data-anatomy-part={part} className={className}>
      <p className="px-2.5 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-nav-foreground/35">{label}</p>
      {rows.map((row) => <RowStill key={row.id} row={row} />)}
    </div>
  );
}

/** Los ajustes de la barra abiertos: un grupo por marca. */
export function SettingsMenuStill() {
  return (
    <div className={cn("w-[240px]", PANEL)}>
      <SettingGroupStill part="1" label="Acciones" className="mb-1.5" rows={[{ id: "edit", label: "Editar acciones", icon: "sliders" }]} />
      <SettingGroupStill part="2" label="Orientación" rows={[{ id: "h", label: "Horizontal", icon: "rotateRight", active: true }, { id: "v", label: "Vertical", icon: "rotateRight" }]} />
      <SettingGroupStill part="3" label="Visibilidad" className="mt-1.5" rows={[{ id: "keep", label: "Mantener abierta", icon: "eyeOn", active: true }, { id: "hide", label: "Ocultar sola", icon: "eyeOff" }]} />
      <SettingGroupStill part="4" label="Dónde van las acciones" className="mt-1.5" rows={[{ id: "bar", label: "En esta barra", icon: "check", active: true }, { id: "screen", label: "En la pantalla", icon: "share" }]} />
    </div>
  );
}

/** La confirmación abierta: 2 el título, 3 la descripción, 4 los botones. */
export function ConfirmStill() {
  return (
    <div className="flex w-72 flex-col rounded-2xl border border-primary/15 bg-surface-nav p-3.5 text-nav-foreground shadow-rail">
      <p data-anatomy-part="2" className="text-[13px] font-semibold">¿Cancelar 2 citas?</p>
      <p data-anatomy-part="3" className="mt-1 text-[12px] leading-relaxed text-nav-foreground/60">Se libera el hueco y se avisa al cliente.</p>
      <div data-anatomy-part="4" className="mt-3 flex justify-end gap-2">
        <span className="rounded-lg px-3 py-1.5 text-[12px] font-semibold text-nav-foreground/70">Cancelar</span>
        <span className="rounded-lg bg-status-negative px-3 py-1.5 text-[12px] font-semibold text-white">Cancelar citas</span>
      </div>
    </div>
  );
}

const DATE_TOOLS: readonly IconName[] = ["filter", "sliders", "more"];
const PHONE_TABS: readonly IconName[] = ["home", "calendar", "sparkles", "users", "more"];

/** Dónde vive el botón en pantalla chica: 1 el botón, 2 los botones junto a la fecha, 3 el menú de abajo. */
export function FabPlaceStill() {
  return (
    <div className="relative h-[300px] w-[260px] overflow-hidden rounded-2xl border border-border/60 bg-surface" aria-hidden="true">
      <div className="flex h-12 items-center justify-between px-4">
        <span className="font-heading text-base font-semibold text-text-primary">Hoy, 30 dic</span>
        <span data-anatomy-part="2" className="flex items-center gap-1 text-text-primary">
          {DATE_TOOLS.map((icon) => (
            <span key={icon} className="flex size-8 items-center justify-center rounded-full border border-border/60">
              <ThemaIcon name={icon} className="size-4" />
            </span>
          ))}
        </span>
      </div>
      <div className="space-y-3 px-4 pt-2">
        {["w-32", "w-24", "w-28", "w-20"].map((width) => <span key={width} className={cn("block h-3 rounded-full bg-surface-subtle", width)} />)}
      </div>
      <span data-anatomy-part="1" className="absolute bottom-16 right-4 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-rail">
        <ThemaIcon name="calendarAdd" className="text-current size-6" />
      </span>
      <div data-anatomy-part="3" className="absolute inset-x-0 bottom-0 flex h-12 items-center justify-around border-t border-border/60 bg-surface text-text-muted">
        {PHONE_TABS.map((icon) => <ThemaIcon key={icon} name={icon} className="size-5" />)}
      </div>
    </div>
  );
}

/** Lo que no se hace: un «⋮» flotante, que esconde las acciones y no dice cuál es la principal. */
export function FabFloatingMenuStill() {
  return (
    <div className="flex w-[200px] justify-end p-4" aria-hidden="true">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-rail">
        <ThemaIcon name="more" className="text-current size-6" />
      </span>
    </div>
  );
}

/** La pieza abierta encima de su barra, como se ve al tocarla. */
export function OpenAbove({ menu, children }: { menu: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-end gap-3">
      {menu}
      {children}
    </div>
  );
}

/** El tooltip de un botón de la barra, quieto encima de ella: el de verdad sale en un portal al pasar el puntero. */
export function RailTooltipStill({ label, part, className }: { label: string; part: string; className?: string }) {
  return (
    <span data-anatomy-part={part} className={cn("relative inline-flex w-fit rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-premium", className)}>
      {label}
      <span aria-hidden="true" className="absolute -bottom-1 left-4 size-2.5 rotate-45 rounded-[2px] bg-foreground" />
    </span>
  );
}
