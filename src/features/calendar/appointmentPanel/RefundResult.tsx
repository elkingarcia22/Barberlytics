import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelFooter } from "@/components/overlays";
import { PanelBox } from "@/components/panel";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { REFUND_TO_KEYS } from "@/features/transactions/types";
import type { ModelContext } from "../calendarModel";
import type { Refund } from "../types";
import { Fact } from "./ClientPage";
import { walletAmountOf } from "./walletAmount";

const WHEN: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

export interface RefundResultProps {
  refund: Refund;
  /** Los nombres de lo que se marcó; vacío si se devolvió solo un monto. */
  items: readonly string[];
  ctx: ModelContext;
  onDone: () => void;
}

/** Cómo quedó la devolución: cuánto, su referencia, a dónde fue, por qué y quién la hizo. */
export function RefundResult({ refund, items, ctx, onDone }: RefundResultProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const toWallet = walletAmountOf(refund.wallet);
  const giver = refund.givenBy?.name ?? refund.by;
  return (
    <div className="flex flex-col gap-5" data-testid="panel-refund-result">
      <PanelBox className="gap-0 p-4">
        <Text size="sm" tone="secondary">
          {t("calendar.refund.result.amount")}
        </Text>
        <Heading level={2} className="mb-2 tabular-nums">
          {ctx.formatMoney(refund.amount > 0 ? refund.amount : toWallet)}
        </Heading>
        {refund.reference && <Fact label={t("calendar.refund.result.reference")} value={refund.reference} verbatim />}
        {refund.amount > 0 && <Fact label={t("calendar.refund.result.to")} value={t(REFUND_TO_KEYS[refund.to])} />}
        {toWallet > 0 && <Fact label={t("calendar.refund.result.wallet")} value={ctx.formatMoney(toWallet)} />}
        {items.length > 0 && <Fact label={t("calendar.refund.result.items")} value={items.join(", ")} />}
        <Fact label={t("calendar.refund.result.reason")} value={refund.reason} />
        <Fact label={t("calendar.refund.result.giver")} value={giver} />
        {giver !== refund.by && <Fact label={t("calendar.refund.result.by")} value={refund.by} />}
        <Fact label={t("calendar.refund.result.date")} value={formatDate(new Date(refund.at), WHEN)} />
      </PanelBox>
      <PanelFooter>
        <Button type="button" size="lg" className="w-full" onClick={onDone} data-testid="panel-refund-close">
          {t("calendar.refund.result.done")}
        </Button>
      </PanelFooter>
    </div>
  );
}
