import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField, PanelQuestion } from "@/components/panel";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { CONDUCT_REASON_KEYS } from "@/features/calendar/types";
import { SOURCE_KEYS, branchName, daysToBirthday, maskPhone } from "@/features/customers/customersUtils";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";

const DATE_LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const BIRTHDAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
/** A cuántos días se avisa del cumpleaños. */
const BIRTHDAY_SOON_DAYS = 30;

/**
 * «Datos del cliente» con el lenguaje del panel de la cita: cada dato es un campo (`PanelField`) —icono, qué es, el
 * valor y un detalle— agrupado bajo su pregunta (`PanelQuestion`), igual que «¿Quién viene?» en Crear cita. Primero lo
 * que cambia cómo se le atiende (actitud y cumpleaños), luego cómo se le escribe y de dónde es. Lo de contacto se omite
 * para quien no lo ve.
 */
export function ProfileClientCard({ customer, showContact, since }: { customer: CustomerDetail; showContact: boolean; since: string | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const birthdayIn = daysToBirthday(customer.birthDate);
  const place = [customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(", ");
  const conduct = customer.conduct[0];
  const birthday =
    customer.birthDate === null
      ? ""
      : formatDate(new Date(`${customer.birthDate}T12:00:00`), BIRTHDAY);
  const birthdaySoon = birthdayIn !== null && birthdayIn <= BIRTHDAY_SOON_DAYS ? (birthdayIn === 0 ? t("customers.overview.birthdayToday") : t("customers.overview.birthdayIn", { count: birthdayIn })) : undefined;

  return (
    <InfoCard title={t("customers.overview.contact")} description={showContact ? undefined : t("customers.profile.contactHidden")}>
      <div className="flex flex-col gap-4" data-testid="profile-client-card">
        <PanelQuestion title={t("book.v2.client.toServe")}>
          <div className="flex flex-col gap-2">
            <PanelField
              eyebrow={t("customers.overview.conduct")}
              value={conduct ? conduct.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ") : ""}
              placeholder={t("customers.overview.conductNone")}
              detail={conduct ? [conduct.text, t("calendar.conduct.meta", { by: conduct.by, date: formatDate(new Date(conduct.createdAt), DATE_LONG) })].filter(Boolean).join(" — ") : undefined}
              leading={<IconTile size="md" tone={conduct ? "negative" : "neutral"} icon={<ThemaIcon name="flag" />} />}
              testId={conduct ? "customer-conduct" : undefined}
            />
            <PanelField eyebrow={t("customers.overview.birthday")} value={birthday} placeholder={t("customers.overview.notSet")} detail={birthdaySoon} icon="calendar" />
          </div>
        </PanelQuestion>

        {showContact && (
          <PanelQuestion title={t("book.v2.client.reach")}>
            <div className="flex flex-col gap-2">
              <PanelField eyebrow={t("customers.form.phone")} value={maskPhone(customer.phone)} icon="phone" />
              <PanelField eyebrow={t("customers.form.email")} value={customer.email} placeholder={t("customers.overview.notSet")} icon="mail" />
            </div>
          </PanelQuestion>
        )}

        <PanelQuestion title={t("book.v2.client.where")}>
          <div className="flex flex-col gap-2">
            <PanelField
              eyebrow={t("customers.column.branch")}
              value={branchName(customer.branchId)}
              detail={customer.onlineOnly ? t("customers.overview.onlineOnlyOn") : t("customers.overview.onlineOnlyOff")}
              icon="building"
            />
            {showContact && <PanelField eyebrow={t("customers.form.address")} value={place} placeholder={t("customers.overview.notSet")} icon="home" />}
            <PanelField
              eyebrow={t("customers.column.since")}
              value={formatDate(new Date(since ?? customer.createdAt), DATE_LONG)}
              detail={customer.source ? t("book.v2.client.cameFrom", { source: t(SOURCE_KEYS[customer.source]).toLocaleLowerCase() }) : undefined}
              icon="users"
            />
          </div>
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
