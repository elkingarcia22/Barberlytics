/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["resumen-2", "resumen", "visitas", "cortes", "relacion"] as const;

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive ahora en Visitas. */
export const FORMER_TABS: Readonly<Record<string, (typeof PROFILE_TABS)[number]>> = { recorrido: "visitas" };

export type ProfileTab = (typeof PROFILE_TABS)[number];

/**
 * Las dos versiones de la ficha, elegibles con el selector junto a las pestañas (`?ficha=`):
 * - `juntas`: «Resumen 2» reúne todas las cifras y gráficas; Resumen, Visitas y Fidelidad quedan sin ellas.
 * - `repartidas`: sin «Resumen 2»; cada pestaña trae sus propias cifras, como antes.
 */
export const PROFILE_VERSIONS = ["juntas", "repartidas"] as const;
export type ProfileVersion = (typeof PROFILE_VERSIONS)[number];

/** Las pestañas que muestra cada versión (las dos abren en el Resumen). */
export function tabsOf(version: ProfileVersion): readonly ProfileTab[] {
  return version === "juntas" ? PROFILE_TABS : PROFILE_TABS.filter((tab) => tab !== "resumen-2");
}
