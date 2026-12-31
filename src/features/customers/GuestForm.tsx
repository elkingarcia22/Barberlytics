import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { GUEST_NAME_MAX, GUEST_RELATION_MAX, type GuestInput } from "./types";

export interface GuestFieldsProps {
  value: GuestInput;
  onChange: (value: GuestInput) => void;
}

/** Los dos datos de un invitado: su nombre y qué es del cliente. Iguales en la ficha y al crear una cita. */
export function GuestFields({ value, onChange }: GuestFieldsProps) {
  const t = useAppT();
  return (
    <>
      <Field label={t("customers.guests.name")} required>
        <Input value={value.name} onChange={(event) => onChange({ ...value, name: event.target.value })} maxLength={GUEST_NAME_MAX} autoComplete="off" data-testid="customer-guest-name" />
      </Field>
      <Field label={t("customers.guests.relation")} description={t("customers.guests.relationHint")}>
        <Input value={value.relation} onChange={(event) => onChange({ ...value, relation: event.target.value })} maxLength={GUEST_RELATION_MAX} autoComplete="off" data-testid="customer-guest-relation" />
      </Field>
    </>
  );
}
