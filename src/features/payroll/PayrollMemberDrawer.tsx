import { useNavigate } from "react-router";
import { Check } from "@/icons/glyphs/Check";
import { FileText } from "@/icons/glyphs/FileText";
import { X } from "@/icons/glyphs/X";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT } from "@/app/i18n";
import { DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { useBranches } from "@/features/branches";
import { Text } from "@/components/typography";
import { MemberGoalEditor } from "./barber/MemberGoalEditor";
import { PayDisputeList } from "./barber/PayDisputes";
import { PayrollAdjustments } from "./PayrollAdjustments";
import { PayrollLines } from "./PayrollLines";
import { PayrollLoans } from "./PayrollLoans";
import { sortTiers } from "./scale";
import { RentPayments } from "./RentPayments";
import { PAYOUT_KEYS, RULE_KEYS, ruleSchema, type CommissionRule, type CommissionRules, type PayrollLine, type PayrollMember } from "./types";
import { ActionFooter } from "@/components/blocks";

export interface PayrollMemberDrawerProps {
  /** El barbero abierto; `null` cierra el panel. */
  member: PayrollMember | null;
  onClose: () => void;
  formatMoney: (value: number) => string;
  /**
   * El enlace a sus reglas en Equipo. Solo para quien gestiona los pagos del
   * equipo (`barber-payments`); el barbero que mira su propio pago no lo tiene.
   */
  showRulesLink?: boolean;
  /** El periodo y si ya está aprobado: con él se ven y se añaden los ajustes. Sin él, no hay ajustes (el barbero mirando lo suyo). */
  adjustments?: { period: { branchId: string; from: string; to: string }; locked: boolean; canManage: boolean };
  /** El periodo que se mira: con él sale «Comprobante» (para imprimir, guardar en PDF o mandar por WhatsApp). */
  period?: { branchId: string; from: string; to: string };
  /** El barbero mirando lo suyo: «No cuadra» en cada cita abre el reclamo. */
  onDispute?: (line: PayrollLine) => void;
  /** Las fechas que se miran: van en el nombre de lo que se descarga. */
  range: { from: string; to: string };
}

const SCALE_MODE_KEYS = { zero: "payroll.detail.scaleZero", progressive: "payroll.detail.scaleProgressive" } as const;

/**
 * Cómo se llega al pago de un barbero: su forma de pago y sus reglas, la
 * cuenta —lo que suma y lo que resta— y servicio por servicio qué regla se
 * aplicó. Las reglas se cambian en su ficha de Equipo, no aquí.
 */
export function PayrollMemberDrawer({ member, onClose, formatMoney, showRulesLink = true, adjustments, period, range, onDispute }: PayrollMemberDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const branches = useBranches();
  const branchName = (id: string) => branches.find((branch) => branch.id === id)?.name ?? id;

  return (
    <DrawerShell
      open={member !== null}
      onOpenChange={(open) => !open && onClose()}
      size="3xl"
      compactAs="page"
      title={member?.name}
      description={member ? [t(PAYOUT_KEYS[member.payout]), (member.branchIds ?? []).map(branchName).join(", ")].filter(Boolean).join(" · ") : undefined}
      actions={
        member ? (
          <ActionFooter
            actions={[
              ...(period ? [{ id: "payslip", label: t("payroll.payslip.open"), icon: <FileText />, testId: "payroll-payslip", onSelect: () => navigate(`/nomina/comprobante?miembro=${member.memberId}&sucursal=${period.branchId}&desde=${period.from}&hasta=${period.to}`) }] : []),
              ...(showRulesLink ? [{ id: "rules", label: t("payroll.detail.seeRules"), icon: <UserRound />, onSelect: () => navigate(`/usuarios/miembros/${member.memberId}?pestana=${member.payout === "rent" ? "pagos" : "compensacion"}`) }] : []),
            ]}
          />
        ) : undefined
      }
    >
      {member && (
        <div className="space-y-6" data-testid="payroll-detail">
          <section aria-label={t("payroll.detail.rules")} className="space-y-2">
            <Text variant="label">{t("payroll.detail.rules")}</Text>
            <Rules member={member} formatMoney={formatMoney} />
            {member.deducts && <Deducts deducts={member.deducts} />}
          </section>

          <section aria-label={t("payroll.detail.math")} className="rounded-xl bg-surface-subtle p-4">
            <dl className="space-y-2 text-sm">
              {member.payout !== "rent" && member.serviceCommission > 0 && <Row label={t("payroll.column.serviceCommission")} value={`+${formatMoney(member.serviceCommission)}`} />}
              {member.productCommission > 0 && <Row label={t("payroll.column.productCommission")} value={`+${formatMoney(member.productCommission)}`} />}
              {member.salary > 0 && <Row label={t("payroll.column.salary")} value={`+${formatMoney(member.salary)}`} />}
              {member.payout === "rent" ? <Row label={t("payroll.rent.held")} value={`+${formatMoney(member.held ?? 0)}`} /> : <Row label={t("payroll.column.tips")} value={`+${formatMoney(member.tips)}`} />}
              {member.payout !== "rent" && member.tips > 0 && (
                <p className="-mt-1 text-ui text-text-muted" data-testid="payroll-tips-split">
                  {t("payroll.detail.tipsSplit", { cash: formatMoney(member.tipsCash), card: formatMoney(member.tipsCard) })}
                </p>
              )}
              {member.tipsPaidOut > 0 && <Row label={t("payroll.detail.tipsPaidOut")} value={`−${formatMoney(member.tipsPaidOut)}`} negative />}
              {member.tipPoolGiven > 0 && <Row label={t("payroll.detail.tipPoolGiven")} value={`−${formatMoney(member.tipPoolGiven)}`} negative />}
              {member.tipPoolReceived > 0 && <Row label={t("payroll.detail.tipPoolReceived")} value={`+${formatMoney(member.tipPoolReceived)}`} />}
              {member.rent > 0 && <Row label={t("payroll.column.rent")} value={`−${formatMoney(member.rent)}`} negative />}
              {member.deductions > 0 && <Row label={t("payroll.column.deductions")} value={`−${formatMoney(member.deductions)}`} negative />}
              {(member.adjustmentsTotal ?? 0) !== 0 && (
                <Row label={t("payroll.column.adjustments")} value={`${(member.adjustmentsTotal ?? 0) > 0 ? "+" : "−"}${formatMoney(Math.abs(member.adjustmentsTotal ?? 0))}`} negative={(member.adjustmentsTotal ?? 0) < 0} />
              )}
              <div className="flex items-baseline justify-between gap-3 border-t border-border/60 pt-2">
                <dt className="font-semibold text-text-primary">{member.net < 0 ? t("payroll.detail.owes") : t("payroll.detail.toPay")}</dt>
                <dd className={member.net < 0 ? "text-lg font-semibold tabular-nums text-status-warning" : "text-lg font-semibold tabular-nums text-text-primary"}>{formatMoney(Math.abs(member.net))}</dd>
              </div>
              {member.payout === "rent" && member.balance !== undefined && (
                <>
                  <Row label={t("payroll.rent.paid")} value={`+${formatMoney(member.rentPaid ?? 0)}`} />
                  <div className="flex items-baseline justify-between gap-3 border-t border-border/60 pt-2" data-testid="payroll-rent-balance">
                    <dt className="font-semibold text-text-primary">{t("payroll.rent.balance")}</dt>
                    <dd className={member.balance < 0 ? "font-semibold tabular-nums text-status-warning" : "font-semibold tabular-nums text-status-positive"}>
                      {member.balance < 0 ? t("payroll.rent.owes", { amount: formatMoney(-member.balance) }) : member.balance === 0 ? t("payroll.rent.upToDate") : t("payroll.rent.shopOwes", { amount: formatMoney(member.balance) })}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </section>

          {adjustments && member.payout === "rent" && <RentPayments member={member} period={adjustments.period} canManage={adjustments.canManage} formatMoney={formatMoney} />}
          {adjustments && <PayrollAdjustments member={member} period={adjustments.period} locked={adjustments.locked} canManage={adjustments.canManage} formatMoney={formatMoney} />}
          {adjustments && <PayrollLoans member={member} period={adjustments.period} canManage={adjustments.canManage} formatMoney={formatMoney} />}
          {adjustments?.canManage && <PayDisputeList branchId={adjustments.period.branchId} memberId={member.memberId} canAnswer />}
          {adjustments?.canManage && member.payout !== "salary" && <MemberGoalEditor branchId={adjustments.period.branchId} memberId={member.memberId} formatMoney={formatMoney} />}

          <PayrollLines member={member} range={range} formatMoney={formatMoney} onDispute={onDispute} />
        </div>
      )}
    </DrawerShell>
  );
}

function Rules({ member, formatMoney }: { member: PayrollMember; formatMoney: (value: number) => string }) {
  const t = useAppT();
  if (member.payout === "rent") {
    const rates = member.deductionRates;
    return (
      <div className="space-y-2">
        <Text variant="muted">{t("payroll.detail.rentRule", { amount: formatMoney(member.rentBase ?? 0) })}</Text>
        {rates && (
          <div className="flex flex-wrap gap-2" data-testid="payroll-deduction-rates">
            {(["walkIn", "noPreference", "newClient"] as const).map((rule) => (
              <Badge key={rule} variant="neutral">
                {t("payroll.detail.deductionRate", { rule: t(RULE_KEYS[rule]), percent: rates[rule] })}
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (member.payout === "salary") return <Text variant="muted">{t("payroll.detail.salaryRule", { amount: formatMoney(member.salaryBase ?? 0) })}</Text>;
  const rules = member.rules;
  if (!rules) return null;
  if (rules.type === "scale" && rules.scale.length > 0) {
    return (
      <div className="flex flex-wrap gap-2">
        <Badge variant="default">{t(SCALE_MODE_KEYS[rules.scaleMode])}</Badge>
        {sortTiers(rules.scale).map((tier) => (
          <Badge key={tier.from} variant="neutral">
            {t("payroll.detail.tier", { from: formatMoney(tier.from), percent: tier.percent })}
          </Badge>
        ))}
        <ProductRule rules={rules} formatMoney={formatMoney} />
      </div>
    );
  }
  const rateOf = (rule: CommissionRule) => (rule === "basic" ? rules.basic : (rules[rule] ?? rules.basic));
  return (
    <div className="flex flex-wrap gap-2">
      {/* «Nuevo para el barbero» solo sale con su porcentaje: sin él, esa visita cuenta como recurrente. */}
      {ruleSchema.options.filter((rule) => rule !== "newToBarber" || rules.newToBarber !== null).map((rule) => (
        <Badge key={rule} variant={rule === "basic" ? "default" : "neutral"}>
          {t(RULE_KEYS[rule])} · {rateOf(rule)}%
        </Badge>
      ))}
      <ProductRule rules={rules} formatMoney={formatMoney} />
    </div>
  );
}

/** Qué se quita del precio antes de calcular. Lo apagado también se dice: saber que no se descuenta responde la misma pregunta. */
function Deducts({ deducts }: { deducts: NonNullable<PayrollMember["deducts"]> }) {
  const t = useAppT();
  const items = [
    { id: "discounts", label: t("payroll.deducts.discounts"), isOn: deducts.discounts },
    { id: "taxes", label: t(deducts.taxes === "apart" ? "payroll.deducts.taxesApart" : "payroll.deducts.taxes"), isOn: deducts.taxes === "yes" },
    { id: "cost", label: t("payroll.deducts.cost"), isOn: deducts.serviceCost },
  ];
  return (
    <div className="space-y-2 pt-2" data-testid="payroll-deducts">
      <Text variant="caption">{t("payroll.deducts.title")}</Text>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {items.map(({ id, label, isOn }) => (
          <li key={id} className={isOn ? "flex items-center gap-1.5 text-text-primary" : "flex items-center gap-1.5 text-text-muted"}>
            {isOn ? <Check className="size-4 text-status-positive" aria-hidden /> : <X className="size-4" aria-hidden />}
            {label}
            <span className="sr-only">: {t(isOn ? "payroll.deducts.yes" : "payroll.deducts.no")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cómo comisiona por producto, en una etiqueta por regla. */
function ProductRule({ rules, formatMoney }: { rules: CommissionRules; formatMoney: (value: number) => string }) {
  const t = useAppT();
  if (rules.productType === "fixed") return <Badge variant="neutral">{t("payroll.detail.productFixed", { amount: formatMoney(rules.productAmount ?? 0) })}</Badge>;
  if (rules.productType === "scale") {
    return (
      <>
        {sortTiers(rules.productScale).map((tier) => (
          <Badge key={tier.from} variant="neutral">
            {t("payroll.detail.productTier", { from: formatMoney(tier.from), percent: tier.percent })}
          </Badge>
        ))}
      </>
    );
  }
  return rules.productPercent === null ? null : <Badge variant="neutral">{t("payroll.detail.productRule", { percent: rules.productPercent })}</Badge>;
}

function Row({ label, value, negative = false }: { label: string; value: string; negative?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-text-secondary">{label}</dt>
      <dd className={negative ? "tabular-nums text-status-warning" : "tabular-nums text-text-primary"}>{value}</dd>
    </div>
  );
}
