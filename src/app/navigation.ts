import { iconComponent } from "@/icons";
import type { NavEntry, NavIcon, SettingsGroup } from "@/components/app-shell";
import { buildSettingsGroups, SETTINGS_ALL } from "@/features/settings/settingsCatalog";
import { canOpen, type Access, type AccessArea } from "@/features/access";
import type { AppMessageKey } from "./i18n/types";

/**
 * Árbol de navegación de la aplicación. Cada nodo lleva su `path`; el shell
 * lo entrega en `onNavigate` y la app decide cómo navegar.
 *
 * Solo está aquí lo que se abre a diario para atender la barbería. Lo que se
 * ajusta una vez —impuestos, propinas, permisos, sucursales— va aparte, en
 * «Ajustes» (`withSettings`): plegado al final, sin competir con Calendario o Clientes.
 *
 * Los rótulos son **claves**, no texto: el árbol se arma una vez y quien lo
 * monta (AppLayout) los traduce con el idioma activo. Escribirlos aquí en
 * español los dejaría fijos para siempre.
 */
type NavTemplate =
  | {
      kind: "item";
      id: string;
      labelKey: AppMessageKey;
      icon: NavIcon;
      path: string;
      area?: AccessArea;
      /** Solo quien ve las cifras de dinero y no es barbero (dueño y administrador). */
      managers?: boolean;
    }
  | {
      kind: "item";
      id: string;
      labelKey: AppMessageKey;
      icon: NavIcon;
      area?: AccessArea;
      /** `managers`: solo quien ve las cifras de dinero y no es barbero (dueño y administrador). */
      children: readonly { id: string; labelKey: AppMessageKey; path: string; managers?: boolean }[];
    }
  | { kind: "group"; labelKey: AppMessageKey };

// Los glifos son objetos de la barbería —el bigote para el equipo, la caja registradora para las
// transacciones, el champú para los productos—, no los genéricos de una app de oficina.
const NAV_TEMPLATE: readonly NavTemplate[] = [
  { kind: "item", id: "inicio", labelKey: "nav.home", icon: iconComponent("barbershop"), path: "/metricas", area: "metrics" },
  // El pago del propio barbero: «Lo que llevo» si cobra comisión, «Mi negocio» si paga renta.
  { kind: "item", id: "mipago", labelKey: "nav.myEarnings", icon: iconComponent("wallet"), path: "/mi-pago", area: "myPay" },
  // Su cartera como ciclo y su fidelidad (docs/BARBERO_VISTA.md). En el menú solo del barbero; el dueño la abre
  // desde Retención para cada uno.
  { kind: "item", id: "micartera", labelKey: "nav.myPortfolio", icon: iconComponent("loyalClients"), path: "/mi-cartera", area: "myPay" },
  { kind: "item", id: "calendario", labelKey: "nav.calendar", icon: iconComponent("appointment"), path: "/calendario", area: "calendar" },
  // Clientes (docs/CLIENTES_REDISENO.md): Lista, Seguimiento y Retención son pestañas de la misma pantalla
  // (`Customers2Header`), no un submenú.
  { kind: "item", id: "clientes", labelKey: "nav.clients", icon: iconComponent("users"), path: "/clientes", area: "customers" },
  // Fidelización (docs/FIDELIZACION.md): lo que opinan de su visita, los momentos y las campañas. Salió de Clientes el
  // 2026-12-14: Clientes es a quién atender hoy; Fidelización, si quieren volver. Lleva el glifo de «Mi cartera»
  // (clientes fieles): esa es del barbero y esta de quien gestiona, nunca salen juntas.
  { kind: "item", id: "fidelizacion", labelKey: "nav.loyalty", icon: iconComponent("loyalty"), path: "/fidelizacion", area: "customers", managers: true },
  // Quién trabaja aquí y con qué rol entra. Estaba como «Permisos» dentro de
  // configuración, pero es una pantalla de todos los días —se da de alta a un
  // barbero, se le cambia el turno—, no algo que se ajuste una vez.
  { kind: "item", id: "equipo", labelKey: "nav.team", icon: iconComponent("mustache"), path: "/usuarios", area: "team" },
  // Servicios y productos, cada uno por su lado: son dos catálogos distintos
  // —uno se agenda por tiempo, el otro se vende por unidades— y quien atiende
  // entra a uno o al otro, nunca a «los dos». Agruparlos solo añadía un clic.
  { kind: "item", id: "servicios", labelKey: "nav.services", icon: iconComponent("scissors"), path: "/servicios", area: "services" },
  { kind: "item", id: "productos", labelKey: "nav.products", icon: iconComponent("grooming"), path: "/productos", area: "products" },
  { kind: "item", id: "gastos", labelKey: "nav.expenses", icon: iconComponent("expense"), path: "/gastos", area: "expenses" },
  { kind: "item", id: "nomina", labelKey: "nav.payroll", icon: iconComponent("payroll"), path: "/nomina", area: "payroll" },
  { kind: "item", id: "transacciones", labelKey: "nav.transactions", icon: iconComponent("cashRegister"), path: "/transacciones", area: "transactions" },
  { kind: "group", labelKey: "nav.resources" },
  // El centro de ayuda no va aquí: se llega desde el menú «Ayuda» de la
  // cabecera (preguntar, ir al centro de ayuda, que te guíen).
  { kind: "item", id: "docs", labelKey: "nav.designSystem", icon: iconComponent("book"), path: "/docs", area: "designSystem" },
];

/**
 * El árbol con los rótulos ya traducidos. Con `access`, solo lo que ese rol abre
 * (producción: quitar «Ver» de una función la saca del menú); un grupo que se queda
 * sin entradas debajo también se va.
 */
export function buildAppNavigation(t: (key: AppMessageKey) => string, access?: Access): readonly NavEntry[] {
  const manages = !access || (access.can("kpis", "active") && !access.isBarber);
  const allowed = NAV_TEMPLATE.filter((entry) => entry.kind === "group" || ((!("area" in entry) || !entry.area || !access || canOpen(access, entry.area)) && (!("managers" in entry) || !entry.managers || manages)));
  const visible = allowed.filter((entry, index) => entry.kind !== "group" || allowed.slice(index + 1).some((next) => next.kind === "item"));
  return visible.map((entry) => {
    if (entry.kind === "group") return { kind: "group", label: t(entry.labelKey) };
    if ("children" in entry) {
      return {
        kind: "item",
        id: entry.id,
        label: t(entry.labelKey),
        icon: entry.icon,
        children: entry.children.filter((child) => !child.managers || manages).map((child) => ({ id: child.id, label: t(child.labelKey), path: child.path })),
      };
    }
    // El de renta lleva su silla como un negocio: su entrada se llama «Mi negocio».
    const labelKey = entry.id === "mipago" && access?.role === "barbero-renta" ? "nav.myBusiness" : entry.labelKey;
    return { kind: "item", id: entry.id, label: t(labelKey), icon: entry.icon, path: entry.path };
  });
}

/** Los ids de los ajustes en el árbol: con prefijo, porque «fidelizacion» o «nomina» también son módulos. */
const settingsNavId = (kind: "grupo" | "ajuste", id: string): string => `config-${kind}-${id}`;

/**
 * Suma «Ajustes» al árbol, antes de «Recursos»: «Configuración», con cada grupo del catálogo y al final la pantalla
 * que los reúne, y lo que la app añada (Personalización). Va aparte de `buildAppNavigation` porque el buscador ya
 * tiene los ajustes en su propio grupo.
 */
export function withSettings(navigation: readonly NavEntry[], t: (key: AppMessageKey) => string, settings: readonly SettingsGroup[], extra: readonly NavEntry[] = []): readonly NavEntry[] {
  const configuration: readonly NavEntry[] =
    settings.length === 0
      ? []
      : [
          {
            kind: "item",
            id: "configuracion",
            label: t("settings.title"),
            icon: iconComponent("settings"),
            children: [
              ...settings.map((group) => ({
                id: settingsNavId("grupo", group.id),
                label: group.label,
                children: group.items.map((item) => ({ id: settingsNavId("ajuste", item.id), label: item.label, path: item.path })),
              })),
              { id: "configuracion-todo", label: t("settings.all"), path: SETTINGS_ALL.path },
            ],
          },
        ];
  const entries = [...configuration, ...extra];
  if (entries.length === 0) return navigation;
  const firstGroup = navigation.findIndex((entry) => entry.kind === "group");
  const at = firstGroup === -1 ? navigation.length : firstGroup;
  return [...navigation.slice(0, at), { kind: "group", label: t("nav.settings") }, ...entries, ...navigation.slice(at)];
}

/** El árbol sin traducir, para `findActiveNavId` y para las pruebas. */
export const APP_NAVIGATION: readonly NavEntry[] = withSettings(buildAppNavigation((key) => key), (key) => key, buildSettingsGroups((key) => key));

/** El nodo cuyo `path` mejor coincide con la ruta actual (el prefijo más largo). */
export function findActiveNavId(pathname: string): string | undefined {
  let best: { id: string; length: number } | undefined;
  const visit = (id: string, path?: string) => {
    if (path && (pathname === path || pathname.startsWith(`${path}/`)) && (!best || path.length > best.length)) {
      best = { id, length: path.length };
    }
  };
  for (const entry of APP_NAVIGATION) {
    if (entry.kind !== "item") continue;
    visit(entry.id, entry.path);
    for (const child of entry.children ?? []) {
      visit(child.id, child.path);
      for (const leaf of child.children ?? []) visit(leaf.id, leaf.path);
    }
  }
  return best?.id;
}

/**
 * Rutas donde se muestra el pie legal: el home de cada módulo. Los procesos
 * que cuelgan de él (fichas, asistentes, ajustes por sección) no lo llevan, y
 * el calendario tampoco: es una pantalla de trabajo que ocupa todo el alto.
 */
const FOOTER_HOMES: ReadonlySet<string> = new Set(
  ["/metricas", "/mi-pago", "/mi-cartera", "/clientes/seguimiento", "/clientes/lista", "/fidelizacion", "/usuarios", "/servicios", "/productos", "/gastos", "/nomina", "/transacciones", "/configuracion"]
);

export function showsLegalFooter(pathname: string): boolean {
  return FOOTER_HOMES.has(pathname.replace(/\/+$/, "") || "/");
}
