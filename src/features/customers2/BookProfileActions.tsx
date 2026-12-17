import * as React from "react";
import { useNavigate } from "react-router";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useQueryClient } from "@tanstack/react-query";
import { Ban } from "@/icons/glyphs/Ban";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { NotebookPen } from "@/icons/glyphs/NotebookPen";
import { Pencil } from "@/icons/glyphs/Pencil";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { ScreenActions } from "@/components/app-shell";
import { ScreenHeaderActions, type RailActionSpec } from "@/components/action-rail";
import { useFollowUpRulesAction } from "./useFollowUpRulesAction";
import { ConfirmDialog } from "@/components/overlays";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerFormDrawer } from "@/features/customers/CustomerFormDrawer";
import type { NoteKind } from "@/features/calendar/types";
import { CustomerNoteDrawer } from "@/features/customers/CustomerNoteDrawer";
import { CustomerWhatsAppDialog } from "@/features/customers/CustomerWhatsAppDialog";
import { useDeleteCustomer, useSetCustomerBlocked } from "@/features/customers/queries";
import type { CustomerDetail } from "@/features/customers/types";
import { bookKeys } from "./queries";

/** Por debajo de `md`, las acciones de la ficha se pliegan en «Más». */
const NARROW = "(max-width: 767px)";

/**
 * Lo que se hace con un cliente desde su ficha de «Clientes 2», en la barra flotante como en el resto del producto:
 * agendar, escribirle, anotar, editar, bloquear y borrar. Usa las mismas piezas y el mismo servidor que Clientes —es el
 * mismo cliente— y, tras cada cambio, refresca también lo de Clientes 2.
 */
export function BookProfileActions({
  customer,
  noting,
  onNotingChange,
  noteKind = "note",
  editing = false,
  onEditingChange,
  writing = false,
  onWritingChange,
  blocked = false,
  placement = "rail",
}: {
  customer: CustomerDetail;
  noting: boolean;
  onNotingChange: (open: boolean) => void;
  /** El tipo con el que abre la nota («Agregar» desde Alergias). */
  noteKind?: NoteKind;
  editing?: boolean;
  onEditingChange?: (open: boolean) => void;
  /** Escribirle por WhatsApp pedido desde la ficha («Escribirle» de un vacío). */
  writing?: boolean;
  onWritingChange?: (open: boolean) => void;
  /** Otro panel de la ficha está abierto: la barra no se usa mientras tanto. */
  blocked?: boolean;
  placement?: "rail" | "inline";
}) {
  const t = useAppT();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const perms = useCustomerPermissions();
  const setBlocked = useSetCustomerBlocked();
  const deleteCustomer = useDeleteCustomer();
  const [drawer, setDrawer] = React.useState<"edit" | "whatsapp" | null>(null);
  const [confirmBlock, setConfirmBlock] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: bookKeys.all });
  const isNarrow = useMediaQuery(NARROW);

  const rulesAction = useFollowUpRulesAction();
  const actions: readonly RailActionSpec[] = [
    ...(perms.showContact && customer.phone ? [{ id: "whatsapp", label: t("customers.action.whatsapp"), icon: <MessageCircle className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer("whatsapp") } satisfies RailActionSpec] : []),
    { id: "note", label: t("customers.action.note"), icon: <NotebookPen className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => onNotingChange(true) },
    ...(perms.canEdit ? [{ id: "edit", label: t("action.edit"), icon: <Pencil className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer("edit") } satisfies RailActionSpec] : []),
    ...(perms.canEdit
      ? [
          customer.blocked
            ? ({ id: "unblock", label: t("customers.action.unblock"), icon: <ShieldCheck className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setConfirmBlock(true) } satisfies RailActionSpec)
            : ({ id: "block", label: t("customers.action.block"), icon: <Ban className="size-5" strokeWidth={2} />, scope: ["screen"], tone: "danger", overflow: true, onSelect: () => setConfirmBlock(true) } satisfies RailActionSpec),
        ]
      : []),
    ...(perms.canDelete ? [{ id: "delete", label: t("customers.action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["screen"], tone: "danger", overflow: true, onSelect: () => setConfirmDelete(true) } satisfies RailActionSpec] : []),
    ...(rulesAction ? [{ ...rulesAction, overflow: true }] : []),
    { id: "book", label: t("customers.action.book"), icon: <CalendarPlus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, blockedReason: customer.blocked ? t("customers.action.bookBlocked") : null, onSelect: () => navigate(`/calendario?cliente=${customer.id}`) },
  ];

  const onError = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });

  return (
    <>
      {/* En el modal de la ficha la barra quedaría detrás del velo: allí las acciones van en la cabecera de la ficha. */}
      {placement === "inline" ? (
        // En el celular solo queda «Crear cita» a la vista; lo demás, en «Más».
        <ScreenHeaderActions actions={actions} moreLabel={t("action.more")} compact={isNarrow} />
      ) : (
        // Donde quien mira prefiere las acciones (Personalización): en la cabecera de la ficha o en la barra flotante.
        <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={drawer !== null || editing || writing || blocked || noting || confirmBlock || confirmDelete} />
      )}

      {perms.canEdit && (
        <CustomerFormDrawer
          open={drawer === "edit" || editing}
          onOpenChange={(open) => {
            if (!open) {
              setDrawer(null);
              onEditingChange?.(false);
              refresh();
            }
          }}
          customer={customer}
          branchId={customer.branchId}
        />
      )}
      {(drawer === "whatsapp" || writing) && <CustomerWhatsAppDialog open onOpenChange={(open) => !open && (setDrawer(null), onWritingChange?.(false), refresh())} customer={customer} />}
      <CustomerNoteDrawer key={noteKind} open={noting} onOpenChange={(open) => (onNotingChange(open), !open && refresh())} customerId={customer.id} customerName={customer.name} initialKind={noteKind} />

      <ConfirmDialog
        open={confirmBlock}
        onOpenChange={setConfirmBlock}
        variant={customer.blocked ? "default" : "destructive"}
        title={t(customer.blocked ? "customers.unblock.title" : "customers.block.title", { name: customer.name })}
        description={t(customer.blocked ? "customers.unblock.hint" : "customers.block.hint")}
        confirmLabel={t(customer.blocked ? "customers.action.unblock" : "customers.action.block")}
        loading={setBlocked.isPending}
        onConfirm={() => {
          const blocking = !customer.blocked;
          setBlocked.mutate(
            { id: customer.id, blocked: blocking },
            {
              onSuccess: () => {
                toast.success(t(blocking ? "customers.block.done" : "customers.unblock.done"), { description: customer.name });
                setConfirmBlock(false);
                refresh();
              },
              onError,
            }
          );
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        variant="destructive"
        title={t("customers.delete.title", { name: customer.name })}
        description={t("customers.delete.hint")}
        confirmLabel={t("customers.action.delete")}
        loading={deleteCustomer.isPending}
        onConfirm={() =>
          deleteCustomer.mutate(customer.id, {
            onSuccess: () => {
              toast.success(t("customers.delete.done"), { description: customer.name });
              refresh();
              navigate("/clientes/lista");
            },
            onError,
          })
        }
      />
    </>
  );
}
