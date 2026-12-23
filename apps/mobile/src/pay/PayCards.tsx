import { parseISO } from "date-fns";
import { View } from "react-native";

import type { MemberGoal, PayDispute } from "@/features/payroll/barberPayModel";
import { ADJUSTMENT_VIEW_KEYS, PAY_METHOD_KEYS, type PayMethod, type PayrollMember, type PayrollRun } from "@/features/payroll/types";
import { MoneyLine } from "~/agenda/BillLines";
import { shortDay } from "~/customers/customerText";
import { t } from "~/i18n";
import { Badge, Separator, type BadgeVariant } from "~/vaho/data-display";
import { Progress } from "~/vaho/feedback";
import { InfoCard } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { Text } from "~/vaho/typography";

import { balanceOf, goalRows, payParts, type GoalRow } from "./payModel";
import { usePayAccess } from "./usePayAccess";

const FIGURE = { fontSize: 34, lineHeight: 41 } as const;

function statusOf(run: PayrollRun | null): { label: string; variant: BadgeVariant; hint: string } {
  if (run?.status === "paid") {
    const method = t(PAY_METHOD_KEYS[run.method as PayMethod] ?? "payroll.payMethod.transfer");
    return { label: t("payroll.run.paid"), variant: "positive", hint: t("payroll.mine.statusPaid", { date: shortDay(run.paidAt ?? run.approvedAt), method }) };
  }
  if (run) return { label: t("payroll.run.approved"), variant: "info", hint: t("payroll.mine.statusApproved", { date: shortDay(run.approvedAt) }) };
  return { label: t("payroll.mine.provisional"), variant: "neutral", hint: "Cambia con cada cita que se cobra, hasta que la barbería lo apruebe." };
}

/** Cuánto es, si ya es definitivo y de dónde sale. */
export function BalanceCard({ member, run }: { member: PayrollMember; run: PayrollRun | null }) {
  const { formatMoney, signed, isRent } = usePayAccess();
  const balance = balanceOf(member);
  const status = statusOf(run);
  const owes = balance < 0;
  const title = !isRent ? t("payroll.mine.earned") : owes ? "Le debes a la barbería" : balance > 0 ? "La barbería te debe" : "Estás al día";
  return (
    <InfoCard testID="pago-total" title={title} actions={<Badge variant={status.variant}>{status.label}</Badge>}>
      <View className="gap-1">
        <Text weight="bold" tabular numberOfLines={1} adjustsFontSizeToFit tone={isRent && owes ? "warning" : "default"} style={FIGURE}>
          {formatMoney(Math.abs(balance))}
        </Text>
        <Text variant="muted">{status.hint}</Text>
      </View>
      <View>
        {payParts(member).map(({ label, amount }) => (
          <MoneyLine key={label} label={label} value={amount < 0 ? signed(amount) : formatMoney(amount)} />
        ))}
      </View>
      {isRent ? <Text variant="muted">{t("payroll.mine.heldHint")}</Text> : null}
    </InfoCard>
  );
}

/** Con renta: lo que vendió menos lo que le cuesta su silla. */
export function ProfitCard({ member }: { member: PayrollMember }) {
  const { formatMoney, signed } = usePayAccess();
  if (member.profit === undefined) return null;
  const costs: readonly [string, number][] = [
    [t("payroll.column.rent"), member.rent],
    [t("payroll.column.deductions"), member.deductions],
    [t("payroll.mine.profit.expenses"), member.chairExpenses?.total ?? 0],
  ];
  return (
    <InfoCard testID="pago-ganancia" title={t("payroll.mine.profit.title")} description={t("payroll.mine.profit.hint")}>
      <View>
        <MoneyLine label={t("payroll.mine.profit.sales")} value={formatMoney(member.serviceSales + member.productSales)} />
        <MoneyLine label={t("payroll.column.tips")} value={formatMoney(member.tips)} />
        {costs.map(([label, value]) => (value ? <MoneyLine key={label} label={label} value={signed(-value)} /> : null))}
        <Separator />
        <MoneyLine strong label={t(member.profit < 0 ? "payroll.mine.profit.loss" : "payroll.mine.profit.total")} value={formatMoney(Math.abs(member.profit))} />
      </View>
    </InfoCard>
  );
}

/** Lo que movió la cifra sin salir de una cita: un bono, un adelanto, un pago de renta. */
export function MovesCard({ member }: { member: PayrollMember }) {
  const { signed, formatMoney } = usePayAccess();
  const adjustments = member.adjustments ?? [];
  const payments = member.rentPayments ?? [];
  if (adjustments.length + payments.length === 0) return null;
  return (
    <ListSection title={t("payroll.mine.movesTitle")}>
      {[
        ...adjustments.map((item) => <ListItem key={item.id} title={t(ADJUSTMENT_VIEW_KEYS[item.kind])} description={item.note || undefined} descriptionLines={2} meta={signed(item.kind === "bonus" ? item.amount : -item.amount)} />),
        ...payments.map((item) => (
          <ListItem key={item.id} title={t("payroll.mine.rentPaid")} description={[shortDay(`${item.date.slice(0, 10)}T12:00:00`), t(PAY_METHOD_KEYS[item.method as PayMethod] ?? "payroll.payMethod.transfer"), item.note].filter(Boolean).join(" · ")} descriptionLines={2} meta={formatMoney(item.amount)} />
        )),
      ]}
    </ListSection>
  );
}

const GOAL_LABEL: Readonly<Record<GoalRow["id"], string>> = { services: t("payroll.goal.serviceSales"), products: t("payroll.goal.productSales"), rebook: t("payroll.goal.rebookRate") };

/** La meta que le puso la barbería y, en escala, lo que falta para ganar un porcentaje mayor. */
export function MemberGoalCard({ data }: { data: MemberGoal }) {
  const { formatMoney } = usePayAccess();
  const rows = data.goal ? goalRows(data.goal, data.progress) : [];
  const { nextTier } = data;
  if (rows.length === 0 && !nextTier) return null;
  const write = (id: GoalRow["id"], value: number) => (id === "rebook" ? `${value} %` : formatMoney(value));
  return (
    <InfoCard testID="pago-meta" title={t("payroll.goal.title")} description={data.goal ? `La puso ${data.goal.setBy}.` : undefined}>
      {rows.map(({ id, value, target, percent }) => (
        <View key={id} className="gap-1.5">
          <MoneyLine label={GOAL_LABEL[id]} value={`${write(id, value)} de ${write(id, target)}`} />
          <Progress value={percent} label={`${GOAL_LABEL[id]}, ${percent} por ciento`} />
        </View>
      ))}
      {nextTier ? <Text>{t(nextTier.currentPercent === null ? "payroll.goal.firstTier" : "payroll.goal.nextTier", { missing: formatMoney(nextTier.missing), percent: nextTier.percent, current: nextTier.currentPercent ?? 0 })}</Text> : null}
    </InfoCard>
  );
}

/** Lo que el barbero dijo que no cuadraba y lo que le respondieron. */
export function DisputeList({ items }: { items: readonly PayDispute[] }) {
  if (items.length === 0) return null;
  return (
    <ListSection title={t("payroll.dispute.listTitle")}>
      {items.map((item) => {
        const about = item.appointmentLabel ?? `Del ${shortDay(`${item.from}T12:00:00`)} al ${shortDay(`${item.to}T12:00:00`)}`;
        return (
          <ListItem
            key={item.id}
            title={about}
            description={item.answer ? `${item.answeredBy}: ${item.answer}` : `«${item.message}» · ${shortDay(parseISO(item.createdAt).toISOString())}`}
            descriptionLines={4}
            badge={<Badge variant={item.status === "open" ? "warning" : "positive"}>{t(item.status === "open" ? "payroll.dispute.open" : "payroll.dispute.closed")}</Badge>}
          />
        );
      })}
    </ListSection>
  );
}
