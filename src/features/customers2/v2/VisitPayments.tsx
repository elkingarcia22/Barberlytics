import * as React from "react";
import { Banknote } from "@/icons/glyphs/Banknote";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { Link2 } from "@/icons/glyphs/Link2";
import { Undo2 } from "@/icons/glyphs/Undo2";
import { Wallet } from "@/icons/glyphs/Wallet";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { AccountDrawer } from "@/features/transactions/AccountDrawer";
import { MOVEMENT_METHOD_KEYS, paymentTotals, type MovementMethod, type PaymentMovement } from "@/features/transactions/customerPayments";
import type { GlyphIcon } from "@/icons/glyphs";
import { HISTORY_PAGE } from "../historyModel";
import { HistoryPane } from "./HistoryPane";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
const METHOD_ICONS: Readonly<Record<MovementMethod, GlyphIcon>> = { cash: Banknote, card: CreditCard, link: Link2, online: Link2, mixed: Wallet, transfer: Wallet, credit: Wallet };

interface VisitPaymentsProps {
  /** Los del periodo y los filtros de arriba. */
  movements: readonly PaymentMovement[];
  /** Si tiene alguno, aunque los filtros no dejen ver ninguno. */
  hasAny: boolean;
  /** Los totales del periodo son números del negocio: recepción ve cada pago, no la suma. */
  showTotals: boolean;
  canRefund: boolean;
  formatMoney: (value: number) => string;
}

/**
 * «Pagos»: cada cobro y cada devolución del cliente con la fecha en que pasó. Al tocar uno se abre el detalle de su
 * cuenta, el mismo de Transacciones, y desde ahí se devuelve.
 */
export function VisitPayments({ movements, hasAny, showTotals, canRefund, formatMoney }: VisitPaymentsProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [shown, setShown] = React.useState(HISTORY_PAGE);
  const open = movements.find((item) => item.id === openId) ?? null;
  const { paid, refunded } = paymentTotals(movements);
  const summary = showTotals && movements.length > 0 ? [t("book.v2.payments.paid", { amount: formatMoney(paid) }), ...(refunded > 0 ? [t("book.v2.payments.refunded", { amount: formatMoney(refunded) })] : [])].join(" · ") : undefined;

  return (
    <HistoryPane bare title={t("book.v2.history.tabPayments")} description={summary}>
      {movements.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-secondary">{t(hasAny ? "book.v2.payments.noMatch" : "book.v2.payments.none")}</p>
      ) : (
        <ListItemGroup data-testid="visit-payments">
          {movements.slice(0, shown).map((item) => {
            const isRefund = item.kind === "refund";
            const Icon = isRefund ? Undo2 : METHOD_ICONS[item.method];
            const method = t(MOVEMENT_METHOD_KEYS[item.method]);
            return (
              <ListItem
                key={item.id}
                data-testid={`visit-payment-${item.kind}`}
                selected={openId === item.id}
                onClick={() => setOpenId(item.id)}
                leading={<IconTile size="md" tone={isRefund ? "warning" : "neutral"} icon={<Icon />} />}
                title={isRefund ? t("book.v2.payments.refundTo", { method }) : method}
                description={
                  <>
                    <span className="inline-block first-letter:uppercase">{formatDate(new Date(item.date), DATE)}</span> · {item.account.lines.map((line) => line.name).join(", ")}
                  </>
                }
                meta={
                  <span className="flex items-center gap-3">
                    <span className="flex flex-col items-end">
                      <span className={`text-sm font-semibold tabular-nums ${isRefund ? "text-status-warning" : "text-text-primary"}`}>{`${isRefund ? "−" : ""}${formatMoney(item.amount)}`}</span>
                      {item.reference && <span className="tabular-nums max-lg:hidden">{item.reference}</span>}
                    </span>
                    <ChevronRight className="size-4" aria-hidden />
                  </span>
                }
              />
            );
          })}
        </ListItemGroup>
      )}
      {movements.length > shown && (
        <Button type="button" variant="outline" className="self-center" onClick={() => setShown(shown + HISTORY_PAGE)}>
          {t("book.v2.explorer.more", { count: Math.min(HISTORY_PAGE, movements.length - shown) })}
        </Button>
      )}
      <AccountDrawer account={open?.account ?? null} onClose={() => setOpenId(null)} formatMoney={formatMoney} canRefund={canRefund} showLinks={false} />
    </HistoryPane>
  );
}
