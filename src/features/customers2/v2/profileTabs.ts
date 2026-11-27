/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["resumen", "perfil", "visitas", "cortes", "relacion"] as const;

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive en Visitas y «Resumen 2» es ahora el Resumen. */
export const FORMER_TABS: Readonly<Record<string, (typeof PROFILE_TABS)[number]>> = { recorrido: "visitas", "resumen-2": "resumen" };

export type ProfileTab = (typeof PROFILE_TABS)[number];

/**
 * Las dos versiones de la ficha, elegibles con el selector junto a las pestañas (`?ficha=`):
 * - `juntas`: el Resumen reúne todas las cifras y gráficas y «Perfil» cuenta quién es; Visitas y Fidelidad quedan sin cifras.
 * - `repartidas`: sin «Perfil»; el Resumen es el de antes y cada pestaña trae sus propias cifras.
 */
export const PROFILE_VERSIONS = ["juntas", "repartidas"] as const;
export type ProfileVersion = (typeof PROFILE_VERSIONS)[number];

/** Las pestañas que muestra cada versión (las dos abren en el Resumen). */
export function tabsOf(version: ProfileVersion): readonly ProfileTab[] {
  return version === "juntas" ? PROFILE_TABS : PROFILE_TABS.filter((tab) => tab !== "perfil");
}
