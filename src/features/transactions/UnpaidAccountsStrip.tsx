import { Wallet } from "@/icons/glyphs/Wallet";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { AttentionCenter } from "@/components/feedback";
import { useUnpaidAccounts } from "./queries";

const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

/**
 * Las cuentas de días anteriores que nadie cobró (citas atendidas o sin cerrar, hasta 30 días atrás): la fuga de dinero
 * más común. Un solo tema en «Por atender»: su panel las lista y cada una se cobra en su día. Sin pendientes, no se
 * muestra.
 */
export function UnpaidAccountsStrip({ branchId, formatMoney, onOpen }: { branchId: string; formatMoney: (value: number) => string; onOpen: (date: string, id: string) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const query = useUnpaidAccounts(branchId);
  const items = query.data?.items ?? [];
  if (items.length === 0) return null;
  return (
    <AttentionCenter
      className="mb-section"
      label={t("transactions.unpaid.aria")}
      title={t("transactions.unpaid.title", { count: items.length, amount: formatMoney(query.data?.total ?? 0) })}
      calmTitle=""
      calmDetail=""
      topics={[
        {
          id: "unpaid",
          icon: Wallet,
          label: t("transactions.unpaid.topic"),
          hint: t("transactions.unpaid.detail"),
          count: items.length,
          tone: "warning",
          cases: items.map((account) => ({
            id: account.id,
            title: account.client?.name ?? t("transactions.counterSale"),
            description: formatDate(new Date(account.date), DAY),
            meta: formatMoney(account.balance),
            action: { label: t("transactions.unpaid.charge"), icon: <Wallet />, onSelect: () => onOpen(account.date.slice(0, 10), account.id) },
          })),
        },
      ]}
      data-testid="transactions-unpaid"
    />
  );
}
