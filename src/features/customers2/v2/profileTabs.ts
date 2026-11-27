/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["resumen-2", "resumen", "visitas", "cortes", "relacion"] as const;

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive ahora en Visitas. */
export const FORMER_TABS: Readonly<Record<string, (typeof PROFILE_TABS)[number]>> = { recorrido: "visitas" };

export type ProfileTab = (typeof PROFILE_TABS)[number];
