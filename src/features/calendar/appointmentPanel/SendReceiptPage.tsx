import { format } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { appointmentStart, type ModelContext } from "../calendarModel";
import { PAYMENT_METHOD_KEYS } from "../types";
import { QueryBoundary } from "@/lib/query";
import { useReceiptLink, type ReceiptLink } from "@/features/receipt/receipt";
import { SendToClient } from "./SendToClient";
import { targetOf } from "./sendTarget";
import type { AppointmentModel } from "./useAppointmentModel";

/**
 * Enviar el recibo, como una página del panel: lo cobrado línea por línea en
 * el texto, y Correo y SMS para marcar con un solo «Enviar» debajo, igual que
 * el recibo de la reserva en línea.
 */
export function SendReceiptPage({ model, ctx, onDone }: { model: AppointmentModel; ctx: ModelContext; onDone: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const { appointment } = model;
  const link = useReceiptLink(appointment.status === "paid" ? appointment.id : null);
  const payment = appointment.status === "paid" ? appointment.payment : null;
  if (!payment) return null;
  const lines = [
    ...model.services.map((service, index) => `• ${service.name}: ${ctx.formatMoney(appointment.servicePrices?.[index] ?? service.price)}`),
    ...appointment.products.flatMap((line) => {
      const product = ctx.catalog.products.find((entry) => entry.id === line.productId);
      return product ? [`• ${product.name} × ${line.qty}: ${ctx.formatMoney((appointment.productPrices?.[line.productId] ?? product.price) * line.qty)}`] : [];
    }),
  ];
  const bodyWith = ({ url, total }: ReceiptLink) => t("calendar.panel.after.receiptMessage", {
    name: model.firstName,
    date: format(appointmentStart(appointment), "EEEE d 'de' MMMM", { locale: calendarLocale(locale) }),
    lines: lines.join("\n"),
    tip: ctx.formatMoney(payment.tip),
    total: ctx.formatMoney(total),
    method: t(PAYMENT_METHOD_KEYS[payment.method]),
    url,
  });
  return (
    <QueryBoundary query={link} skeleton="form">
      {(ready) => <SendToClient target={targetOf(model)} kind="receipt" lead={t("calendar.panel.send.receiptLead")} body={bodyWith(ready)} onSent={onDone} />}
    </QueryBoundary>
  );
}
