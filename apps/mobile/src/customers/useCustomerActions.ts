import { customerPermissions } from "@/features/customers/customerPermissions";
import type { BookRow } from "@/features/customers2/types";
import { newAppointment } from "~/agenda/agendaRoutes";
import { useDeleteCustomer, useSetCustomerBlocked } from "~/data/customers";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { FooterAction } from "~/vaho/blocks";
import { toast, toastError } from "~/vaho/feedback";
import { goBack } from "~/vaho/navigation";
import { confirm } from "~/vaho/overlays";

import { callCustomer, writeCustomer } from "./contactCustomer";
import { editCustomer, noteCustomer } from "./customerRoutes";

/** Lo que se puede hacer con un cliente desde su ficha, según el rol. La primera es la que se ve a lo ancho. */
export function useCustomerActions(row: BookRow | undefined): { actions: readonly FooterAction[]; busy: boolean } {
  const { access } = useSession();
  const { canEdit, canDelete, showContact } = customerPermissions(access);
  const block = useSetCustomerBlocked();
  const remove = useDeleteCustomer();
  const busy = block.isPending || remove.isPending;
  if (!row) return { actions: [], busy };

  const { id, name, phone } = row;
  const isBlocked = row.restrictions.includes("blocked");

  const toggleBlocked = async () => {
    const key = isBlocked ? "unblock" : "block";
    const accepted = await confirm({ title: t(`customers.${key}.title`, { name }), message: t(`customers.${key}.hint`), confirmLabel: t(`customers.action.${key}`), destructive: !isBlocked });
    if (!accepted) return;
    try {
      await block.mutateAsync({ id, blocked: !isBlocked });
      toast.success(t(`customers.${key}.done`), { description: name });
    } catch (error) {
      toastError(error);
    }
  };

  const deleteForGood = async () => {
    const accepted = await confirm({ title: t("customers.delete.title", { name }), message: t("customers.delete.hint"), confirmLabel: t("customers.action.delete"), destructive: true });
    if (!accepted) return;
    try {
      await remove.mutateAsync(id);
      toast.success(t("customers.delete.done"), { description: name });
      goBack();
    } catch (error) {
      toastError(error);
    }
  };

  const actions: FooterAction[] = [
    // A un cliente bloqueado no se le agenda: primero se desbloquea.
    ...(isBlocked ? [] : [{ id: "book", label: t("calendar.create.title"), onSelect: () => newAppointment({ clientId: id }) }]),
    ...(showContact
      ? [
          { id: "write", label: t("customers.action.whatsapp"), onSelect: () => writeCustomer(phone) },
          { id: "call", label: "Llamar", onSelect: () => callCustomer(phone) },
        ]
      : []),
    { id: "note", label: t("customers.action.note"), onSelect: () => noteCustomer(id) },
    ...(canEdit
      ? [
          { id: "edit", label: "Editar datos", onSelect: () => editCustomer(id) },
          { id: "block", label: t(isBlocked ? "customers.action.unblock" : "customers.action.block"), menuOnly: true, tone: isBlocked ? undefined : ("danger" as const), onSelect: () => void toggleBlocked() },
        ]
      : []),
    ...(canDelete ? [{ id: "delete", label: t("customers.action.delete"), tone: "danger" as const, onSelect: () => void deleteForGood() }] : []),
  ];
  return { actions, busy };
}
