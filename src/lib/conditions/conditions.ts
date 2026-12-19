import { z } from "zod";
import { normalizeSearch } from "@/lib/search/personSearch";

/**
 * Filtros con condición: «Visitas es al menos 5 **y** (Sede es Centro **o** Etiquetas contiene cera)». El resultado es
 * JSON, así que se guarda, viaja en la URL y lo evalúa igual la lista y el servidor. Sin nada de la interfaz aquí.
 */

export const CONDITION_OPERATORS = ["is", "isNot", "contains", "notContains", "eq", "gte", "lte", "empty", "notEmpty"] as const;
export type ConditionOperator = (typeof CONDITION_OPERATORS)[number];
/** Qué clase de dato es: de ella salen las comparaciones posibles y con qué se elige el valor. */
export type ConditionFieldType = "select" | "number" | "text";

export const OPERATORS_BY_TYPE: Readonly<Record<ConditionFieldType, readonly ConditionOperator[]>> = {
  select: ["is", "isNot", "empty", "notEmpty"],
  number: ["gte", "lte", "eq", "empty", "notEmpty"],
  text: ["contains", "notContains", "empty", "notEmpty"],
};
/** Las que no comparan con nada: preguntan si hay dato. */
export const takesValue = (operator: ConditionOperator): boolean => operator !== "empty" && operator !== "notEmpty";

/** Cuántas condiciones caben en un filtro, contando las de los grupos. */
export const MAX_CONDITIONS = 20;

export type ConditionValue = readonly string[] | number | string | null;
export interface ConditionRule {
  field: string;
  operator: ConditionOperator;
  value: ConditionValue;
}
/** Un grupo dentro del filtro. No hay grupos dentro de grupos: dos niveles se leen; tres, no. */
export interface ConditionSubgroup {
  match: "all" | "any";
  items: readonly ConditionRule[];
}
export interface ConditionGroup {
  match: "all" | "any";
  items: readonly (ConditionRule | ConditionSubgroup)[];
}

export const EMPTY_CONDITIONS: ConditionGroup = { match: "all", items: [] };
export const isSubgroup = (item: ConditionRule | ConditionSubgroup): item is ConditionSubgroup => "items" in item;

const matchSchema = z.enum(["all", "any"]);
const ruleSchema = z.object({ field: z.string().min(1), operator: z.enum(CONDITION_OPERATORS), value: z.union([z.array(z.string()), z.number(), z.string(), z.null()]).default(null) });
const subgroupSchema = z.object({ match: matchSchema, items: z.array(ruleSchema) });
export const conditionGroupSchema: z.ZodType<ConditionGroup> = z.object({ match: matchSchema, items: z.array(z.union([subgroupSchema, ruleSchema])) });

export const rulesOf = (group: ConditionGroup): ConditionRule[] => group.items.flatMap((item) => (isSubgroup(item) ? [...item.items] : [item]));

/** Si ya dice algo: tiene valor, o no lo necesita. A medio llenar no filtra. */
export function isRuleComplete({ operator, value }: ConditionRule): boolean {
  if (!takesValue(operator)) return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.trim() !== "";
  return value !== null && value.length > 0;
}

/** Solo lo que está completo; `null` si no queda nada. Es lo que se guarda y se aplica. */
export function compactConditions(group: ConditionGroup | null): ConditionGroup | null {
  if (!group) return null;
  const items = group.items
    .map((item) => (isSubgroup(item) ? { ...item, items: item.items.filter(isRuleComplete) } : item))
    .filter((item) => (isSubgroup(item) ? item.items.length > 0 : isRuleComplete(item)));
  return items.length > 0 ? { match: group.match, items } : null;
}

/** Cada campo que se puede filtrar, con su clase. Lo que no esté aquí no pasa. */
export type ConditionTypes = Readonly<Record<string, ConditionFieldType>>;

/** Que el valor sea de la clase del campo: «Visitas es al menos "cinco"» no es una condición. */
function fitsType({ operator, value }: ConditionRule, type: ConditionFieldType): boolean {
  if (!OPERATORS_BY_TYPE[type].includes(operator)) return false;
  if (!takesValue(operator)) return true;
  return type === "number" ? typeof value === "number" : type === "text" ? typeof value === "string" : Array.isArray(value);
}

/**
 * Lo que llega de fuera (la URL, un grupo guardado, el cuerpo de una petición) como filtro, o `null` si no vale. Basta
 * una condición que no se entienda para rechazarlo entero: quitarla en silencio dejaría entrar a más gente de la pedida.
 */
export function readConditions(input: unknown, types: ConditionTypes): ConditionGroup | null {
  const parsed = conditionGroupSchema.safeParse(input);
  if (!parsed.success) return null;
  const group = compactConditions(parsed.data);
  if (!group) return null;
  const rules = rulesOf(group);
  const valid = rules.length <= MAX_CONDITIONS && rules.every((rule) => Object.hasOwn(types, rule.field) && fitsType(rule, types[rule.field]));
  return valid ? group : null;
}

export function parseConditions(text: string | null, types: ConditionTypes): ConditionGroup | null {
  if (!text) return null;
  try {
    return readConditions(JSON.parse(text), types);
  } catch {
    // Una dirección cortada o editada a mano: se lee como «sin condiciones».
    return null;
  }
}

/** Lo que tiene alguien en un campo: un valor, varios (etiquetas) o nada. */
export type ConditionDatum = string | number | readonly string[] | null | undefined;

const isBlank = (datum: ConditionDatum): boolean => datum === null || datum === undefined || datum === "" || (Array.isArray(datum) && datum.length === 0);

function matchesRule({ operator, value }: ConditionRule, datum: ConditionDatum): boolean {
  const blank = isBlank(datum);
  if (operator === "empty") return blank;
  if (operator === "notEmpty") return !blank;
  const owned = blank ? [] : Array.isArray(datum) ? (datum as readonly string[]) : [String(datum)];
  if (operator === "is" || operator === "isNot") {
    const wanted = Array.isArray(value) ? (value as readonly string[]) : [String(value)];
    return owned.some((item) => wanted.includes(item)) === (operator === "is");
  }
  if (operator === "contains" || operator === "notContains") {
    const wanted = normalizeSearch(String(value));
    return owned.some((item) => normalizeSearch(item).includes(wanted)) === (operator === "contains");
  }
  // Sin dato no hay con qué comparar: quien nunca vino no está «a más de 30 días».
  if (typeof datum !== "number" || typeof value !== "number") return false;
  return operator === "gte" ? datum >= value : operator === "lte" ? datum <= value : datum === value;
}

/** Si alguien cumple el filtro. `read` da lo que tiene en cada campo; sin condiciones completas, cumplen todos. */
export function matchesConditions(group: ConditionGroup | null, read: (field: string) => ConditionDatum): boolean {
  const compact = compactConditions(group);
  if (!compact) return true;
  const check = (item: ConditionRule | ConditionSubgroup): boolean => (isSubgroup(item) ? combine(item.match, item.items.map(check)) : matchesRule(item, read(item.field)));
  return combine(compact.match, compact.items.map(check));
}
const combine = (match: "all" | "any", results: readonly boolean[]): boolean => (match === "all" ? results.every(Boolean) : results.some(Boolean));

export const sameConditions = (a: ConditionGroup | null | undefined, b: ConditionGroup | null | undefined): boolean => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
/** El mismo filtro escrito siempre igual, venga con las claves en el orden que venga. */
const canonical = (group: ConditionGroup | null | undefined): unknown => {
  const rule = (item: ConditionRule) => [item.field, item.operator, takesValue(item.operator) ? item.value : null];
  return group ? [group.match, group.items.map((item) => (isSubgroup(item) ? [item.match, item.items.map(rule)] : rule(item)))] : null;
};
