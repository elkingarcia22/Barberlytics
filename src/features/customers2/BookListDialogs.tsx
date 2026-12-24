import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { ConfirmDialog } from "@/components/overlays";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerBulkWhatsAppDialog } from "@/features/customers/CustomerBulkWhatsAppDialog";
import { CustomerImportDrawer } from "@/features/customers/CustomerImportDrawer";
import { CustomerNoteDrawer } from "@/features/customers/CustomerNoteDrawer";
import { CustomerTagDialog } from "@/features/customers/CustomerTagDialog";
import { PrivacyRequestsDrawer } from "@/features/customers/PrivacyRequestsDrawer";
import { useDeleteCustomer, useSetCustomerBlocked } from "@/features/customers/queries";
import type { Customer } from "@/features/customers/types";
import { bookKeys } from "./queries";
import type { BookRow } from "./types";

/** Qué ventana de la lista está abierta: una a la vez. */
export type BookListDialog =
  | { kind: "import" }
  | { kind: "privacy" }
  | { kind: "whatsapp"; customers: readonly Customer[] }
  | { kind: "tag"; ids: readonly string[] }
  | { kind: "note"; row: BookRow }
  | { kind: "block"; row: BookRow }
  | { kind: "delete"; row: BookRow };

interface BookListDialogsProps {
  dialog: BookListDialog | null;
  onClose: () => void;
  /** Algo se hizo con los marcados (se envió, se etiquetó, se borró). Cancelar no lo llama: siguen marcados. */
  onDone: () => void;
  branchId: string;
}

/**
 * Las ventanas de la lista de «Clientes 2»: importar, solicitudes de datos, WhatsApp a varios, etiquetar, anotar,
 * bloquear y borrar. Son las de Clientes —el mismo cliente, el mismo servidor—; al cerrarlas se refresca Clientes 2.
 */
export function BookListDialogs({ dialog, onClose, onDone, branchId }: BookListDialogsProps) {
  const t = useAppT();
  const queryClient = useQueryClient();
  const perms = useCustomerPermissions();
  const setBlocked = useSetCustomerBlocked();
  const deleteCustomer = useDeleteCustomer();
  const close = () => {
    void queryClient.invalidateQueries({ queryKey: bookKeys.all });
    onClose();
  };
  const onError = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });
  const row = dialog && "row" in dialog ? dialog.row : null;
  const blocked = row?.restrictions.includes("blocked") ?? false;

  return (
    <>
      <CustomerImportDrawer open={dialog?.kind === "import"} onOpenChange={(open) => !open && close()} branchId={branchId} />
      {perms.canLogPrivacy && <PrivacyRequestsDrawer open={dialog?.kind === "privacy"} onOpenChange={(open) => !open && close()} canClose={perms.canManagePrivacy} />}
      {dialog?.kind === "whatsapp" && <CustomerBulkWhatsAppDialog open onOpenChange={(open) => !open && close()} customers={[...dialog.customers]} purpose="free" onSent={onDone} />}
      {dialog?.kind === "tag" && <CustomerTagDialog ids={dialog.ids} onClose={close} onDone={onDone} />}
      <CustomerNoteDrawer open={dialog?.kind === "note"} onOpenChange={(open) => !open && close()} customerId={dialog?.kind === "note" ? dialog.row.id : null} customerName={dialog?.kind === "note" ? dialog.row.name : ""} />

      <ConfirmDialog
        open={dialog?.kind === "block"}
        onOpenChange={(open) => !open && onClose()}
        variant={blocked ? "default" : "destructive"}
        title={t(blocked ? "customers.unblock.title" : "customers.block.title", { name: row?.name ?? "" })}
        description={t(blocked ? "customers.unblock.hint" : "customers.block.hint")}
        confirmLabel={t(blocked ? "customers.action.unblock" : "customers.action.block")}
        loading={setBlocked.isPending}
        onConfirm={() => {
          if (!row) return;
          setBlocked.mutate(
            { id: row.id, blocked: !blocked },
            {
              onSuccess: () => {
                toast.success(t(blocked ? "customers.unblock.done" : "customers.block.done"), { description: row.name });
                close();
              },
              onError,
            }
          );
        }}
      />
      <ConfirmDialog
        open={dialog?.kind === "delete"}
        onOpenChange={(open) => !open && onClose()}
        variant="destructive"
        title={t("customers.delete.title", { name: row?.name ?? "" })}
        description={t("customers.delete.hint")}
        confirmLabel={t("customers.action.delete")}
        loading={deleteCustomer.isPending}
        onConfirm={() => {
          if (!row) return;
          deleteCustomer.mutate(row.id, {
            onSuccess: () => {
              toast.success(t("customers.delete.done"), { description: row.name });
              onDone();
              close();
            },
            onError,
          });
        }}
      />
    </>
  );
}
