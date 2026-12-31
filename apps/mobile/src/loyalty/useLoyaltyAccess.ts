import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";

/** Fidelización es de quien ve las cifras de la barbería (la regla de la web). */
export function useLoyaltyAccess() {
  const { access, status, user } = useSession();
  const canSee = status === "demo" || (access.can("kpis", "active") && !access.isBarber);
  const manages = access.role === "owner" || access.role === "admin";
  return {
    forbidden: canSee ? undefined : t("loyalty.forbidden"),
    /** En «Ver como» se mira sin cambiar nada. */
    canAttend: canSee && access.previewing !== true,
    /** Las reglas las cambian el dueño y el administrador, como en la web; en «Ver como», nadie. */
    cannotConfigure: status === "demo" || !manages ? "La configuran el dueño y el administrador." : access.previewing ? "Estás mirando como otra persona: aquí no se cambia nada." : undefined,
    isDemo: status === "demo",
    /** Con qué nombre se firma el mensaje. */
    me: user.name.split(" ")[0] ?? user.name,
  };
}
