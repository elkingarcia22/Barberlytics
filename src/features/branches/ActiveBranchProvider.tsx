import * as React from "react";
import { ALL_BRANCHES_ID, ActiveBranchContext, type ActiveBranch } from "./activeBranch";
import { DEFAULT_BRANCH_ID } from "./branches";
import { forgetInitialBranch, readActiveBranch, readInitialBranch, rememberActiveBranch } from "./initialBranch";
import { useBranches } from "./useBranches";

export interface ActiveBranchProviderProps {
  /** Puede mirar todas a la vez: el dueño con más de una, fuera del teléfono. */
  canSeeAll: boolean;
  children: React.ReactNode;
}

/**
 * La sucursal activa de toda la app. Se recuerda entre visitas; si la elegida se borra o se desactiva, pasa a la
 * primera que queda. Una cuenta recién registrada entra a la que acaba de crear.
 */
export function ActiveBranchProvider({ canSeeAll, children }: ActiveBranchProviderProps) {
  const branches = useBranches();
  const [chosen, setChosen] = React.useState(() => {
    const initial = readInitialBranch();
    return initial ? { branchId: initial, isAll: false } : (readActiveBranch() ?? { branchId: DEFAULT_BRANCH_ID, isAll: false });
  });
  const branchId = branches.some((branch) => branch.id === chosen.branchId) ? chosen.branchId : (branches[0]?.id ?? DEFAULT_BRANCH_ID);
  const isAll = canSeeAll && branches.length > 1 && chosen.isAll;
  const choose = React.useCallback((id: string) => {
    // La del registro solo manda hasta que se elige otra.
    forgetInitialBranch();
    setChosen((current) => {
      const next = id === ALL_BRANCHES_ID ? { ...current, isAll: true } : { branchId: id, isAll: false };
      rememberActiveBranch(next);
      return next;
    });
  }, []);
  const value = React.useMemo<ActiveBranch>(() => ({ branchId, isAll, choose }), [branchId, isAll, choose]);
  return <ActiveBranchContext.Provider value={value}>{children}</ActiveBranchContext.Provider>;
}
