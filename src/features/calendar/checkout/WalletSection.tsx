import { Package } from "@/icons/glyphs/Package";
import { Star } from "@/icons/glyphs/Star";
import { Wallet } from "@/icons/glyphs/Wallet";
import { NumberField } from "@/components/forms";
import { Text } from "@/components/typography";
import { Switch } from "@/components/ui/switch";
import { useCurrencyInput } from "@/features/branches";
import type { ModelContext } from "../calendarModel";
import type { CheckoutController } from "./useCheckout";
import { PanelBox } from "@/components/panel";

const ROW = "flex items-start justify-between gap-3 rounded-lg px-1 py-1.5";

/**
 * «A su favor» en el cobro: la cortesía de su membresía (si el servicio de premio va en la cuenta), una sesión de un
 * paquete del servicio que se cobra y su saldo. Va antes de elegir cómo paga: lo que cubre se descuenta y el resto se
 * paga con la forma elegida. Sin nada que usar en esta cuenta, no se pinta.
 */
export function WalletSection({ checkout, ctx }: { checkout: CheckoutController; ctx: ModelContext }) {
  const { t, walletOptions, wallet } = checkout;
  const { symbol } = useCurrencyInput();
  const { courtesy, packages, credit } = walletOptions;
  if (!courtesy && packages.length === 0 && credit <= 0) return null;

  return (
    <PanelBox as="section" tone="primary" className="gap-1" aria-label={t("calendar.checkout.wallet.title")} data-testid="checkout-wallet">
      <div className="flex items-baseline justify-between gap-2">
        <Text weight="semibold" size="sm">
          {t("calendar.checkout.wallet.title")}
        </Text>
        {wallet.total > 0 && (
          <Text size="sm" tone="secondary" tabular data-testid="checkout-wallet-total">
            {t("calendar.checkout.wallet.covers", { amount: ctx.formatMoney(wallet.total) })}
          </Text>
        )}
      </div>

      {courtesy && (
        <label className={ROW}>
          <span className="flex min-w-0 items-start gap-2">
            <Star className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="flex min-w-0 flex-col">
              <Text as="span" size="sm" weight="medium">
                {t("calendar.checkout.wallet.courtesy", { reward: courtesy.reward })}
              </Text>
              <Text as="span" size="xs" tone="muted">
                {wallet.courtesyAmount > 0 ? t("calendar.checkout.wallet.coversThis", { amount: ctx.formatMoney(wallet.courtesyAmount) }) : t("calendar.checkout.wallet.courtesyLeft", { count: courtesy.available })}
              </Text>
            </span>
          </span>
          <Switch checked={checkout.useCourtesy} onCheckedChange={checkout.setUseCourtesy} aria-label={t("calendar.checkout.wallet.courtesy", { reward: courtesy.reward })} data-testid="checkout-wallet-courtesy" />
        </label>
      )}

      {packages.map((item) => (
        <label key={item.id} className={ROW}>
          <span className="flex min-w-0 items-start gap-2">
            <Package className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="flex min-w-0 flex-col">
              <Text as="span" size="sm" weight="medium">
                {t("calendar.checkout.wallet.package", { name: item.name })}
              </Text>
              <Text as="span" size="xs" tone="muted">
                {checkout.packageId === item.id && wallet.packageAmount > 0
                  ? t("calendar.checkout.wallet.coversThis", { amount: ctx.formatMoney(wallet.packageAmount) })
                  : t("calendar.checkout.wallet.packageLeft", { count: item.remaining, total: item.total, service: item.service })}
              </Text>
            </span>
          </span>
          <Switch
            checked={checkout.packageId === item.id}
            onCheckedChange={(on) => checkout.setPackageId(on ? item.id : null)}
            aria-label={t("calendar.checkout.wallet.package", { name: item.name })}
            data-testid={`checkout-wallet-package-${item.id}`}
          />
        </label>
      ))}

      {credit > 0 && (
        <div className="flex flex-col gap-2">
          <label className={ROW}>
            <span className="flex min-w-0 items-start gap-2">
              <Wallet className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="flex min-w-0 flex-col">
                <Text as="span" size="sm" weight="medium">
                  {t("calendar.checkout.wallet.credit")}
                </Text>
                <Text as="span" size="xs" tone="muted">
                  {t("calendar.checkout.wallet.creditLeft", { amount: ctx.formatMoney(credit) })}
                </Text>
              </span>
            </span>
            <Switch checked={checkout.creditWanted !== null} onCheckedChange={(on) => checkout.setCreditWanted(on ? credit : null)} aria-label={t("calendar.checkout.wallet.credit")} data-testid="checkout-wallet-credit" />
          </label>
          {checkout.creditWanted !== null && (
            <div className="pl-7">
              <NumberField value={checkout.creditWanted} onValueChange={(value) => checkout.setCreditWanted(value === null ? null : Math.min(credit, Math.max(0, value)))} min={0} max={credit} step={1} prefix={symbol} size="sm" aria-label={t("calendar.checkout.wallet.creditAmount")} data-testid="checkout-wallet-credit-amount" />
              {wallet.creditAmount > 0 && wallet.creditAmount < (checkout.creditWanted ?? 0) && (
                <Text size="xs" tone="muted" className="mt-1">
                  {t("calendar.checkout.wallet.creditCapped", { amount: ctx.formatMoney(wallet.creditAmount) })}
                </Text>
              )}
            </div>
          )}
        </div>
      )}
    </PanelBox>
  );
}
