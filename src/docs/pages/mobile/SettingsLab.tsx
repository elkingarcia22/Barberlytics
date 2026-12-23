import * as React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { PERSON_SETTINGS, type PersonSettingId } from "./accessibilityData";

/** Los ajustes que la persona ya puso en su teléfono, y cómo cambia la app con cada uno. */
export function SettingsLab() {
  const [on, setOn] = React.useState<ReadonlySet<PersonSettingId>>(new Set());
  const [isSheetOpen, setSheetOpen] = React.useState(false);
  const toggle = (id: PersonSettingId, isOn: boolean) => setOn((prev) => new Set(isOn ? [...prev, id] : [...prev].filter((item) => item !== id)));
  return (
    <GlowCard className="grid md:grid-cols-2">
      <ul className="flex flex-col divide-y divide-border/50 p-5">
        {PERSON_SETTINGS.map((setting) => (
          <li key={setting.id}>
            <label className="flex cursor-pointer items-start justify-between gap-4 py-4">
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-text-primary">{setting.name}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-text-secondary">{setting.does}</span>
                <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  {setting.where}
                  <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono">{setting.code}</code>
                </span>
              </span>
              <Switch aria-label={setting.name} className="mt-1" checked={on.has(setting.id)} onCheckedChange={(isOn) => toggle(setting.id, isOn)} />
            </label>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-center border-t border-border/50 bg-surface-subtle p-6 md:border-l md:border-t-0">
        <div className={cn("relative flex h-96 w-full max-w-[280px] flex-col overflow-hidden rounded-3xl border border-border/60 bg-background", on.has("gray") && "grayscale")}>
          <span aria-hidden className={cn("absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/30 to-transparent transition-opacity duration-normal motion-reduce:transition-none", on.has("contrast") && "opacity-0")} />
          <div inert={isSheetOpen} className={cn("relative flex flex-1 flex-col gap-4 p-5", isSheetOpen && "opacity-40")}>
            <p className={cn("font-heading text-2xl text-text-primary", on.has("bold") ? "font-extrabold" : "font-bold")}>Hoy</p>
            <Row name="Carlos Pérez" status="Confirmada" variant="positive" isBold={on.has("bold")} />
            <Row name="Mateo Vargas" status="Por confirmar" variant="warning" isBold={on.has("bold")} />
            <Row name="Julián Mora" status="No vino" variant="negative" isBold={on.has("bold")} />
            <Button className={cn("mt-auto h-11 w-full", on.has("bold") && "font-bold")} onClick={() => setSheetOpen(true)}>
              Abrir una hoja
            </Button>
          </div>
          <div
            inert={!isSheetOpen}
            className={cn(
              "absolute inset-x-0 bottom-0 flex flex-col gap-4 rounded-t-3xl border-t border-border bg-popover p-5 shadow-drawer",
              isSheetOpen ? "translate-y-0" : "translate-y-full",
              !on.has("motion") && "transition-transform duration-slow ease-out-expo motion-reduce:transition-none"
            )}
          >
            <p className={cn("text-[15px] text-text-primary", on.has("bold") ? "font-bold" : "font-semibold")}>Cita de Carlos Pérez</p>
            <p className={cn("text-sm text-text-secondary", on.has("bold") && "font-medium")}>{on.has("motion") ? "Apareció en su sitio, sin recorrido." : "Subió desde abajo: de ahí viene y por ahí se va."}</p>
            <Button variant="outline" className="h-11 w-full" onClick={() => setSheetOpen(false)}>
              Cerrar
            </Button>
          </div>
        </div>
      </div>
    </GlowCard>
  );
}

function Row({ name, status, variant, isBold }: { name: string; status: string; variant: "positive" | "warning" | "negative"; isBold: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
      <span className={cn("text-[15px] text-text-primary", isBold ? "font-semibold" : "font-medium")}>{name}</span>
      <StatusBadge status={status} vocabulary={{ [status]: variant }} />
    </div>
  );
}
