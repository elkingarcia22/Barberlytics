import type { RailActionGroupId } from "@/components/action-rail/railGroups";
import type { RailTierAction } from "@/components/action-rail/railTiers";
import type { IconName } from "@/icons/iconTypes";
import { toast } from "~/vaho/feedback";
import { confirm } from "~/vaho/overlays";

/** En qué bloque de la hoja de «Más acciones» va: lo que cambia la vista, lo que se hace o los ajustes. */
export type ActionGroupId = RailActionGroupId;

/**
 * Una acción de pantalla o de selección. Se declara igual que en la web (`RailActionSpec`) y se reparte
 * con la misma regla (`railTiers.ts`); cambia que el icono es su nombre en el registro.
 */
export interface RailAction extends RailTierAction {
  id: string;
  icon: IconName;
  tone?: "default" | "danger";
  /** La principal crea algo («Nueva cita»). */
  create?: boolean;
  /** Su bloque en la hoja de «Más acciones». Por defecto, «Acciones», o «Ver» si es un filtro. */
  group?: ActionGroupId;
  /** En la hoja, a la derecha: cómo está ahora («Semana», «2 puestos»). */
  value?: string;
  /** Está puesta o elegida: lleva el visto. Con `false` se lee como una opción sin marcar. */
  active?: boolean;
  /** Por qué no se puede ahora. Sigue a la vista y tocarla lo dice. */
  blockedReason?: string | null;
  /** En curso: gira y no responde. */
  pending?: boolean;
  /** Pregunta antes. Para lo que no tiene vuelta. */
  confirm?: { title: string; description?: string; confirmLabel?: string; cancelLabel?: string };
  onSelect?: () => void;
}

/** Tocar una acción: dice por qué no se puede, pregunta si hace falta y la hace. Devuelve si se hizo. */
export async function runAction(action: RailAction): Promise<boolean> {
  if (action.blockedReason) {
    toast.info(action.blockedReason);
    return false;
  }
  if (action.confirm) {
    const { title, description, confirmLabel = action.label, cancelLabel } = action.confirm;
    if (!(await confirm({ title, message: description, confirmLabel, cancelLabel, destructive: action.tone === "danger" }))) return false;
  }
  action.onSelect?.();
  return true;
}
