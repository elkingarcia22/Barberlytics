/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["resumen", "perfil", "visitas", "cortes", "relacion"] as const;

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive en Visitas y «Resumen 2» es ahora el Resumen. */
export const FORMER_TABS: Readonly<Record<string, (typeof PROFILE_TABS)[number]>> = { recorrido: "visitas", "resumen-2": "resumen" };

export type ProfileTab = (typeof PROFILE_TABS)[number];

