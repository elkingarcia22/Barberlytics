import * as React from "react";
import { DEFAULT_BRANCH_ID } from "./branches";
import { useShellConfig } from "@/components/app-shell";

/** El id con el que el selector de la cabecera dice «Todas las sucursales». */
export const ALL_BRANCHES_ID = "all";

export interface ActiveBranch {
  /** La sucursal en la que se trabaja; con «Todas», la última que se eligió. */
  branchId: string;
  /** El dueño mira todas a la vez: lo respetan Métricas, Nómina, Transacciones y Gastos. */
  isAll: boolean;
  /** Elige una sucursal o `ALL_BRANCHES_ID`. */
  choose: (id: string) => void;
}

/** Quién manda en la sucursal activa. Sin proveedor (pruebas, vistas sueltas), la del shell. */
export const ActiveBranchContext = React.createContext<ActiveBranch | null>(null);

/** La sucursal en la que se trabaja. Siempre una concreta, también con «Todas las sucursales» puesta. */
export function useActiveBranchId(): string {
  const active = React.useContext(ActiveBranchContext);
  const { activeCompanyId } = useShellConfig();
  if (activeCompanyId && activeCompanyId !== ALL_BRANCHES_ID) return activeCompanyId;
  return active?.branchId ?? DEFAULT_BRANCH_ID;
}

/** Si la cabecera está en «Todas las sucursales», y cómo cambiarla. */
export function useAllBranches(): { isAll: boolean; choose: (id: string) => void } {
  const active = React.useContext(ActiveBranchContext);
  return { isAll: active?.isAll ?? false, choose: active?.choose ?? noop };
}

/** Lo que mira una pantalla: `?sucursales=todas|una` manda sobre la cabecera. */
export function readsAllBranches(params: URLSearchParams, headerAll: boolean): boolean {
  const own = params.get("sucursales");
  return own === "todas" || (own !== "una" && headerAll);
}

/** El valor de `?sucursales` para mirar todas o una; si es lo mismo que la cabecera, no se escribe. */
export const allBranchesParam = (all: boolean, headerAll: boolean): string | undefined => (all === headerAll ? undefined : all ? "todas" : "una");

const noop = (): void => undefined;
