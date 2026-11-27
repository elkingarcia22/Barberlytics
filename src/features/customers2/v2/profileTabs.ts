/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["metricas", "perfil", "visitas", "cortes", "relacion"] as const;

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive en Visitas y el Resumen (y «Resumen 2») es ahora Métricas. */
export const FORMER_TABS: Readonly<Record<string, (typeof PROFILE_TABS)[number]>> = { recorrido: "visitas", resumen: "metricas", "resumen-2": "metricas" };

export type ProfileTab = (typeof PROFILE_TABS)[number];

