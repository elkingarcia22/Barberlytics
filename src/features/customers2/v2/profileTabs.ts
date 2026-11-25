/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). */
export const PROFILE_TABS = ["resumen", "recorrido", "visitas", "fidelidad", "contacto"] as const;

export type ProfileTab = (typeof PROFILE_TABS)[number];
