import * as React from "react";

import { buildAccess, type Access } from "@/features/access/access";
import { mobileTabsFor, type MobileTab } from "@/features/access/mobileTabs";

export type TeamRole = Access["role"];

export const ROLE_LABEL: Readonly<Record<TeamRole, string>> = {
  owner: "Dueño",
  admin: "Administración",
  recepcion: "Recepción",
  "barbero-comision": "Barbero por comisión",
  "barbero-renta": "Barbero en renta",
};

export interface Branch {
  id: string;
  name: string;
  city: string;
}

/** Sucursales de demo: las de verdad llegan con la API en la fase 5. */
export const DEMO_BRANCHES: readonly Branch[] = [
  { id: "centro", name: "Centro", city: "Bogotá" },
  { id: "norte", name: "Norte", city: "Bogotá" },
  { id: "chapinero", name: "Chapinero", city: "Bogotá" },
];

export const DEMO_USER = { name: "Camilo Restrepo" } as const;

/**
 * La sesión de la app. Hasta la fase 5 (pantallas con datos) es la de demo: el rol y la sucursal se
 * eligen en la cuenta. Las pestañas se calculan una vez por rol; cambiar de rol o de sucursal vuelve a
 * montar la navegación a propósito (`sessionKey`), porque las pestañas nativas no cambian en caliente
 * y lo abierto pertenece a la sucursal anterior.
 */
interface Session {
  access: Access;
  tabs: readonly MobileTab[];
  branch: Branch;
  user: typeof DEMO_USER;
  /** Cambia cuando cambia lo que la navegación tiene que volver a montar. */
  sessionKey: string;
  setRole: (role: TeamRole) => void;
  setBranch: (id: string) => void;
}

const SessionContext = React.createContext<Session | null>(null);

export function SessionProvider({ children, initialRole = "owner" }: { children: React.ReactNode; initialRole?: TeamRole }) {
  const [role, setRole] = React.useState<TeamRole>(initialRole);
  const [branchId, setBranch] = React.useState<string>(DEMO_BRANCHES[0].id);
  const value = React.useMemo<Session>(() => {
    const access = buildAccess({ role });
    const branch = DEMO_BRANCHES.find((item) => item.id === branchId) ?? DEMO_BRANCHES[0];
    return { access, tabs: mobileTabsFor(access), branch, user: DEMO_USER, sessionKey: `${role}:${branch.id}`, setRole, setBranch };
  }, [role, branchId]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = React.useContext(SessionContext);
  if (!session) throw new Error("useSession va dentro de <SessionProvider>");
  return session;
}
