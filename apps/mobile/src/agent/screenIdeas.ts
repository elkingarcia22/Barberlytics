import { MOBILE_TABS, type MobileTabId } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import type { ChatIdea } from "~/vaho/chat";

/** Lo que se pregunta en cualquier parte. */
const GENERAL: readonly ChatIdea[] = [
  { prompt: "¿Quién no vino esta semana?", detail: "Con lo que se dejó de cobrar" },
  { prompt: "¿Qué huecos quedan el sábado?", detail: "Por barbero y por hora" },
  { prompt: "Prepara un mensaje para quien no vuelve", detail: "Lo revisas antes de enviarlo" },
];

const CLIENTS: readonly ChatIdea[] = [
  { prompt: "¿Quién no ha vuelto hace más de seis semanas?", detail: "Con su última visita" },
  { prompt: "Prepara un mensaje para quien no vuelve", detail: "Lo revisas antes de enviarlo" },
  { prompt: "¿Quiénes son mis clientes más fieles?", detail: "Por visitas de este año" },
];

/** Lo que se pregunta según la pestaña de la que se viene. */
const BY_TAB: Partial<Record<MobileTabId, readonly ChatIdea[]>> = {
  agenda: [
    { prompt: "¿Qué huecos quedan hoy?", detail: "Por barbero y por hora" },
    { prompt: "¿Qué citas siguen sin confirmar?", detail: "Las de hoy y mañana" },
    { prompt: "¿Quién no vino esta semana?", detail: "Con lo que se dejó de cobrar" },
  ],
  clientes: CLIENTS,
  cartera: CLIENTS,
  caja: [
    { prompt: "¿Cuánto llevo vendido hoy?", detail: "Servicios, productos y propinas" },
    { prompt: "¿Qué citas faltan por cobrar?", detail: "Las que ya terminaron" },
    { prompt: "¿Cómo pagaron hoy?", detail: "Efectivo, tarjeta y transferencia" },
  ],
  pago: [
    { prompt: "¿Cuánto llevo ganado esta semana?", detail: "Con propinas" },
    { prompt: "¿Qué servicio me deja más?", detail: "En el último mes" },
  ],
};

export interface ScreenContext {
  /** De dónde se viene, para la portada. Sin nombre, son las ideas generales. */
  from?: string;
  ideas: readonly ChatIdea[];
}

const EVERYWHERE: ScreenContext = { ideas: GENERAL };

const tabOf = (pathname: string): MobileTabId | undefined => Object.values(MOBILE_TABS).find(({ id }) => pathname === `/${id}` || pathname.startsWith(`/${id}/`))?.id;

/** La pestaña de esta ruta si cuenta como «de dónde vienes»: en el propio chat y en lo que se abre encima, `undefined`. */
export function originOf(pathname: string): MobileTabId | undefined {
  const tab = tabOf(pathname);
  return tab === "clipper" ? undefined : tab;
}

export function screenContext(tab: MobileTabId | undefined): ScreenContext {
  const ideas = tab && BY_TAB[tab];
  return tab && ideas ? { from: tr(MOBILE_TABS[tab].label), ideas } : EVERYWHERE;
}
