import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Pencil } from "@/icons/glyphs/Pencil";
import { PanelField, PanelQuestion } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { daysToBirthday, maskPhone } from "@/features/customers/customersUtils";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { FieldAction } from "./profileActions";

const BIRTHDAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
/** A cuántos días se avisa del cumpleaños. */
const BIRTHDAY_SOON_DAYS = 30;

/**
 * «Datos y contacto» del perfil: cómo se le escribe, cuándo cumple años y dónde vive, con los campos del panel, y el
 * botón para editarlos (quien puede). Lo de contacto
 * se omite para quien no lo ve; el cumpleaños sí se muestra (cambia el trato y no es un dato para escribirle).
 */
export function ProfilePersonContact({ customer, showContact, onEdit }: { customer: CustomerDetail; showContact: boolean; onEdit?: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const birthdayIn = daysToBirthday(customer.birthDate);
  const birthday = customer.birthDate === null ? "" : formatDate(new Date(`${customer.birthDate}T12:00:00`), BIRTHDAY);
  const birthdaySoon = birthdayIn !== null && birthdayIn <= BIRTHDAY_SOON_DAYS ? (birthdayIn === 0 ? t("customers.overview.birthdayToday") : t("customers.overview.birthdayIn", { count: birthdayIn })) : undefined;
  const place = [customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(", ");
  /** Lo que falta se completa ahí mismo: «Agregar» abre el mismo panel de sus datos. */
  const fill = (missing: boolean) => (missing ? <FieldAction kind="add" label={t("book.act.add")} onClick={onEdit} /> : undefined);

  return (
    <InfoCard
      title={t("book.v2.person.contactTitle")}
      description={showContact ? undefined : t("customers.profile.contactHidden")}
      actions={
        onEdit ? (
          <Button size="xs" variant="outline" onClick={onEdit} data-testid="profile-person-edit">
            <Pencil /> {t("book.v2.person.editData")}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4" data-testid="profile-client-card">
        {showContact && (
          <PanelQuestion title={t("book.v2.client.reach")}>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <PanelField eyebrow={t("customers.form.phone")} value={maskPhone(customer.phone)} icon="phone" />
              <PanelField eyebrow={t("customers.form.email")} value={customer.email} placeholder={t("customers.overview.notSet")} icon="mail" action={fill(!customer.email)} />
            </div>
          </PanelQuestion>
        )}
        <PanelQuestion title={t("book.v2.person.personal")}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <PanelField eyebrow={t("customers.overview.birthday")} value={birthday} placeholder={t("customers.overview.notSet")} detail={birthdaySoon} icon="calendar" action={fill(!birthday)} testId="profile-person-birthday" />
            <PanelField eyebrow={t("customers.form.onlineOnly")} value={customer.onlineOnly ? t("customers.overview.onlineOnlyOn") : t("customers.overview.onlineOnlyOff")} icon="building" />
            {showContact && (
              <div className="sm:col-span-2">
                <PanelField eyebrow={t("customers.form.address")} value={place} placeholder={t("customers.overview.notSet")} icon="home" action={fill(!place)} />
              </div>
            )}
          </div>
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
