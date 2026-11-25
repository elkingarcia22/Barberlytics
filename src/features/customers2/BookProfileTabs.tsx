import { useAppT } from "@/app/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerGuestsTab } from "@/features/customers/CustomerHistoryTabs";
import { ReferralCard } from "@/features/customers/CustomerLoyalty";
import { CustomerWallet } from "@/features/customers/CustomerRelationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import type { BookDetail } from "./types";

/**
 * Las pestañas de la ficha de «Clientes 2» que no son la línea de tiempo (docs/CLIENTES_REDISENO.md §4.5).
 * Lo que ya existía en Clientes —notas, etiquetas, último corte, membresía, referidos, invitados, permisos y
 * privacidad— se reutiliza tal cual con la ficha de `/customers/:id`: el mismo cliente, sin repetir piezas.
 */

interface TabProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  showContact: boolean;
  formatMoney: (value: number) => string;
}

const Pending = () => <Skeleton className="h-40 w-full rounded-2xl" />;

/** Fidelidad: lo que tiene a su favor —membresía, paquetes, saldo, tarjetas—, sus referidos y quién viene con él. */
export function BookLoyaltyTab({ customer, showMoney, showContact, formatMoney, detail }: TabProps) {
  const t = useAppT();
  if (!customer) return <Pending />;
  return (
    <div className="grid gap-stack lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-stack">
        <CustomerWallet customerId={detail.item.id} formatMoney={formatMoney} showMoney={showMoney} showContact={showContact} />
      </div>
      <div className="flex min-w-0 flex-col gap-stack">
        <ReferralCard customer={customer} formatMoney={formatMoney} showMoney={showMoney} />
        <InfoCard title={t("book.loyalty.guests")} description={t("book.loyalty.guestsHint")}>
          <CustomerGuestsTab customer={customer} />
        </InfoCard>
      </div>
    </div>
  );
}
