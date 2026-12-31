import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";

/** Las campañas las lleva quien ve las cifras de la barbería: dueño y administrador, como en la web (`useLoyaltyAccess`). */
export function useCampaignAccess() {
  const { access, status } = useSession();
  const canSee = status === "demo" || (access.can("kpis", "active") && !access.isBarber);
  return { forbidden: canSee ? undefined : t("loyalty.forbidden") };
}
