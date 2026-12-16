import { useAppT } from "@/app/i18n";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { MarketingConsentRow } from "@/features/customers/CustomerRelationship";
import { useCustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";

/**
 * Su permiso de contacto, en Perfil junto a lo que pide sobre sus datos: si acepta que le escribamos promociones. El de datos de
 * salud no va aquí: vive en Perfil › Notas, junto a las alergias y medicamentos que deja anotar.
 */
export function ProfileConsents({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
  const relationship = useCustomerRelationship(customer.id);
  return (
    <InfoCard title={t("customers.consents.title")} description={t("customers.consents.hint")}>
      {relationship.isPending || !relationship.data ? (
        <LoadingRegion>
          <SkeletonList rows={1} avatar={false} />
        </LoadingRegion>
      ) : (
        <div className="grid gap-3" data-testid="profile-consents">
          <MarketingConsentRow customerId={customer.id} consent={relationship.data.consent.marketing} />
        </div>
      )}
    </InfoCard>
  );
}
