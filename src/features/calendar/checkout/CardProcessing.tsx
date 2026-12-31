import { Spinner } from "@/components/feedback/Spinner";
import { PanelCard } from "@/components/panel";
import { Heading, Text } from "@/components/typography";
import type { ModelContext } from "../calendarModel";
import type { CheckoutController } from "./useCheckout";

/** Mientras el datáfono contesta: cuánto se pasa y en cuál. No ofrece acciones: el cobro ya va en camino. */
export function CardProcessing({ checkout, charging, ctx }: { checkout: CheckoutController; charging: { amount: number; devices: string }; ctx: ModelContext }) {
  const { t } = checkout;
  return (
    <PanelCard tone="warning" testId="checkout-processing" className="items-center py-10 text-center">
      <Spinner size="lg" tone="primary" label={t("calendar.checkout.processing.title")} />
      <div className="flex flex-col gap-1">
        <Text tone="secondary">{t("calendar.checkout.processing.title")}</Text>
        <Heading level={2} className="tabular-nums">
          {ctx.formatMoney(charging.amount)}
        </Heading>
        <Text size="sm" tone="muted">
          {t("calendar.checkout.processing.hint", { device: charging.devices })}
        </Text>
      </div>
    </PanelCard>
  );
}
