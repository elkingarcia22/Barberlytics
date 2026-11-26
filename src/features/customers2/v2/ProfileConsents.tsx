import { useAppT } from "@/app/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { HealthConsentRow } from "@/features/customers/CustomerPrivacy";
import { MarketingConsentRow } from "@/features/customers/CustomerRelationship";
import { useCustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";

/**
 * Sus permisos, juntos y arriba de «Fidelidad y contacto»: si acepta que le escribamos promociones y si dio permiso
 * para guardar sus datos de salud. Este último no es una nota: es lo que deja anotar alergias y medicamentos (la ley
 * los trata como datos sensibles). Quien no puede pedirlo (el barbero) solo ve el de promociones.
 */
export function ProfileConsents({ customer, stacked = false }: { customer: CustomerDetail; /** Uno debajo del otro (en una columna angosta). */ stacked?: boolean }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const relationship = useCustomerRelationship(customer.id);
  return (
    <InfoCard title={t("customers.consents.title")} description={t("customers.consents.hint")}>
      {relationship.isPending || !relationship.data ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : (
        <div className={perms.canHealthConsent && !stacked ? "grid gap-3 lg:grid-cols-2" : "grid gap-3"} data-testid="profile-consents">
          <MarketingConsentRow customerId={customer.id} consent={relationship.data.consent.marketing} />
          {perms.canHealthConsent && <HealthConsentRow customerId={customer.id} consent={relationship.data.consent.health ?? null} hasMedical={customer.notes.some((note) => note.kind !== "note")} />}
        </div>
      )}
    </InfoCard>
  );
}
