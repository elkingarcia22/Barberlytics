import type { AppMessageKey } from "@/app/i18n/types";

/** Las pestañas de la ficha del cliente, en la URL (`?pestana=`). El Resumen va primero y es la que abre. */
export const PROFILE_TABS = ["resumen", "metricas", "perfil", "visitas", "cortes", "relacion"] as const;

export type ProfileTab = (typeof PROFILE_TABS)[number];

/** Pestañas que ya no existen y a cuál llevan sus enlaces viejos: el recorrido vive en Visitas y «Resumen 2» es Métricas. */
export const FORMER_TABS: Readonly<Record<string, ProfileTab>> = { recorrido: "visitas", "resumen-2": "metricas" };

/** El nombre de cada pestaña. */
export const PROFILE_TAB_KEYS: Readonly<Record<ProfileTab, AppMessageKey>> = {
  resumen: "book.tab.summary",
  metricas: "book.tab.metrics",
  perfil: "book.tab.profile",
  visitas: "book.tab.visits",
  cortes: "book.tab.cuts",
  relacion: "book.v2.tab.relationship",
};
