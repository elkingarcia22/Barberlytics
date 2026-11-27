import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField, PanelQuestion } from "@/components/panel";
import { daysToBirthday, maskPhone } from "@/features/customers/customersUtils";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";

const BIRTHDAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
/** A cuántos días se avisa del cumpleaños. */
const BIRTHDAY_SOON_DAYS = 30;

/**
 * «Contacto» del perfil: cómo se le escribe, cuándo cumple años y dónde vive, con los campos del panel. Lo de contacto
 * se omite para quien no lo ve; el cumpleaños sí se muestra (cambia el trato y no es un dato para escribirle).
 */
export function ProfilePersonContact({ customer, showContact }: { customer: CustomerDetail; showContact: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const birthdayIn = daysToBirthday(customer.birthDate);
  const birthday = customer.birthDate === null ? "" : formatDate(new Date(`${customer.birthDate}T12:00:00`), BIRTHDAY);
  const birthdaySoon = birthdayIn !== null && birthdayIn <= BIRTHDAY_SOON_DAYS ? (birthdayIn === 0 ? t("customers.overview.birthdayToday") : t("customers.overview.birthdayIn", { count: birthdayIn })) : undefined;
  const place = [customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(", ");

  return (
    <InfoCard title={t("book.v2.person.contactTitle")} description={showContact ? undefined : t("customers.profile.contactHidden")}>
      <div className="flex flex-col gap-4" data-testid="profile-client-card">
        {showContact && (
          <PanelQuestion title={t("book.v2.client.reach")}>
            <div className="flex flex-col gap-2">
              <PanelField eyebrow={t("customers.form.phone")} value={maskPhone(customer.phone)} icon="phone" />
              <PanelField eyebrow={t("customers.form.email")} value={customer.email} placeholder={t("customers.overview.notSet")} icon="mail" />
            </div>
          </PanelQuestion>
        )}
        <PanelQuestion title={t("book.v2.person.personal")}>
          <div className="flex flex-col gap-2">
            <PanelField eyebrow={t("customers.overview.birthday")} value={birthday} placeholder={t("customers.overview.notSet")} detail={birthdaySoon} icon="calendar" />
            {showContact && <PanelField eyebrow={t("customers.form.address")} value={place} placeholder={t("customers.overview.notSet")} icon="home" />}
            <PanelField eyebrow={t("customers.form.onlineOnly")} value={customer.onlineOnly ? t("customers.overview.onlineOnlyOn") : t("customers.overview.onlineOnlyOff")} icon="building" />
          </div>
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
