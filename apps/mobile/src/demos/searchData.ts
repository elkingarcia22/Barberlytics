import { router } from "expo-router";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { toast } from "~/vaho/feedback";
import type { SearchNavigateItem, SearchObjectItem } from "~/vaho/search";

/**
 * Lo que hay para buscar mientras la app no tiene datos reales (fase 5): unos clientes y las pestañas.
 * Cuando lleguen, `app/buscar.tsx` lo pide al núcleo.
 */
const CLIENTS = [
  { id: "c1", name: "Carlos Pérez", phone: "+57 300 100 4000", last: "Hace 12 días" },
  { id: "c2", name: "Mateo Vargas", phone: "+57 300 129 5073", last: "Hace 24 días" },
  { id: "c3", name: "Andrés Gómez", phone: "+57 301 555 0199", last: "Ayer" },
  { id: "c4", name: "Julián Mejía", phone: "+57 310 222 3344", last: "Hace 2 meses" },
  { id: "c5", name: "Santiago Quintero", phone: "+57 315 909 1212", last: "Hoy" },
];

export const DEMO_SEARCH_OBJECTS: readonly SearchObjectItem[] = CLIENTS.map((c) => ({
  id: c.id,
  title: c.name,
  meta: [c.phone, c.last],
  keywords: [c.phone],
  kind: "Cliente",
  group: "Clientes",
  onSelect: () => toast(`Abrir la ficha de ${c.name}`),
}));

const TAB_ROUTES = {
  inicio: "/inicio",
  agenda: "/agenda",
  clientes: "/clientes",
  caja: "/caja",
  cartera: "/cartera",
  pago: "/pago",
  clipper: "/clipper",
  mas: "/mas",
} as const;

export const DEMO_SEARCH_NAVIGATE: readonly SearchNavigateItem[] = [
  ...Object.values(MOBILE_TABS).map((tab) => ({
    id: `tab-${tab.id}`,
    path: [tr(tab.label)],
    onSelect: () => router.navigate(TAB_ROUTES[tab.id]),
  })),
  { id: "mas-nomina", path: ["Más", "Nómina"], onSelect: () => router.navigate("/mas") },
  { id: "mas-servicios", path: ["Más", "Servicios"], onSelect: () => router.navigate("/mas") },
];

export const DEMO_ASK_SUGGESTIONS = ["¿Quién no ha vuelto hace más de 6 semanas?", "¿Cuánto llevo vendido hoy?"];
