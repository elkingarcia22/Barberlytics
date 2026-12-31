import type { TeamRole } from "@/features/team/types";

/** Las pestañas de Métricas y quién ve cada una. Puro: lo lee también la app móvil. */
export const METRICS_TABS = ["business", "customers", "barbers", "marketing", "insights"] as const;
export type MetricsTab = (typeof METRICS_TABS)[number];

/**
 * Las pestañas que ve cada rol (docs/roles/02-metricas-caja-nomina.md):
 * - el barbero por comisión, como en producción: Negocio, Clientes y Barberos, con sus cifras;
 * - el de renta, lo mismo más Marketing (sus reservas online): es su negocio;
 * - la IA (salud, riesgo de clientes, capacidad) son las alertas del dueño: ningún barbero la ve.
 */
export function metricsTabsFor(role: TeamRole): readonly MetricsTab[] {
  if (role === "barbero-comision") return ["business", "customers", "barbers"];
  if (role === "barbero-renta") return ["business", "customers", "barbers", "marketing"];
  return METRICS_TABS;
}

/** Sin ficha de equipo no hay «lo suyo»: se pide un barbero que no existe y no sale nada de nadie. */
export const NO_MEMBER = "none";
