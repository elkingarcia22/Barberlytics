import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Textarea } from "@/components/ui/textarea";
import { BLOCK_REASON_MAX } from "./types";

/** El motivo de un bloqueo: obligatorio y corto. Lo comparten Clientes y la cita. */
export function BlockReasonField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const t = useAppT();
  return (
    <Field label={t("customers.block.reason")} required description={t("customers.block.reasonCount", { count: value.length, max: BLOCK_REASON_MAX })}>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} maxLength={BLOCK_REASON_MAX} placeholder={t("customers.block.reasonPlaceholder")} data-testid="customer-block-reason" />
    </Field>
  );
}
