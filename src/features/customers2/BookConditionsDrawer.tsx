import * as React from "react";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { EMPTY_CONDITIONS, compactConditions, rulesOf, type ConditionGroup } from "@/lib/conditions";
import { AppliedFilter, ConditionBuilder, FilterPanelAction, describeConditions, newRule, type ConditionField } from "@/components/filters";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { matchesBookConditions } from "./bookConditions";
import type { BookRow } from "./types";

export interface BookConditionsDrawerProps {
  value: ConditionGroup | null;
  fields: readonly ConditionField[];
  /** Sobre quiénes se cuenta mientras se arma: los que ya pasan los demás filtros. */
  rows: readonly BookRow[];
  onApply: (value: ConditionGroup | null) => void;
  onClose: () => void;
}

/**
 * Armar las condiciones de un grupo de clientes («visitas al menos 5 y sin cita»), con cuántos cumplen a la vista. Se
 * monta al abrir: el borrador arranca de lo puesto y no toca la lista hasta aplicar.
 */
export function BookConditionsDrawer({ value, fields, rows, onApply, onClose }: BookConditionsDrawerProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [initial] = React.useState<ConditionGroup>(() => value ?? { ...EMPTY_CONDITIONS, items: [newRule(fields[0])] });
  const [draft, setDraft] = React.useState(initial);
  const ready = compactConditions(draft);
  const pending = rulesOf(draft).length - (ready ? rulesOf(ready).length : 0);
  const fitting = rows.filter((row) => matchesBookConditions(row, ready)).length;
  const apply = () => {
    onApply(ready);
    onClose();
  };
  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      size="xl"
      compactAs="full"
      compactCancelLabel={t("common.cancel")}
      confirmDiscard={draft !== initial}
      title={t("book.cond.title")}
      description={t("book.cond.hint")}
      actions={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span role="status" className="text-sm text-text-muted" data-testid="book-conditions-count">
            {pending > 0 ? t("book.cond.pending", { count: pending }) : t("book.cond.count", { count: formatNumber(fitting), total: formatNumber(rows.length) })}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" data-sheet-cancel onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button onClick={apply} disabled={pending > 0} data-testid="book-conditions-apply">
              {t("book.cond.apply")}
            </Button>
          </div>
        </div>
      }
    >
      <ConditionBuilder fields={fields} value={draft} onChange={setDraft} data-testid="book-conditions" />
    </DrawerShell>
  );
}

/** Lo que dice el panel «Filtros» de las condiciones: las puestas en una frase, que se quitan con la cruz, y el botón para armarlas. */
export function BookConditionsEntry({ value, fields, onOpen, onRemove }: { value: ConditionGroup | null; fields: readonly ConditionField[]; onOpen: () => void; onRemove: () => void }) {
  const t = useAppT();
  const { t: system, formatNumber } = useLocale();
  return (
    <div className="space-y-1.5">
      {value && <AppliedFilter label={t("book.cond.label")} value={describeConditions(value, fields, system, formatNumber)} removeLabel={t("book.cond.remove")} onRemove={onRemove} />}
      <FilterPanelAction onClick={onOpen} data-testid="book-conditions-open">
        <ListFilter /> {t(value ? "book.cond.edit" : "book.cond.add")}
      </FilterPanelAction>
    </div>
  );
}
