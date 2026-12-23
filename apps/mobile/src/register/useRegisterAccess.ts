import { canOpen } from "@/features/access/access";
import { showsPeriodTotals } from "@/features/transactions/transactionsAccess";
import { moneyFieldOf, moneyText } from "~/customers/customerText";
import { useSession } from "~/session/SessionProvider";

/** Qué hace en la caja quien mira, con el reparto de la web, y cómo se escribe su dinero. */
export function useRegisterAccess() {
  const { access, branch, status } = useSession();
  // En la doc no hay sesión: la pantalla se enseña vacía.
  const canSee = status === "demo" || (!access.isBarber && canOpen(access, "transactions"));
  return {
    forbidden: canSee ? undefined : "La caja la llevan recepción, la administración y el dueño.",
    canRefund: access.can("transactions", "edit"),
    showTotals: showsPeriodTotals(access),
    /** Ve lo esperado antes de contar y puede cargar un faltante a la nómina. */
    isManager: access.role === "owner" || access.role === "admin",
    formatMoney: (value: number) => moneyText(value, branch?.currency),
    /** Cómo se escribe dinero en un campo: el símbolo y los decimales de la sucursal. */
    moneyField: moneyFieldOf(branch?.currency),
    currency: branch?.currency ?? "USD",
  };
}
