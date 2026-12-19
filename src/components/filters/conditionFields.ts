import type { MessageKey, MessageParams } from "@/i18n";
import { OPERATORS_BY_TYPE, compactConditions, isSubgroup, takesValue, type ConditionFieldType, type ConditionGroup, type ConditionOperator, type ConditionRule, type ConditionSubgroup } from "@/lib/conditions";

export interface ConditionFieldOption {
  value: string;
  label: string;
  /** Un dato corto a la derecha, como cuántos hay con ese valor. */
  meta?: string;
}

/** Un dato por el que se puede poner una condición. */
export interface ConditionField {
  id: string;
  label: string;
  type: ConditionFieldType;
  /** Los valores de un campo `select`. */
  options?: readonly ConditionFieldOption[];
  /** La unidad de un número («días», «%»). */
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Las comparaciones que tienen sentido, si no son todas las de su clase. */
  operators?: readonly ConditionOperator[];
}

export const operatorsOf = (field: ConditionField): readonly ConditionOperator[] => field.operators ?? OPERATORS_BY_TYPE[field.type];

/** Una condición recién puesta sobre un campo: su primera comparación, sin valor. */
export const newRule = (field: ConditionField): ConditionRule => ({ field: field.id, operator: operatorsOf(field)[0], value: null });

type Translate = (key: MessageKey, params?: MessageParams) => string;

/** El filtro en una frase: «Visitas es al menos 5 y (Sede es Centro o Etiquetas es cera)». Vacía si no hay nada completo. */
export function describeConditions(group: ConditionGroup | null, fields: readonly ConditionField[], t: Translate, formatNumber: (value: number) => string = String): string {
  const compact = compactConditions(group);
  if (!compact) return "";
  const rule = ({ field: id, operator, value }: ConditionRule): string => {
    const field = fields.find((item) => item.id === id);
    const head = `${field?.label ?? id} ${t(`conditions.op.${operator}`)}`;
    if (!takesValue(operator)) return head;
    if (typeof value === "number") return `${head} ${formatNumber(value)}${field?.suffix ? ` ${field.suffix}` : ""}`;
    if (typeof value === "string") return `${head} «${value}»`;
    return `${head} ${(value ?? []).map((item) => field?.options?.find((option) => option.value === item)?.label ?? item).join(", ")}`;
  };
  const joined = (match: ConditionGroup["match"], parts: readonly string[]) => parts.join(` ${t(match === "all" ? "conditions.and" : "conditions.or")} `);
  const part = (item: ConditionRule | ConditionSubgroup): string => {
    if (!isSubgroup(item)) return rule(item);
    const text = joined(item.match, item.items.map(rule));
    return item.items.length > 1 ? `(${text})` : text;
  };
  return joined(compact.match, compact.items.map(part));
}
