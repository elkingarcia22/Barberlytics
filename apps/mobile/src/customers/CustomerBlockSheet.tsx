import * as React from "react";

import { BLOCK_REASON_MAX } from "@/features/customers/types";
import { useSetCustomerBlocked } from "~/data/customers";
import { t } from "~/i18n";
import { toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";

/** Bloquear a un cliente: el motivo es obligatorio y queda en su ficha. */
export function CustomerBlockSheet({ id, name }: { id: string; name: string }) {
  const block = useSetCustomerBlocked();
  const [reason, setReason] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const save = async () => {
    try {
      await block.mutateAsync({ id, change: { blocked: true, reason: reason.trim() } });
      toast.success(t("customers.block.done"), { description: name });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("customers.block.title", { name })}
      description={t("customers.block.hint")}
      submitLabel={t("customers.action.block")}
      onSubmit={save}
      dirty={!isSaved && reason !== ""}
      pending={block.isPending && !isSaved}
      disabled={reason.trim() === ""}
    >
      <Field label={t("customers.block.reason")} required>
        <Textarea value={reason} onChangeText={setReason} maxLength={BLOCK_REASON_MAX} placeholder={t("customers.block.reasonPlaceholder")} testID="cliente-motivo-bloqueo" />
      </Field>
    </FormSheet>
  );
}
