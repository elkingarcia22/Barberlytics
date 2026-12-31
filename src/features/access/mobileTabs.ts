import type { Localized } from "@/i18n/localized";
import type { TeamRole } from "@/features/team/types";
import { canOpen, type Access, type AccessArea } from "./access";

/**
 * Las pestañas de abajo en el teléfono: la app de iOS y Android y la web por debajo de 1024 px
 * calculan las mismas desde aquí. Una sola app para todos los roles: cada rol ve sus destinos diarios
 * (como máximo tres), Clipper en el centro y «Más», con el resto de lo que puede abrir.
 *
 * Se calculan una vez, al entrar: las pestañas nativas no se pueden añadir ni quitar en caliente, así
 * que cambiar de rol o de sucursal vuelve a montar la app (docs/movil/olas/ola-a.md, decisión 4).
 * Es lógica pura: la lee la app (`src/mobile-shared.json`), no puede tocar el DOM.
 */

export type MobileTabId = "inicio" | "agenda" | "clientes" | "caja" | "cartera" | "pago" | "clipper" | "mas";

export interface MobileTab {
  id: MobileTabId;
  /** La ruta de la web: la misma pantalla en las dos. Clipper y «Más» no navegan en la web: abren el chat y el menú. */
  href: string;
  label: Localized<string>;
  /** Concepto del registro de iconos (la web y el contenido de la app). */
  icon: string;
  /** Símbolo del sistema para la barra de iOS (SF Symbols): la barra es cromo del sistema. */
  sf: { default: string; selected: string };
  /** Símbolo de Material para la barra de Android. */
  md: string;
  /** El área que la abre; Clipper y «Más» no tienen. */
  area?: AccessArea;
}

/** Todas las pestañas posibles, en el orden en que aparecen. */
export const MOBILE_TABS: Readonly<Record<MobileTabId, MobileTab>> = {
  inicio: { id: "inicio", href: "/metricas", label: { es: "Inicio", en: "Home" }, icon: "home", sf: { default: "house", selected: "house.fill" }, md: "home", area: "metrics" },
  agenda: { id: "agenda", href: "/calendario", label: { es: "Agenda", en: "Schedule" }, icon: "calendar", sf: { default: "calendar", selected: "calendar" }, md: "calendar_month", area: "calendar" },
  clientes: { id: "clientes", href: "/clientes", label: { es: "Clientes", en: "Clients" }, icon: "users", sf: { default: "person.2", selected: "person.2.fill" }, md: "group", area: "customers" },
  caja: { id: "caja", href: "/transacciones", label: { es: "Caja", en: "Sales" }, icon: "cashRegister", sf: { default: "creditcard", selected: "creditcard.fill" }, md: "point_of_sale", area: "transactions" },
  cartera: { id: "cartera", href: "/mi-cartera", label: { es: "Mi cartera", en: "My clients" }, icon: "loyalClients", sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" }, md: "account_circle", area: "myPortfolio" },
  pago: { id: "pago", href: "/mi-pago", label: { es: "Mi pago", en: "My pay" }, icon: "wallet", sf: { default: "banknote", selected: "banknote.fill" }, md: "payments", area: "myPay" },
  clipper: { id: "clipper", href: "/clipper", label: { es: "Clipper", en: "Clipper" }, icon: "sparkles", sf: { default: "sparkles", selected: "sparkles" }, md: "auto_awesome" },
  mas: { id: "mas", href: "/mas", label: { es: "Más", en: "More" }, icon: "more", sf: { default: "ellipsis.circle", selected: "ellipsis.circle.fill" }, md: "more_horiz" },
};

/** Los destinos diarios de cada rol (al dueño, Caja le queda en «Más» y en Inicio), antes de mirar sus permisos. El primero es donde aterriza. */
const DAILY: Readonly<Record<TeamRole, readonly MobileTabId[]>> = {
  owner: ["inicio", "agenda", "clientes"],
  admin: ["inicio", "agenda", "clientes"],
  recepcion: ["agenda", "clientes", "caja"],
  "barbero-comision": ["agenda", "cartera", "pago"],
  "barbero-renta": ["agenda", "cartera", "pago"],
};

/** Con qué se rellena el sitio de un destino diario que sus permisos le quitan, en este orden. */
const FALLBACK: readonly MobileTabId[] = ["inicio", "agenda", "clientes", "caja"];

/** Si el rol tiene ese destino de pestaña propia. Lo que no, se abre desde «Más». */
export function hasOwnTab(role: TeamRole, id: MobileTabId): boolean {
  return DAILY[role].includes(id);
}

/** Lo máximo que admite Android y lo que pide Material (de tres a cinco). */
export const MAX_MOBILE_TABS = 5;

/**
 * Las pestañas de una persona: sus destinos diarios que sus permisos dejan abrir, Clipper en el centro
 * y «Más» al final. Un permiso quitado cede su sitio al siguiente destino que sí puede abrir; nunca quedan más de cinco.
 */
export function mobileTabsFor(access: Access): readonly MobileTab[] {
  const own = DAILY[access.role];
  const daily = [...own, ...FALLBACK.filter((id) => !own.includes(id))]
    .map((id) => MOBILE_TABS[id])
    .filter((tab) => !tab.area || canOpen(access, tab.area))
    .slice(0, own.length);
  const middle = Math.ceil(daily.length / 2);
  return [...daily.slice(0, middle), MOBILE_TABS.clipper, ...daily.slice(middle), MOBILE_TABS.mas];
}

/** Lo que va en «Más»: lo que la persona puede abrir y no tiene pestaña propia. */
export interface MoreEntry {
  area: AccessArea;
  href: string;
  label: Localized<string>;
  icon: string;
}

const MORE: readonly MoreEntry[] = [
  { area: "metrics", href: "/metricas", label: { es: "Métricas", en: "Metrics" }, icon: "chart" },
  { area: "calendar", href: "/calendario", label: { es: "Agenda", en: "Schedule" }, icon: "calendar" },
  { area: "customers", href: "/clientes", label: { es: "Clientes", en: "Clients" }, icon: "users" },
  { area: "transactions", href: "/transacciones", label: { es: "Transacciones", en: "Transactions" }, icon: "cashRegister" },
  { area: "customers", href: "/fidelizacion", label: { es: "Fidelización", en: "Loyalty" }, icon: "loyalty" },
  { area: "team", href: "/usuarios", label: { es: "Equipo", en: "Team" }, icon: "barberChair" },
  { area: "services", href: "/servicios", label: { es: "Servicios", en: "Services" }, icon: "scissors" },
  { area: "products", href: "/productos", label: { es: "Productos", en: "Products" }, icon: "layers" },
  { area: "expenses", href: "/gastos", label: { es: "Gastos", en: "Expenses" }, icon: "expense" },
  { area: "payroll", href: "/nomina", label: { es: "Nómina", en: "Payroll" }, icon: "payroll" },
  { area: "settings", href: "/configuracion", label: { es: "Configuración", en: "Settings" }, icon: "settings" },
];

export function moreEntriesFor(access: Access, tabs: readonly MobileTab[] = mobileTabsFor(access)): readonly MoreEntry[] {
  const inTabs = new Set(tabs.map((tab) => tab.href));
  return MORE.filter((entry) => !inTabs.has(entry.href) && canOpen(access, entry.area));
}
