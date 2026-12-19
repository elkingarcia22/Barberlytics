import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { ConditionField } from "@/components/filters";
import { CUSTOMER_SOURCES } from "@/features/customers/loyalty";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import { BOOK_CONDITION_TYPES, UNKNOWN_SOURCE, type BookConditionId } from "./bookConditions";
import { CONDITIONS, CONDITION_KEYS, RESTRICTIONS, RESTRICTION_KEYS, STAGES, STAGE_KEYS, tagCountsOf } from "./bookModel";
import type { BookBarber, BookRow } from "./types";

export interface BookConditionFieldsInput {
  rows: readonly BookRow[];
  barbers: readonly BookBarber[];
  /** Quien no ve el dinero no filtra por él; quien no ve el contacto, tampoco por correo ni etiquetas. */
  showMoney: boolean;
  showContact: boolean;
}

/** Los datos de un cliente por los que se puede poner una condición, con sus valores y su nombre en la lista. */
export function useBookConditionFields({ rows, barbers, showMoney, showContact }: BookConditionFieldsInput): readonly ConditionField[] {
  const t = useAppT();
  return React.useMemo(() => {
    const always = ["is", "isNot"] as const;
    const field = (id: BookConditionId, label: string, rest: Partial<ConditionField> = {}): ConditionField => ({ id, label, type: BOOK_CONDITION_TYPES[id], ...rest });
    const branches = [...new Set(rows.map((row) => row.branchId))];
    const fields: ConditionField[] = [
      field("visits", t("book.cond.visits"), { operators: ["gte", "lte", "eq"] }),
      field("sinceVisit", t("book.cond.sinceVisit"), { suffix: t("book.cond.days"), operators: ["gte", "lte"] }),
      field("next", t("book.cond.next"), { operators: ["is"], options: [{ value: "yes", label: t("book.cond.yes") }, { value: "no", label: t("book.cond.no") }] }),
      field("stage", t("book.column.stage"), { operators: always, options: STAGES.map((id) => ({ value: id, label: t(STAGE_KEYS[id]) })) }),
      field("condition", t("book.column.condition"), { options: CONDITIONS.map((id) => ({ value: id, label: t(CONDITION_KEYS[id]) })) }),
      field("rhythm", t("book.cond.rhythm"), { suffix: t("book.cond.days") }),
      field("misses", t("book.cond.misses"), { operators: ["gte", "lte", "eq"] }),
      field("relationship", t("book.column.relationship"), { operators: ["is"], options: [{ value: "shop", label: t("book.relationship.shop") }, { value: "barber", label: t("book.filter.barberOwned") }] }),
      field("barber", t("book.cond.barber"), { options: barbers.map((barber) => ({ value: barber.id, label: barber.name })) }),
      field("source", t("customers.form.source"), { operators: always, options: [...CUSTOMER_SOURCES.map((id) => ({ value: id as string, label: t(SOURCE_KEYS[id]) })), { value: UNKNOWN_SOURCE, label: t("customers.origin.none") }] }),
      field("restriction", t("book.filter.restriction"), { options: RESTRICTIONS.map((id) => ({ value: id, label: t(RESTRICTION_KEYS[id]) })) }),
      field("name", t("book.cond.name"), { operators: ["contains", "notContains"] }),
    ];
    if (branches.length > 1) fields.push(field("branch", t("book.column.branch"), { operators: always, options: branches.map((id) => ({ value: id, label: branchName(id) })) }));
    if (showMoney) fields.push(field("ltv", t("book.column.ltv"), { operators: ["gte", "lte"] }));
    if (showContact) {
      fields.push(field("tags", t("book.column.tags"), { options: tagCountsOf(rows).map(([tag, count]) => ({ value: tag, label: tag, meta: String(count) })) }));
      fields.push(field("email", t("customers.column.email")));
    }
    return fields;
  }, [t, rows, barbers, showMoney, showContact]);
}
