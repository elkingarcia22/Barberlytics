import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import type { BookDetail } from "../types";
import { FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";

const SINCE: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

/** «Cómo llegó»: desde cuándo es cliente, por dónde llegó, quién lo trajo y su sede. */
export function ProfileOrigin({ detail, customer }: { detail: BookDetail; customer: CustomerDetail | undefined }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const since = detail.item.state.firstVisitAt ?? customer?.createdAt ?? null;
  const broughtBy = customer?.referral?.referredBy?.name ?? "";
  const act = useProfileActions();

  return (
    <InfoCard title={t("book.v2.person.originTitle")}>
      <div className="flex flex-col gap-2" data-testid="profile-person-origin">
        <PanelField eyebrow={t("book.v2.person.originSince")} value={since ? formatDate(new Date(since), SINCE) : ""} placeholder={t("customers.overview.notSet")} icon="calendar" />
        <PanelField eyebrow={t("book.v2.person.originSource")} value={customer?.source ? t(SOURCE_KEYS[customer.source]) : ""} placeholder={t("customers.overview.notSet")} icon="link" action={customer && !customer.source ? <FieldAction kind="add" label={t("book.act.add")} onClick={act.edit} /> : undefined} />
        <PanelField eyebrow={t("book.v2.person.originBroughtBy")} value={broughtBy} placeholder={t("book.v2.loyalty.nobody")} icon="users" action={broughtBy ? <FieldAction label={t("book.act.seeReferrals")} onClick={() => act.openTab("relacion")} /> : undefined} />
        <PanelField eyebrow={t("book.v2.person.originBranch")} value={branchName(detail.item.branchId)} icon="building" />
      </div>
    </InfoCard>
  );
}
