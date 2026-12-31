import * as React from "react";
import { CalendarOff } from "@/icons/glyphs/CalendarOff";
import { Paperclip } from "@/icons/glyphs/Paperclip";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ActionFooter } from "@/components/blocks";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { ExpenseGlyph, ExpenseKindBadge } from "./expensesShared";
import { monthlyEquivalent } from "./expensesUtils";
import { FREQUENCY_KEYS, PAYMENT_METHOD_KEYS, categoryLabel, expenseDateOf, isEnded, type CustomCategory, type Expense, type ExpenseAttachment } from "./types";

export interface ExpenseDrawerProps {
  /** El gasto abierto; `null` cierra el panel. */
  expense: Expense | null;
  onClose: () => void;
  formatMoney: (value: number) => string;
  /** Hoy en la sucursal: dice si un fijo ya terminó. */
  today: string;
  customCategories: readonly CustomCategory[];
  /** Cada acción llega solo si el rol la tiene. Sin ninguna, el panel es de solo lectura. */
  onEdit?: (expense: Expense) => void;
  onEnd?: (expense: Expense) => void;
  onDelete?: (expense: Expense) => void;
}

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const EMPTY = "—";

/**
 * El detalle de un gasto, para leerlo: cuánto vale y cuánto pesa al mes, cuándo, a quién se le paga y sus
 * comprobantes. Lo abre cualquiera que vea Gastos; editar, terminar y borrar salen en el pie según el rol.
 */
export function ExpenseDrawer({ expense, onClose, formatMoney, today, customCategories, onEdit, onEnd, onDelete }: ExpenseDrawerProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const day = (value: string) => formatDate(new Date(`${value}T12:00:00`), DATE);
  const actions = expense
    ? [
        ...(onEdit ? [{ id: "edit", label: t("action.edit"), icon: <Pencil />, testId: "expense-edit", onSelect: () => onEdit(expense) }] : []),
        ...(onEnd && expense.kind === "fixed" && !expense.endDate ? [{ id: "end", label: t("expenses.action.end"), icon: <CalendarOff />, onSelect: () => onEnd(expense) }] : []),
        ...(onDelete ? [{ id: "delete", label: t("action.delete"), icon: <Trash2 />, tone: "danger" as const, onSelect: () => onDelete(expense) }] : []),
      ]
    : [];
  const monthly = expense ? monthlyEquivalent(expense) : null;

  return (
    <DrawerShell
      open={expense !== null}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      compactAs="page"
      leading={expense && <ExpenseGlyph kind={expense.kind} />}
      title={expense?.name ?? t("expenses.detail.title")}
      description={expense ? categoryLabel(t, expense.categoryId, customCategories) : undefined}
      actions={actions.length > 0 ? <ActionFooter actions={actions} /> : undefined}
    >
      {expense && (
        <div className="space-y-5" data-testid="expense-detail">
          <div className="rounded-xl bg-surface-subtle p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Text variant="caption">{t("expenses.column.amount")}</Text>
                <p className="text-2xl font-semibold tabular-nums text-text-primary">{formatMoney(expense.amount)}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                <ExpenseKindBadge kind={expense.kind} />
                {isEnded(expense, today) && <Badge variant="neutral">{t("expenses.ended")}</Badge>}
                {expense.movementId && <Badge variant="neutral">{t("expenses.detail.pettyCash")}</Badge>}
              </div>
            </div>
            <Text variant="muted" className="mt-2">
              {expense.description || t("expenses.detail.noDescription")}
            </Text>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {expense.frequency && <Fact label={t("expenses.column.frequency")} value={t(FREQUENCY_KEYS[expense.frequency])} />}
            {monthly !== null && <Fact label={t("expenses.detail.monthly")} value={formatMoney(monthly)} />}
            <Fact label={t(expense.kind === "fixed" ? "expenses.detail.started" : "expenses.detail.spentOn")} value={day(expenseDateOf(expense))} />
            {expense.endDate && <Fact label={t("expenses.detail.ended")} value={day(expense.endDate)} />}
            {expense.kind === "fixed" && <Fact label={t("expenses.detail.dueDay")} value={expense.dueDay ? t("expenses.detail.dueDayValue", { day: expense.dueDay }) : EMPTY} />}
            <Fact label={t("expenses.column.supplier")} value={expense.supplier || EMPTY} />
            <Fact label={t("expenses.form.paymentMethod")} value={expense.paymentMethod ? t(PAYMENT_METHOD_KEYS[expense.paymentMethod]) : EMPTY} />
            {expense.createdBy && <Fact label={t("expenses.detail.createdBy")} value={expense.createdBy} />}
          </dl>

          <section aria-label={t("expenses.detail.attachments")} className="space-y-2 border-t border-border/60 pt-4">
            <Text variant="label">{t("expenses.detail.attachments")}</Text>
            <Attachments files={expense.attachments ?? []} />
          </section>
        </div>
      )}
    </DrawerShell>
  );
}

/** Las fotos se ven aquí mismo; tocar cualquiera la descarga, y un PDF también. */
function Attachments({ files }: { files: readonly ExpenseAttachment[] }) {
  const t = useAppT();
  if (files.length === 0) return <Text variant="muted">{t("expenses.detail.noAttachments")}</Text>;
  return (
    <ul className="space-y-2">
      {files.map((file) => (
        <li key={file.id}>
          <a href={file.dataUrl} download={file.name} className="block overflow-hidden rounded-lg border border-border/60 text-sm text-text-primary hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            {file.type.startsWith("image/") && <img src={file.dataUrl} alt={file.name} className="max-h-64 w-full bg-surface-subtle object-contain" />}
            <span className="flex items-center gap-2 p-3">
              <Paperclip className="size-4 shrink-0 text-text-muted" aria-hidden />
              <span className="min-w-0 truncate">{file.name}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-ui text-text-muted">{label}</dt>
      <dd className="text-sm text-text-primary [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}
