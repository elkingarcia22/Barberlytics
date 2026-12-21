import * as React from "react";

import { buildAccess, type Access } from "@/features/access/access";
import { mobileTabsFor, type MobileTab } from "@/features/access/mobileTabs";

export type TeamRole = Access["role"];

/**
 * La sesión de la app. Hasta la fase 5 (pantallas con datos) es la de demo: el rol se elige en «Más ›
 * Ver como». Las pestañas se calculan una vez por rol; cambiar de rol vuelve a montar la navegación
 * a propósito (`sessionKey`), porque las pestañas nativas no cambian en caliente.
 */
interface Session {
  access: Access;
  tabs: readonly MobileTab[];
  /** Cambia cuando cambia lo que la navegación tiene que volver a montar. */
  sessionKey: string;
  setRole: (role: TeamRole) => void;
}

const SessionContext = React.createContext<Session | null>(null);

export function SessionProvider({ children, initialRole = "owner" }: { children: React.ReactNode; initialRole?: TeamRole }) {
  const [role, setRole] = React.useState<TeamRole>(initialRole);
  const value = React.useMemo<Session>(() => {
    const access = buildAccess({ role });
    return { access, tabs: mobileTabsFor(access), sessionKey: role, setRole };
  }, [role]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = React.useContext(SessionContext);
  if (!session) throw new Error("useSession va dentro de <SessionProvider>");
  return session;
}
