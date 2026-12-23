import { View } from "react-native";

import { appointmentBill } from "@/features/calendar/checkoutMath";
import { servicesOf, type ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment } from "@/features/calendar/types";
import { t } from "~/i18n";
import { Separator } from "~/vaho/data-display";
import { Text } from "~/vaho/typography";

export interface MoneyLineProps {
  label: string;
  value: string;
  strong?: boolean;
}

/** Una línea de la cuenta. Se lee de una vez: «Corte clásico, $30». */
export function MoneyLine({ label, value, strong = false }: MoneyLineProps) {
  return (
    <View accessible accessibilityLabel={`${label}, ${value}`} className="flex-row items-baseline justify-between gap-3 py-1">
      <Text weight={strong ? "semibold" : "normal"} className="shrink">
        {label}
      </Text>
      <Text weight={strong ? "semibold" : "normal"} size={strong ? "lg" : undefined} tabular>
        {value}
      </Text>
    </View>
  );
}

/** La cuenta que queda por cobrar en la barbería, con las reglas de la web y del servidor. */
export const billOf = (appointment: Appointment, ctx: ModelContext) =>
  appointmentBill(ctx.catalog, appointment.serviceIds, appointment.products, appointment.online, appointment.barberId, {
    servicePrices: appointment.servicePrices,
    productPrices: appointment.productPrices,
    checkoutDiscount: appointment.checkoutDiscount,
  });

/** Qué se cobra: servicios, productos, descuento, impuesto y lo ya pagado. Cobrada, también la propina y el recargo. */
export function BillLines({ appointment, ctx, showTotal = true }: { appointment: Appointment; ctx: ModelContext; showTotal?: boolean }) {
  const { formatMoney, catalog } = ctx;
  const { payment } = appointment;
  const bill = billOf(appointment, ctx);
  return (
    <View>
      {servicesOf(catalog, appointment).map((service, index) => (
        <MoneyLine key={`${service.id}-${index}`} label={service.name} value={formatMoney(appointment.servicePrices?.[index] ?? service.price)} />
      ))}
      {appointment.products.map(({ productId, qty }) => {
        const product = catalog.products.find((item) => item.id === productId);
        return product ? <MoneyLine key={productId} label={qty > 1 ? `${product.name} × ${qty}` : product.name} value={formatMoney((appointment.productPrices?.[productId] ?? product.price) * qty)} /> : null;
      })}
      {bill.discount > 0 ? <MoneyLine label={t("calendar.checkout.discountLine")} value={`−${formatMoney(bill.discount)}`} /> : null}
      {bill.tax > 0 ? <MoneyLine label={t("calendar.checkout.tax")} value={formatMoney(bill.tax)} /> : null}
      {payment && payment.tip > 0 ? <MoneyLine label={t("calendar.checkout.tip")} value={formatMoney(payment.tip)} /> : null}
      {payment?.surcharge ? <MoneyLine label={payment.surchargeName ?? t("calendar.checkout.surcharge")} value={formatMoney(payment.surcharge)} /> : null}
      {!payment && bill.prepaid > 0 ? <MoneyLine label={t("calendar.checkout.prepaidShort")} value={`−${formatMoney(bill.prepaid)}`} /> : null}
      {showTotal ? (
        <>
          <Separator />
          <MoneyLine strong label={payment ? "Total cobrado" : "Por cobrar"} value={formatMoney(payment ? payment.total : bill.due)} />
        </>
      ) : null}
    </View>
  );
}
