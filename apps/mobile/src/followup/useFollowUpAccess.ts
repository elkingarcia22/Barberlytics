import * as React from "react";

import { canOpen } from "@/features/access/access";
import { customerPermissions } from "@/features/customers/customerPermissions";
import { moneyText } from "~/customers/customerText";
import { FollowUpScopeContext } from "~/data/followUps";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";

/** Qué hace en Seguimiento quien mira, con el reparto de la web: solo el dueño y administración mandan mensajes. */
export function useFollowUpAccess() {
  const { access, branch, status } = useSession();
  const { showContact, showMoney } = customerPermissions(access);
  // Los momentos son de Fidelización: los ve quien ve las cifras, dueño y administración (`useLoyaltyAccess` en la web).
  const isMoments = React.useContext(FollowUpScopeContext) === "moments";
  // En la doc no hay sesión: la pantalla se enseña vacía.
  const canSee = status === "demo" || (canOpen(access, "customers") && (!isMoments || (access.can("kpis", "active") && !access.isBarber)));
  return {
    forbidden: canSee ? undefined : isMoments ? t("loyalty.forbidden") : "El seguimiento lo ve quien trabaja con los clientes de la barbería.",
    canWrite: access.role === "owner" || access.role === "admin",
    /** Un barbero sigue solo a los suyos: sin cifras de la barbería ni filtro de responsable. */
    seesAll: access.scope === "all",
    showContact,
    showMoney,
    formatMoney: (value: number) => moneyText(value, branch?.currency),
  };
}
