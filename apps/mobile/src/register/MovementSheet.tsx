import * as React from "react";

import { CATEGORY_KEYS, expenseCategorySchema } from "@/features/expenses/types";
import { MIN_REASON } from "@/features/transactions/registerModel";
import { useAddMovement, useExpenseCategories } from "~/data/register";
import { t } from "~/i18n";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input, NumberField } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { Checkbox, SegmentedControl, Select } from "~/vaho/selection";

import { useRegisterAccess } from "./useRegisterAccess";

type Direction = "in" | "out";
const DIRECTIONS: readonly { value: Direction; label: string }[] = [
  { value: "out", label: t("transactions.register.movementOut") },
  { value: "in", label: t("transactions.register.movementIn") },
];
const MAX_REASON = 300;
const MAX_SUPPLIER = 80;

/** Efectivo que entra o sale del cajón sin ser un cobro. Una salida puede ser también un gasto de la barbería. */
export function MovementSheet({ date }: { date: string }) {
  const { moneyField } = useRegisterAccess();
  const add = useAddMovement();
  const categories = useExpenseCategories();
  const offline = useOfflineBlock("Anotar");
  const [type, setType] = React.useState<Direction>("out");
  const [amount, setAmount] = React.useState<number | null>(null);
  const [reason, setReason] = React.useState("");
  const [isExpense, setExpense] = React.useState(true);
  const [categoryId, setCategoryId] = React.useState<string>("supplies");
  const [supplier, setSupplier] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const options = [...expenseCategorySchema.options.map((id) => ({ value: id as string, label: t(CATEGORY_KEYS[id]) })), ...(categories.data?.custom ?? []).map(({ id, name }) => ({ value: id, label: name }))];
  const asExpense = type === "out" && isExpense;
  const isValid = amount !== null && amount > 0 && reason.trim().length >= MIN_REASON;

  const save = async () => {
    if (isSaved || !isValid || amount === null) return;
    try {
      await add.mutateAsync({ date, type, amount, reason: reason.trim(), ...(asExpense ? { expense: { categoryId, ...(supplier.trim() ? { supplier: supplier.trim() } : {}) } } : {}) });
      toast.success(t(type === "in" ? "transactions.register.movementInSaved" : "transactions.register.movementOutSaved"));
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title="Entrada o salida"
      description="El efectivo que se mueve sin ser un cobro: el sencillo, un pago a un proveedor."
      submitLabel={type === "in" ? "Anotar entrada" : "Anotar salida"}
      onSubmit={save}
      dirty={!isSaved && Boolean(amount || reason || supplier)}
      pending={add.isPending && !isSaved}
      disabled={isSaved || !isValid || Boolean(offline)}
      submitOnReturn={false}
    >
      <SegmentedControl options={DIRECTIONS} value={type} onChange={(value) => setType(value as Direction)} accessibilityLabel="¿Entra o sale?" />
      <Field label={t("transactions.register.movementAmount")} required>
        <NumberField value={amount} onValueChange={setAmount} min={0} {...moneyField} stepper="none" />
      </Field>
      <Field label="Por qué" description={type === "in" ? "Por ejemplo, sencillo para el cambio." : "Por ejemplo, pago al proveedor."} required>
        <Input value={reason} onChangeText={setReason} maxLength={MAX_REASON} testID="movimiento-motivo" />
      </Field>
      {type === "out" ? <Checkbox checked={isExpense} onCheckedChange={(checked) => setExpense(checked === true)} label="Es un gasto de la barbería" description="Queda también en Gastos, pagado en efectivo." /> : null}
      {asExpense ? (
        <>
          <Field label={t("transactions.register.pettyCashCategory")}>
            <Select options={options} value={categoryId} onValueChange={setCategoryId} inSheet />
          </Field>
          <Field label={t("transactions.register.pettyCashSupplier")}>
            <Input value={supplier} onChangeText={setSupplier} maxLength={MAX_SUPPLIER} testID="movimiento-proveedor" />
          </Field>
        </>
      ) : null}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
