import { moneyText } from "~/customers/customerText";
import { useSession } from "~/session/SessionProvider";

const NO_ACCESS = "Aquí cada barbero ve su propio pago. El de todo el equipo está en Nómina, en la web.";
const NO_MEMBER = "Tu acceso no está ligado a una ficha del equipo. Pide a quien administra tu sucursal que lo enlace.";

/** De quién es el pago que se mira y cómo se escribe su dinero. */
export function usePayAccess() {
  const { access, branch, status } = useSession();
  const isDemo = status === "demo";
  const formatMoney = (value: number) => moneyText(value, branch?.currency);
  return {
    isDemo,
    forbidden: isDemo ? undefined : !access.isBarber ? NO_ACCESS : !access.member ? NO_MEMBER : undefined,
    isRent: access.role === "barbero-renta",
    /** Mirando como otro rol no se reclama por él. */
    canReport: access.isBarber && !access.previewing,
    formatMoney,
    /** Con su signo delante: «+US$ 12», «−US$ 12». */
    signed: (value: number) => (value === 0 ? formatMoney(0) : `${value > 0 ? "+" : "−"}${formatMoney(Math.abs(value))}`),
  };
}
