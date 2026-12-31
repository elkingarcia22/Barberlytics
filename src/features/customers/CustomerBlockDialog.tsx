import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { FormDrawer } from "@/components/blocks";
import { ConfirmDialog } from "@/components/overlays";
import { toastError } from "@/lib/query";
import { BlockReasonField } from "./BlockReasonField";
import { useSetCustomerBlocked } from "./queries";

export interface CustomerBlockDialogProps {
  customer: { id: string; name: string; blocked: boolean };
  onClose: () => void;
  onDone?: () => void;
}

/** Bloquear a un cliente, con su motivo, o desbloquearlo. Se monta al abrir. */
export function CustomerBlockDialog({ customer, onClose, onDone }: CustomerBlockDialogProps) {
  const t = useAppT();
  const setBlocked = useSetCustomerBlocked();
  const [reason, setReason] = React.useState("");
  // Se fija al abrir: al guardar, la ficha cambia antes de que la ventana se cierre.
  const [unblocking] = React.useState(customer.blocked);
  const save = () =>
    setBlocked.mutate(
      { id: customer.id, change: unblocking ? { blocked: false } : { blocked: true, reason: reason.trim() } },
      {
        onSuccess: () => {
          toast.success(t(unblocking ? "customers.unblock.done" : "customers.block.done"), { description: customer.name });
          onDone?.();
          onClose();
        },
        onError: toastError,
      }
    );

  if (unblocking) {
    return (
      <ConfirmDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("customers.unblock.title", { name: customer.name })}
        description={t("customers.unblock.hint")}
        confirmLabel={t("customers.action.unblock")}
        loading={setBlocked.isPending}
        onConfirm={save}
      />
    );
  }
  return (
    <FormDrawer
      as="modal"
      tone="danger"
      open
      onClose={onClose}
      title={t("customers.block.title", { name: customer.name })}
      description={t("customers.block.hint")}
      submitLabel={t("customers.action.block")}
      disabled={!reason.trim()}
      pending={setBlocked.isPending}
      onSubmit={save}
      testId="customer-block"
      submitTestId="customer-block-save"
    >
      <BlockReasonField value={reason} onChange={setReason} />
    </FormDrawer>
  );
}
