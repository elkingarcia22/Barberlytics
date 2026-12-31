import { canOpen } from "@/features/access/access";
import { MOBILE_TABS, moreEntriesFor } from "@/features/access/mobileTabs";
import type { IconName } from "@/icons/iconTypes";
import { openCampaigns } from "~/campaigns/campaignRoutes";
import { useCampaignAccess } from "~/campaigns/useCampaignAccess";
import { openFollowUps } from "~/followup/followUpRoutes";
import { useFollowUpAccess } from "~/followup/useFollowUpAccess";
import { t, tr } from "~/i18n";
import { openLoyalty } from "~/loyalty/loyaltyRoutes";
import { openMetrics } from "~/metrics/metricsRoutes";
import { openRegister } from "~/register/registerRoutes";
import { useSession } from "~/session/SessionProvider";

import { openWeb } from "./openWeb";

export interface MoreModule {
  id: string;
  title: string;
  icon: IconName;
  description?: string;
  open: () => void;
}

/** Los módulos sin pestaña que puede abrir quien mira, en los bloques de «Más». Los leen «Más» y la búsqueda. */
export function useMoreModules(webUrl: string | null): Readonly<Record<"business" | "clients" | "web", readonly MoreModule[]>> {
  const { access, tabs } = useSession();
  const followUp = useFollowUpAccess();
  const campaigns = useCampaignAccess();
  const entries = moreEntriesFor(access, tabs);
  // La Caja ya es una pantalla de la app: a quien no la tiene de pestaña se le abre aquí, no en el navegador.
  const cash = entries.find((entry) => entry.href === MOBILE_TABS.caja.href);
  // Fidelización pide ver las cifras de la barbería: a quien no puede no se le ofrece, ni aquí ni en la web.
  const loyalty = entries.find((entry) => entry.href === "/fidelizacion");
  const canSeeLoyalty = loyalty !== undefined && access.can("kpis", "active") && !access.isBarber;

  const business: MoreModule[] = [];
  if (cash) business.push({ id: "caja", title: tr(MOBILE_TABS.caja.label), icon: MOBILE_TABS.caja.icon as IconName, description: "Cobros y cierre del día", open: () => openRegister(access.role) });
  // Métricas también es de la app. Para el dueño y administración, en la web es su inicio: por eso no viene en `entries`.
  if (canOpen(access, "metrics")) business.push({ id: "metricas", title: t("metrics.title"), icon: "analytics", description: access.isBarber ? "Cómo te va a ti" : "Cómo le va a la barbería", open: openMetrics });
  if (canSeeLoyalty) business.push({ id: "fidelizacion", title: tr(loyalty.label), icon: loyalty.icon as IconName, description: "Qué opinan y qué los trae de vuelta", open: openLoyalty });

  const clients: MoreModule[] = [];
  if (!followUp.forbidden) clients.push({ id: "seguimiento", title: t("book.fu.title"), icon: "chat", description: "A quién llamar, agendar o escribirle", open: openFollowUps });
  if (!campaigns.forbidden) clients.push({ id: "campanas", title: t("campaigns.title"), icon: "send", description: "Mensajes de WhatsApp y lo que dejaron", open: openCampaigns });

  const web = entries
    .filter((entry) => entry !== cash && entry !== loyalty && entry.href !== "/metricas")
    .map((entry): MoreModule => ({ id: entry.href.slice(1), title: tr(entry.label), icon: entry.icon as IconName, open: () => void openWeb(webUrl, entry.href, tr(entry.label)) }));

  return { business, clients, web };
}
