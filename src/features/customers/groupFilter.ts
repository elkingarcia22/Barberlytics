import { sameConditions, type ConditionGroup } from "@/lib/conditions";
import { isOverdue } from "./overdue";

/**
 * Quién entra en un grupo de clientes (docs/API_CONTRACT.md, «Clientes › Grupos y campañas»): el segmento, un aviso
 * («le toca volver», «cumple esta semana»…), una etiqueta y el origen. Es la misma regla en la lista de Clientes y en
 * el servidor que arma la audiencia de una campaña, así el número que se ve es el que recibe.
 * Un grupo también puede llevar los filtros de «Clientes 2» (ver `BOOK_FILTER_KEYS`).
 */

const DAY_MS = 86_400_000;
/** Cuántos días antes del cumpleaños entra en «cumple esta semana». */
export const BIRTHDAY_WINDOW_DAYS = 7;
/** Cancelaciones más inasistencias desde las que «falla seguido». */
export const UNRELIABLE_MISSES = 3;

export const ALERT_IDS = ["atRisk", "overdue", "birthday", "unreliable"] as const;
export type CustomerAlertId = (typeof ALERT_IDS)[number];

/** Lo que hace falta saber de un cliente para filtrarlo. */
export interface GroupCustomer {
  segment: string;
  lastVisitAt: string | null;
  visitEveryDays: number | null;
  birthDate: string | null;
  cancellations: number;
  noShows: number;
  tags?: readonly string[];
  source?: string | null;
}

/**
 * Los filtros de «Clientes 2» que también puede llevar un grupo: etapa, condición, relación, barbero, motivo,
 * recuperado, restricción y sede. Salen
 * del motor de `engine/` (no de la ficha), así que `matchesGroup` no los mira: el servidor los evalúa sobre el estado
 * que calcula el motor. Un grupo con ellos solo se ve en Clientes 2; uno con segmento o aviso, solo en Clientes.
 */
export const BOOK_FILTER_KEYS = ["stage", "condition", "relationship", "barber", "reason", "wonBack", "restriction", "branch", "promo", "experience", "moment"] as const;
export type BookFilterKey = (typeof BOOK_FILTER_KEYS)[number];

export interface GroupFilters {
  segment: string | null;
  alert: CustomerAlertId | null;
  tag: string | null;
  /** Un origen (`instagram`…) o `unknown` para los que no lo tienen. */
  source: string | null;
  stage?: string | null;
  condition?: string | null;
  relationship?: "shop" | "barber" | null;
  barber?: string | null;
  reason?: string | null;
  /** `yes`: solo los recuperados. */
  wonBack?: string | null;
  restriction?: string | null;
  branch?: string | null;
  /** `responds` o `ignores`: cómo responde a las promociones. */
  promo?: string | null;
  /** Cómo vive sus visitas: `complaint`, `worsening`, `good`, `fair` o `unrated`. */
  experience?: string | null;
  /** Un momento abierto en Fidelización: `some` (alguno) o el motivo. */
  moment?: string | null;
  /** Condiciones armadas a mano (src/lib/conditions); también son de Clientes 2. */
  conditions?: ConditionGroup | null;
}

export const EMPTY_FILTERS: GroupFilters = { segment: null, alert: null, tag: null, source: null };

const ALL_KEYS = ["segment", "alert", "tag", "source", ...BOOK_FILTER_KEYS] as const;
const valueOf = (filters: GroupFilters, key: (typeof ALL_KEYS)[number]): string | null => filters[key] ?? null;

/** Si el grupo usa filtros de Clientes 2 (etapa, condición…): solo Clientes 2 sabe aplicarlo. */
export const usesBookFilters = (filters: GroupFilters): boolean => BOOK_FILTER_KEYS.some((key) => valueOf(filters, key) !== null) || Boolean(filters.conditions);
/** Si el grupo usa el segmento o un aviso de la lista de Clientes: solo Clientes sabe aplicarlo. */
export const usesListFilters = (filters: GroupFilters): boolean => filters.segment !== null || filters.alert !== null;

/** Días que faltan para su cumpleaños (0 = hoy); `null` si no lo dejó. */
export function daysToBirthday(birthDate: string | null, now = new Date()): number | null {
  if (!birthDate) return null;
  const [, month, day] = birthDate.split("-").map(Number);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(today.getFullYear(), month - 1, day);
  if (next < today) next = new Date(today.getFullYear() + 1, month - 1, day);
  return Math.round((next.getTime() - today.getTime()) / DAY_MS);
}

const isActive = (customer: GroupCustomer) => customer.segment !== "blocked" && customer.segment !== "lost";

/** Cada aviso de la lista de Clientes, como regla. */
export const ALERT_MATCHERS: Readonly<Record<CustomerAlertId, (customer: GroupCustomer, now?: Date) => boolean>> = {
  atRisk: (customer) => customer.segment === "atRisk",
  overdue: (customer, now) => isOverdue(customer, now),
  birthday: (customer, now) => {
    const days = daysToBirthday(customer.birthDate, now);
    return isActive(customer) && days !== null && days <= BIRTHDAY_WINDOW_DAYS;
  },
  unreliable: (customer) => isActive(customer) && customer.cancellations + customer.noShows >= UNRELIABLE_MISSES,
};

/** Si un cliente entra en el grupo: cumple todos los filtros puestos (los vacíos no cuentan). */
export function matchesGroup(customer: GroupCustomer, filters: GroupFilters, now = new Date()): boolean {
  if (filters.segment && customer.segment !== filters.segment) return false;
  if (filters.alert && !ALERT_MATCHERS[filters.alert](customer, now)) return false;
  if (filters.tag && !(customer.tags ?? []).includes(filters.tag)) return false;
  if (filters.source && (customer.source ?? "unknown") !== filters.source) return false;
  return true;
}

/** Si no hay ningún filtro: un grupo así sería «todos». */
export const isEmptyFilter = (filters: GroupFilters): boolean => ALL_KEYS.every((key) => !valueOf(filters, key)) && !filters.conditions;

/** Si dos filtros son el mismo grupo. */
export const sameFilters = (a: GroupFilters, b: GroupFilters): boolean => ALL_KEYS.every((key) => valueOf(a, key) === valueOf(b, key)) && sameConditions(a.conditions, b.conditions);
