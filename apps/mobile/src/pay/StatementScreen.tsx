import { parseISO } from "date-fns";
import { View } from "react-native";

import type { RentStatement } from "@/features/payroll/barberPayModel";
import { MoneyLine } from "~/agenda/BillLines";
import { useMyStatement } from "~/data/payroll";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { Badge, Separator, type BadgeVariant } from "~/vaho/data-display";
import { shortRange } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { ModuleScreen } from "~/vaho/navigation";
import { Text } from "~/vaho/typography";

import { usePayAccess } from "./usePayAccess";

type Row = RentStatement["rows"][number];
const STATUS: Readonly<Record<Row["status"], { label: string; variant: BadgeVariant }>> = {
  open: { label: t("payroll.statement.open"), variant: "neutral" },
  approved: { label: t("payroll.statement.approved"), variant: "info" },
  paid: { label: t("payroll.statement.closed"), variant: "positive" },
};

/** «¿Cuánto debo y desde cuándo?»: la renta ciclo por ciclo, con el saldo que se arrastra. */
export function StatementScreen() {
  const { forbidden, isRent, formatMoney } = usePayAccess();
  const title = t("payroll.mine.tab.statement");
  const { data, error, refetch, dataUpdatedAt } = useMyStatement(isRent);
  if (forbidden || !isRent) return <ModuleScreen title={title} forbidden={forbidden ?? "El estado de cuenta es de quien renta su silla."} />;
  const balance = data?.balance ?? 0;
  const heading = balance < 0 ? "Le debes a la barbería" : balance > 0 ? "La barbería te debe" : "Estás al día";
  return (
    <ModuleScreen title={title}>
      <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
      <View className="gap-section">
        {!data ? (
          error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton rows={4} />
        ) : data.rows.length === 0 ? (
          <EmptyState icon="wallet" title="Aún no hay ciclos" description="Aquí queda cada ciclo de renta con lo que pagaste." />
        ) : (
          <>
            <InfoCard testID="estado-saldo" title={heading} description={t(balance < 0 ? "payroll.statement.owesCaption" : "payroll.statement.okCaption", { count: data.rows.length })}>
              <Text weight="bold" tabular numberOfLines={1} adjustsFontSizeToFit tone={balance < 0 ? "warning" : "default"} style={{ fontSize: 34, lineHeight: 41 }}>
                {formatMoney(Math.abs(balance))}
              </Text>
              <MoneyLine label={t("payroll.statement.paidTotal")} value={formatMoney(data.rows.reduce((total, { paid }) => total + paid, 0))} />
            </InfoCard>
            <Cycles rows={[...data.rows].reverse()} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

function Cycles({ rows }: { rows: readonly Row[] }) {
  const { formatMoney, signed } = usePayAccess();
  return (
    <View className="gap-3">
      {rows.map((row) => {
        const parts: readonly [string, number][] = [
          [t("payroll.rent.held"), row.held],
          [t("payroll.statement.charges"), -(row.rent + row.deductions)],
          [t("payroll.column.adjustments"), row.adjustments],
          ["Pagaste de renta", row.paid],
          [t("payroll.statement.paidOut"), -row.paidOut],
        ];
        return (
          <InfoCard key={row.from} title={shortRange(parseISO(row.from), parseISO(row.to)) ?? ""} actions={<Badge variant={STATUS[row.status].variant}>{STATUS[row.status].label}</Badge>}>
            <View>
              {parts.map(([label, amount]) => (amount ? <MoneyLine key={label} label={label} value={amount < 0 ? signed(amount) : formatMoney(amount)} /> : null))}
              <Separator />
              <MoneyLine strong label={t("payroll.statement.cycleBalance")} value={signed(row.balance)} />
              <MoneyLine label={t("payroll.statement.running")} value={signed(row.running)} />
            </View>
          </InfoCard>
        );
      })}
    </View>
  );
}
