import { useSearchParams } from "react-router";
import { LOYALTY_PATH, LOYALTY_TABS, type LoyaltyTab } from "./loyaltyPaths";

export * from "./loyaltyPaths";

/** La página de una campaña, dentro de Campañas: su detalle, sus cifras y su gente. */
export const campaignPath = (id: string): string => `${LOYALTY_PATH.campaigns}/${encodeURIComponent(id)}`;

/** `?configurar=encuesta|momentos`: el cajón de configuración abierto en esa pestaña, para enlazarlo. */
export const SETTINGS_PARAM = "configurar";
export const SETTINGS_TABS = ["encuesta", "momentos"] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

export const parseSettingsTab = (raw: string | null): SettingsTab | null => ((SETTINGS_TABS as readonly string[]).includes(raw ?? "") ? (raw as SettingsTab) : null);

/** Qué pestaña del cajón abre cada pantalla: la de lo que se está viendo. */
export const SETTINGS_FOR: Readonly<Record<LoyaltyTab, SettingsTab>> = { summary: "encuesta", satisfaction: "encuesta", moments: "momentos", campaigns: "momentos" };

export function useSettingsParam() {
  const [params, setParams] = useSearchParams();
  const tab = parseSettingsTab(params.get(SETTINGS_PARAM));
  const setTab = (next: SettingsTab | null) =>
    setParams(
      (current) => {
        const copy = new URLSearchParams(current);
        if (next) copy.set(SETTINGS_PARAM, next);
        else copy.delete(SETTINGS_PARAM);
        return copy;
      },
      { replace: true },
    );
  return [tab, setTab] as const;
}

/**
 * A dónde va un enlace viejo de Clientes: `/clientes/fidelizacion?seccion=momentos` → Momentos, `?seccion=todo` →
 * Métricas, el resto → Campañas (con su `?campana=` y su vista). `/clientes/satisfaccion` → Satisfacción.
 */
/** `/fidelizacion` abre la primera pestaña, con lo que traiga el enlace. */
export const loyaltyRootPath = (search: string): string => `${LOYALTY_PATH[LOYALTY_TABS[0]]}${search}`;

export function legacyLoyaltyPath(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  if (pathname.endsWith("/satisfaccion")) return `${LOYALTY_PATH.satisfaction}${search}`;
  const section = params.get("seccion");
  params.delete("seccion");
  const rest = params.size > 0 ? `?${params.toString()}` : "";
  if (section === "momentos") return `${LOYALTY_PATH.moments}${rest}`;
  if (section === "todo") return `${LOYALTY_PATH.summary}${rest}`;
  return `${LOYALTY_PATH.campaigns}${rest}`;
}
