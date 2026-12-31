import * as React from "react";
import { Eye } from "@/icons/glyphs/Eye";
import { EyeOff } from "@/icons/glyphs/EyeOff";
import { Landmark } from "@/icons/glyphs/Landmark";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useCurrencyInput } from "@/features/branches";
import { useBankOptionsQuery, useRevealBank } from "../queries";
import { Field, NumberField, SearchableSelect } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/typography";
import { InfoRow } from "../teamShared";
import type { Payments } from "../types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InfoCard, Stat } from "@/components/layout";

/**
 * La pestaña Pagos de un barbero de renta: la base de la renta, las tres
 * deducciones por los clientes que le puso la barbería y su cuenta bancaria. El banco
 * sale de una lista; el documento (Colombia) o el número de ruta, según el país.
 */

export interface PaymentsFormProps {
  /** La sucursal de la persona: su país decide los bancos y si se pide documento o número de ruta. */
  branchId: string;
  value: Payments;
  onChange: (value: Payments) => void;
  errors?: Record<string, string>;
}

const COLOMBIA = "CO";
/** El valor de «Sin banco»: el selector no admite uno vacío. */
const NO_BANK = "__none__";

const DEDUCTIONS = [
  { key: "walkInDeduction", labelKey: "teamMember.payments.walkInDeduction" },
  { key: "newClientDeduction", labelKey: "teamMember.payments.newClientDeduction" },
  { key: "noPreferenceDeduction", labelKey: "teamMember.payments.noPreferenceDeduction" },
] as const;

export function PaymentsForm({ branchId, value, onChange, errors = {} }: PaymentsFormProps) {
  const t = useAppT();
  const { symbol } = useCurrencyInput();
  const options = useBankOptionsQuery(branchId);
  const banks = options.data?.banks ?? [];
  // Un banco escrito antes de que hubiera lista se conserva como una opción más.
  const listed = value.bankName && !banks.includes(value.bankName) ? [value.bankName, ...banks] : banks;
  const set = <K extends keyof Payments>(key: K, next: Payments[K]) => onChange({ ...value, [key]: next });
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]" data-testid="payments-form">
      <InfoCard title={t("teamMember.payments.title")} description={t("teamMember.payments.hint")}>
        <div className="space-y-4">
          <Field label={t("teamMember.payments.rentBase")} required description={t("teamMember.payments.rentBaseHint")} error={errors.rentBase}>
            <NumberField value={value.rentBase} onValueChange={(rentBase) => set("rentBase", rentBase ?? 0)} min={0} step={10} prefix={symbol} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            {DEDUCTIONS.map((field) => (
              <Field key={field.key} label={t(field.labelKey)}>
                <NumberField value={value[field.key]} onValueChange={(next) => set(field.key, next ?? 0)} min={0} max={100} suffix="%" size="sm" />
              </Field>
            ))}
          </div>
        </div>
      </InfoCard>
      <InfoCard title={t("teamMember.payments.bank")} description={t("teamMember.payments.bankHint")}>
        <div className="space-y-4">
          <Field label={t("teamMember.payments.bankName")} error={options.isError ? t("teamMember.payments.optionsError") : undefined}>
            {/* En un país sin lista (o si no cargó), el banco se escribe. */}
            {!options.isPending && banks.length === 0 ? (
              <Input value={value.bankName} onChange={(event) => set("bankName", event.target.value)} data-testid="payments-bank" />
            ) : (
              <SearchableSelect
                options={[{ value: NO_BANK, label: t("teamMember.payments.noBank") }, ...listed.map((bank) => ({ value: bank, label: bank }))]}
                value={value.bankName || undefined}
                onValueChange={(next) => set("bankName", next === NO_BANK ? "" : next)}
                placeholder={t("teamMember.payments.pickBank")}
                disabled={options.isPending}
              />
            )}
          </Field>
          <Field label={t("teamMember.payments.accountNumber")} description={t("teamMember.payments.accountHint")} error={errors.accountNumber}>
            <Input value={value.accountNumber} onChange={(event) => set("accountNumber", event.target.value)} inputMode="numeric" autoComplete="off" data-testid="payments-account" />
          </Field>
          {options.data?.country === COLOMBIA && (
            <>
              <Field label={t("teamMember.payments.documentType")}>
                <Select value={value.documentType} onValueChange={(next) => set("documentType", next)}>
                  <SelectTrigger data-testid="payments-document-type">
                    <SelectValue placeholder={t("teamMember.payments.pickDocument")} />
                  </SelectTrigger>
                  <SelectContent>
                    {options.data.documentTypes.map((type) => (
                      <SelectItem key={type.code} value={type.code}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t("teamMember.payments.documentNumber")} error={errors.documentNumber}>
                <Input value={value.documentNumber} onChange={(event) => set("documentNumber", event.target.value)} autoComplete="off" data-testid="payments-document" />
              </Field>
            </>
          )}
          {options.data && options.data.country !== COLOMBIA && (
            <Field label={t("teamMember.payments.routingNumber")}>
              <Input value={value.routingNumber} onChange={(event) => set("routingNumber", event.target.value)} inputMode="numeric" autoComplete="off" data-testid="payments-routing" />
            </Field>
          )}
        </div>
      </InfoCard>
    </div>
  );
}

export function PaymentsView({ memberId, branchId, value, formatMoney }: { memberId: string; branchId: string; value: Payments; formatMoney: (value: number) => string }) {
  const t = useAppT();
  // El número completo solo con la identidad confirmada (el servidor lo manda siempre enmascarado).
  const reveal = useRevealBank();
  const options = useBankOptionsQuery(branchId);
  const [shown, setShown] = React.useState<{ account: string; document: string } | null>(null);
  const toggle = () =>
    shown
      ? setShown(null)
      : reveal.mutate(memberId, {
          onSuccess: (bank) => setShown({ account: bank.accountNumber, document: bank.documentNumber }),
          onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
        });
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <InfoCard title={t("teamMember.payments.title")} description={t("teamMember.payments.hint")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label={t("teamMember.payments.rentBase")}>{formatMoney(value.rentBase)}</Stat>
          {DEDUCTIONS.map((field) => (
            <Stat key={field.key} label={t(field.labelKey)}>
              {value[field.key]}%
            </Stat>
          ))}
        </div>
      </InfoCard>
      <InfoCard title={t("teamMember.payments.bank")} description={t("teamMember.payments.bankHint")}>
        <InfoRow icon={<Landmark />} label={t("teamMember.payments.bankName")}>
          {value.bankName || <Text variant="muted">--</Text>}
        </InfoRow>
        <InfoRow label={t("teamMember.payments.accountNumber")}>
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono" data-testid="payments-account-value">
              {shown?.account || value.accountNumber || "--"}
            </span>
            {(value.accountNumber || value.documentNumber) && (
              <Button type="button" size="xs" variant="ghost" onClick={toggle} disabled={reveal.isPending} data-testid="payments-account-reveal">
                {shown ? <EyeOff /> : <Eye />} {t(shown ? "teamMember.payments.hideAccount" : "teamMember.payments.showAccount")}
              </Button>
            )}
          </span>
        </InfoRow>
        {options.data?.country === COLOMBIA && (
          <InfoRow label={options.data.documentTypes.find((type) => type.code === value.documentType)?.name ?? t("teamMember.payments.document")}>
            <span className="font-mono">{shown?.document || value.documentNumber || "--"}</span>
          </InfoRow>
        )}
        {options.data && options.data.country !== COLOMBIA && (
          <InfoRow label={t("teamMember.payments.routingNumber")}>
            <span className="font-mono">{value.routingNumber || "--"}</span>
          </InfoRow>
        )}
      </InfoCard>
    </div>
  );
}
