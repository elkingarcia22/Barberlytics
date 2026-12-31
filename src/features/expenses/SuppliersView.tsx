import * as React from "react";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError, isApiError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { RowActionsMenu } from "@/components/data-display";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion, SkeletonList } from "@/components/feedback";
import { Field } from "@/components/forms";
import { ConfirmDialog } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useSupplierActions, useSuppliers, type Supplier, type SupplierInput } from "./suppliers";
import { FormDrawer, PageActions } from "@/components/blocks";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const EMPTY: SupplierInput = { name: "", taxId: "", phone: "", email: "", categoryId: null, notes: "" };

/**
 * Gastos › Proveedores: a quién se le paga, con su identificación fiscal y su contacto, cuánto se le paga al mes (fijos
 * llevados al mes y variables de los últimos 90 días), el último gasto y lo pendiente del mes. «Ver sus gastos» filtra la
 * lista por su nombre.
 */
export function SuppliersView({ branchId, ownerMemberId, canDelete, onSeeExpenses }: { branchId: string; ownerMemberId: string | null; canDelete: boolean; onSeeExpenses: (name: string) => void }) {
  const t = useAppT();
  const query = useSuppliers(branchId, ownerMemberId);
  const [editing, setEditing] = React.useState<Supplier | "new" | null>(null);
  const [removing, setRemoving] = React.useState<Supplier | null>(null);
  const { remove } = useSupplierActions();

  return (
    <div className="space-y-stack" data-testid="expenses-suppliers">
      <div className="flex justify-end empty:hidden">
        <PageActions actions={[{ id: "new", label: t("expenses.suppliers.new"), icon: <Plus />, primary: true, onSelect: () => setEditing("new"), testId: "supplier-new" }]} isBlocked={editing !== null || removing !== null} />
      </div>
      <QueryBoundary query={query} loading={<LoadingRegion label={t("expenses.view.suppliers")} data-testid="suppliers-loading"><SkeletonList rows={5} /></LoadingRegion>} empty={{ when: (data) => data.items.length === 0, render: <EmptyState icon="building" title={t("expenses.suppliers.emptyTitle")} description={t("expenses.suppliers.emptyHint")} /> }}>
        {(data) => (
          <ListItemGroup records>
            {data.items.map((supplier) => (
              <SupplierRow key={supplier.id} supplier={supplier} onEdit={() => setEditing(supplier)} onRemove={canDelete ? () => setRemoving(supplier) : undefined} onSeeExpenses={() => onSeeExpenses(supplier.name)} />
            ))}
          </ListItemGroup>
        )}
      </QueryBoundary>
      <SupplierDialog key={editing === "new" ? "new" : (editing?.id ?? "none")} supplier={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="destructive"
        title={t("expenses.suppliers.removeTitle", { name: removing?.name ?? "" })}
        description={t("expenses.suppliers.removeHint")}
        confirmLabel={t("expenses.suppliers.remove")}
        loading={remove.isPending}
        onConfirm={() =>
          removing &&
          remove.mutate(removing.id, {
            onSuccess: () => {
              toast.success(t("expenses.suppliers.removed"), { description: removing.name });
              setRemoving(null);
            },
            onError: (error) => toast.error(describeError(error).description),
          })
        }
      />
    </div>
  );
}

function SupplierRow({ supplier, onEdit, onRemove, onSeeExpenses }: { supplier: Supplier; onEdit: () => void; onRemove?: () => void; onSeeExpenses: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const formatMoney = useMoney();
  const compact = useCompactViewport();
  const contact = [supplier.taxId, supplier.phone, supplier.email].filter(Boolean).join(" · ");
  const facts = [
    supplier.expenses > 0 ? t("expenses.suppliers.count", { count: supplier.expenses }) : t("expenses.suppliers.none"),
    supplier.lastDate ? t("expenses.suppliers.last", { date: formatDate(new Date(`${supplier.lastDate}T12:00:00`), DAY) }) : null,
    supplier.pending > 0 ? t("expenses.suppliers.pending", { amount: formatMoney(supplier.pending) }) : null,
  ].filter(Boolean);
  return (
    <ListItem
      title={supplier.name}
      // En pantalla chica el contacto está al abrirlo; aquí queda lo que decide si toca pagarle.
      description={[compact ? "" : contact, facts.join(" · ")].filter(Boolean).join(" — ")}
      meta={
        supplier.perMonth > 0 ? (
          <span className="text-right">
            <span className="block font-semibold tabular-nums text-text-primary">{formatMoney(supplier.perMonth)}</span>
            <span className="text-ui text-text-muted">{t("expenses.suppliers.perMonth")}</span>
          </span>
        ) : undefined
      }
      actions={
        <RowActionsMenu
          rowLabel={supplier.name}
          actions={[
            { id: "expenses", label: t("expenses.suppliers.seeExpenses"), onSelect: onSeeExpenses },
            ...(compact ? [] : [{ id: "edit", label: t("expenses.suppliers.edit"), icon: <Pencil />, onSelect: onEdit }]),
            ...(onRemove ? [{ id: "remove", label: t("expenses.suppliers.remove"), icon: <Trash2 />, tone: "danger" as const, onSelect: onRemove }] : []),
          ]}
        />
      }
      onClick={compact ? onEdit : undefined}
    />
  );
}

function SupplierDialog({ supplier, onClose }: { supplier: Supplier | "new" | null; onClose: () => void }) {
  const t = useAppT();
  const { create, update } = useSupplierActions();
  const current = supplier && supplier !== "new" ? supplier : null;
  const [draft, setDraft] = React.useState<SupplierInput>(current ? { name: current.name, taxId: current.taxId, phone: current.phone, email: current.email, categoryId: current.categoryId, notes: current.notes } : EMPTY);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const set = <K extends keyof SupplierInput>(key: K, value: SupplierInput[K]) => setDraft((prev) => ({ ...prev, [key]: value }));
  const pending = create.isPending || update.isPending;
  const save = () => {
    setErrors({});
    const done = {
      onSuccess: () => {
        toast.success(t(current ? "expenses.suppliers.updated" : "expenses.suppliers.created"));
        onClose();
      },
      onError: (error: unknown) => {
        const fields = isApiError(error) ? error.fieldErrors : undefined;
        if (fields) setErrors(Object.fromEntries(Object.entries(fields).map(([key, messages]) => [key, messages[0] ?? ""])));
        else toast.error(describeError(error).description);
      },
    };
    if (current) update.mutate({ id: current.id, input: draft }, done);
    else create.mutate(draft, done);
  };
  return (
    <FormDrawer
      as="modal"
      open={supplier !== null}
      title={t(current ? "expenses.suppliers.edit" : "expenses.suppliers.new")}
      onClose={onClose}
      submitLabel={t("common.save")}
      disabled={draft.name.trim().length < 2}
      pending={pending}
      onSubmit={save}
      submitTestId="supplier-save"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("expenses.suppliers.name")} required error={errors.name} className="sm:col-span-2">
          <Input value={draft.name} onChange={(event) => set("name", event.target.value)} maxLength={80} data-testid="supplier-name" />
        </Field>
        <Field label={t("expenses.suppliers.taxId")}>
          <Input value={draft.taxId} onChange={(event) => set("taxId", event.target.value)} maxLength={30} />
        </Field>
        <Field label={t("expenses.suppliers.phone")}>
          <Input value={draft.phone} onChange={(event) => set("phone", event.target.value)} inputMode="tel" maxLength={30} />
        </Field>
        <Field label={t("expenses.suppliers.email")} error={errors.email} className="sm:col-span-2">
          <Input type="email" value={draft.email} onChange={(event) => set("email", event.target.value)} maxLength={120} />
        </Field>
        <Field label={t("expenses.suppliers.notes")} className="sm:col-span-2">
          <Textarea value={draft.notes} onChange={(event) => set("notes", event.target.value)} rows={2} maxLength={300} />
        </Field>
      </div>
      <Text size="ui" tone="muted">
        {t("expenses.suppliers.dialogHint")}
      </Text>
    </FormDrawer>
  );
}
