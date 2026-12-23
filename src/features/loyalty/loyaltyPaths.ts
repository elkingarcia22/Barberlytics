/**
 * Fidelización (docs/FIDELIZACION.md): su propio módulo del menú desde el 2026-12-14. Antes eran dos pestañas de
 * Clientes (Fidelización y Satisfacción). Lo que hacemos por gusto —momentos y campañas— y lo que opinan de su
 * visita van juntos: las dos cosas dicen si el cliente quiere volver. Seguimiento (que vuelva a su ritmo y quien
 * falla seguido) se queda en Clientes.
 */
export const LOYALTY_TABS = ["satisfaction", "moments", "campaigns", "summary"] as const;
export type LoyaltyTab = (typeof LOYALTY_TABS)[number];

/** La raíz del módulo, la del menú: abre la primera pestaña. Métricas va al final desde el 2026-12-16. */
export const LOYALTY_ROOT = "/fidelizacion";

export const LOYALTY_PATH: Readonly<Record<LoyaltyTab, string>> = {
  summary: "/fidelizacion/metricas",
  satisfaction: "/fidelizacion/satisfaccion",
  moments: "/fidelizacion/momentos",
  campaigns: "/fidelizacion/campanas",
};
