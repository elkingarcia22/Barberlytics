import { Wallet } from "@/icons/glyphs/Wallet";
import { useAppT } from "@/app/i18n";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import type { Payment } from "../types";
import { walletAmountOf } from "./walletAmount";

type PaymentWallet = NonNullable<Payment["wallet"]>;

/**
 * Al devolver una cuenta pagada en parte con lo suyo (saldo, sesión de paquete, cortesía): marcar para que vuelva a lo
 * suyo, no en dinero. Se devuelve una sola vez; si ya se devolvió, lo dice y no se puede marcar.
 */
export function WalletReturnRow({ wallet, checked, returned, onChange, formatMoney }: { wallet: PaymentWallet; checked: boolean; returned: boolean; onChange: (checked: boolean) => void; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const parts = [
    ...(wallet.credit ? [`${t("calendar.checkout.wallet.credit")} ${formatMoney(wallet.credit)}`] : []),
    ...(wallet.package ? [t("calendar.refund.wallet.package", { name: wallet.package.name })] : []),
    ...(wallet.courtesy ? [`${t("calendar.checkout.wallet.courtesyShort")}: ${wallet.courtesy.name}`] : []),
  ];
  const label = t("calendar.refund.wallet.give", { amount: formatMoney(walletAmountOf(wallet)) });
  return (
    <SelectableRow role="checkbox" checked={checked && !returned} disabled={returned} label={label} leading={<Wallet className="size-4 text-primary" />} onClick={() => !returned && onChange(!checked)}>
      <span data-testid="refund-wallet">
        <Text as="span" weight="medium">
          {label}
        </Text>
        <Text as="span" size="xs" tone="muted" className="block">
          {returned ? t("calendar.refund.wallet.returned") : `${parts.join(" · ")}. ${t("calendar.refund.wallet.hint")}`}
        </Text>
      </span>
    </SelectableRow>
  );
}
