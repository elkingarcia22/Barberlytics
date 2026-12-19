import type { AppMessageKey } from "@/app/i18n/types";
import { promoAnswerOf, type PromoAnswer } from "./touches";
import type { GroupFilters } from "@/features/customers/groupFilter";
import { DEFAULT_FOLLOW_UP_RULES, FOLLOW_UP_REASONS, RHYTHM_REASONS, followUpReasonOf, type FollowUpReason } from "@/features/customers/engine";
import { MOMENT_REASONS, type MomentReason } from "@/features/customers/engine";
import { parseConditions, readConditions, type ConditionGroup } from "@/lib/conditions";
import { BOOK_CONDITION_TYPES, UNKNOWN_SOURCE, barberOf, matchesBookConditions } from "./bookConditions";
import type { BookConditionKind, BookExperience, BookRestriction, BookRow, BookStage } from "./types";

/**
 * Lo que la lista de «Clientes 2» hace con sus filas, sin JSX: los filtros que viven en la URL, los motivos
 * de la franja de hoy, el recuento por etapa y cómo se dice un ritmo. Todo sobre lo que calculó el motor.
 */

export const STAGES: readonly BookStage[] = ["none", "new", "retained", "repeat", "vip"];
export const CONDITIONS: readonly BookConditionKind[] = ["learning", "onRhythm", "due", "late", "slipping", "lost"];
/** Las restricciones que se pueden filtrar, en el orden en que pesan. */
export const RESTRICTIONS: readonly BookRestriction[] = ["blocked", "smsStop", "noPromotions", "onlineOnly"];
export const RESTRICTION_KEYS: Readonly<Record<BookRestriction, AppMessageKey>> = { blocked: "book.restriction.blocked", onlineOnly: "book.restriction.onlineOnly", smsStop: "book.restriction.smsStop", noPromotions: "book.restriction.noPromotions" };

export const STAGE_KEYS: Readonly<Record<BookStage, AppMessageKey>> = { none: "book.stage.none", new: "book.stage.new", retained: "book.stage.retained", repeat: "book.stage.repeat", vip: "book.stage.vip" };
export const STAGE_HINT_KEYS: Readonly<Record<BookStage, AppMessageKey>> = { none: "book.stage.noneHint", new: "book.stage.newHint", retained: "book.stage.retainedHint", repeat: "book.stage.repeatHint", vip: "book.stage.vipHint" };
export const CONDITION_KEYS: Readonly<Record<BookConditionKind, AppMessageKey>> = { learning: "book.condition.learning", onRhythm: "book.condition.onRhythm", due: "book.condition.due", late: "book.condition.late", slipping: "book.condition.slipping", lost: "book.condition.lost" };
export const CONDITION_HINT_KEYS: Readonly<Record<BookConditionKind, AppMessageKey>> = { learning: "book.condition.learningHint", onRhythm: "book.condition.onRhythmHint", due: "book.condition.dueHint", late: "book.condition.lateHint", slipping: "book.condition.slippingHint", lost: "book.condition.lostHint" };

/** Por qué alguien necesita algo hoy, en el orden en que duele no hacerlo: la misma regla que la cola de Seguimiento. */
export type TodayReason = FollowUpReason;
/** La franja de la lista cuenta lo que sale del ritmo; Seguimiento, todos los motivos. */
export const TODAY_REASONS: readonly TodayReason[] = RHYTHM_REASONS;
export const QUEUE_REASONS: readonly TodayReason[] = FOLLOW_UP_REASONS;
export const REASON_KEYS: Readonly<Record<TodayReason, AppMessageKey>> = { slipping: "book.reason.slipping", late: "book.reason.late", noSecond: "book.reason.noSecond", lost: "book.reason.lost", unreliable: "book.reason.unreliable", birthday: "book.reason.birthday", anniversary: "book.reason.anniversary", visitMilestone: "book.reason.visitMilestone", firstThanks: "book.reason.firstThanks", expiring: "book.reason.expiring" };
export const REASON_HINT_KEYS: Readonly<Record<TodayReason, AppMessageKey>> = { slipping: "book.reason.slippingHint", late: "book.reason.lateHint", noSecond: "book.reason.noSecondHint", lost: "book.reason.lostHint", unreliable: "book.reason.unreliableHint", birthday: "book.reason.birthdayHint", anniversary: "book.reason.anniversaryHint", visitMilestone: "book.reason.visitMilestoneHint", firstThanks: "book.reason.firstThanksHint", expiring: "book.reason.expiringHint" };

/**
 * El motivo de hoy de un cliente, o `null`. Quien tiene cita por delante o está bloqueado no entra: una
 * reserva lo saca de la cola sin cambiar su condición.
 */
export function reasonOf(row: BookRow): TodayReason | null {
  if (row.state.nextAppointment !== null || row.restrictions.includes("blocked")) return null;
  return followUpReasonOf(row.state, DEFAULT_FOLLOW_UP_RULES);
}

/**
 * Cómo vive sus visitas, en una sola palabra para filtrar (lo de Fidelización › Satisfacción): primero lo que pide
 * actuar —una queja sin resolver, que va empeorando—, luego buena (4 ★ o más) o regular; sin calificar si nunca lo hizo.
 */
export const EXPERIENCES = ["complaint", "worsening", "good", "fair", "unrated"] as const;
export type Experience = (typeof EXPERIENCES)[number];
/** Desde cuántas estrellas (ponderadas) una experiencia es buena. */
export const GOOD_EXPERIENCE_MIN = 4;
export const EXPERIENCE_KEYS: Readonly<Record<Experience, AppMessageKey>> = { complaint: "book.experience.complaint", worsening: "book.experience.worsening", good: "book.experience.good", fair: "book.experience.fair", unrated: "book.experience.unrated" };
const EXPERIENCE_PARAM: Readonly<Record<Experience, string>> = { complaint: "queja", worsening: "empeora", good: "buena", fair: "regular", unrated: "sin-calificar" };

export function experienceOf(experience: BookExperience | null): Experience {
  if (experience === null) return "unrated";
  if (experience.unresolved > 0) return "complaint";
  if (experience.trend === "down") return "worsening";
  return experience.weighted >= GOOD_EXPERIENCE_MIN ? "good" : "fair";
}
const experienceFrom = (value: string | null | undefined): Experience | null => EXPERIENCES.find((id) => id === value || EXPERIENCE_PARAM[id] === value) ?? null;

/** `some`: tiene alguno abierto; o uno en concreto. (No `any`: es el valor del panel para «sin filtro».) */
export type MomentFilter = "some" | MomentReason;
export const MOMENT_FILTERS: readonly MomentFilter[] = ["some", ...MOMENT_REASONS];
const MOMENT_ANY_PARAM = "cualquiera";
const momentFrom = (value: string | null | undefined): MomentFilter | null => (value === MOMENT_ANY_PARAM || value === "some" ? "some" : (MOMENT_REASONS.find((id) => id === value) ?? null));

export interface BookFilters {
  stage: BookStage | null;
  condition: BookConditionKind | null;
  relationship: "shop" | "barber" | null;
  barber: string | null;
  reason: TodayReason | null;
  /** Una etiqueta propia («cera mate»). */
  tag: string | null;
  /** Cómo llegó; `unknown` para quien no lo dijo. */
  source: string | null;
  /** Solo quienes volvieron después de estar perdidos (la marca «Recuperado»). */
  wonBack: "yes" | null;
  restriction: BookRestriction | null;
  /** La sede del cliente. */
  branch: string | null;
  /** Cómo responde a las promociones: alguna lo trajo, o le llegaron varias y ninguna. */
  promo: PromoAnswer | null;
  /** Cómo vive sus visitas (Satisfacción). */
  experience: Experience | null;
  /** Tiene un momento abierto en Fidelización (cualquiera o uno). */
  moment: MomentFilter | null;
  /** Las condiciones armadas a mano («visitas al menos 5 y sin cita»). Se suman a los demás filtros. */
  conditions: ConditionGroup | null;
}

export const NO_FILTERS: BookFilters = { stage: null, condition: null, relationship: null, barber: null, reason: null, tag: null, source: null, wonBack: null, restriction: null, branch: null, promo: null, experience: null, moment: null, conditions: null };

/** Los nombres de los filtros en la URL, en español como el resto de la app. */
export const PARAM: Readonly<Record<keyof BookFilters, string>> = { stage: "etapa", condition: "condicion", relationship: "relacion", barber: "barbero", reason: "motivo", tag: "etiqueta", source: "origen", wonBack: "recuperado", restriction: "restriccion", branch: "sede", promo: "promos", experience: "experiencia", moment: "momento", conditions: "condiciones" };
export { UNKNOWN_SOURCE, barberOf };
const RELATIONSHIP_PARAM = { shop: "tienda", barber: "barbero" } as const;
const WON_BACK_PARAM = "si";
const PROMO_PARAM: Readonly<Record<PromoAnswer, string>> = { responds: "responde", ignores: "ignora" };
const promoFrom = (value: string | null | undefined): PromoAnswer | null => (value === PROMO_PARAM.responds || value === "responds" ? "responds" : value === PROMO_PARAM.ignores || value === "ignores" ? "ignores" : null);

const oneOf = <T extends string>(options: readonly T[], value: string | null): T | null => (value !== null && (options as readonly string[]).includes(value) ? (value as T) : null);

export function parseFilters(params: URLSearchParams): BookFilters {
  const relationship = params.get(PARAM.relationship);
  return {
    stage: oneOf(STAGES, params.get(PARAM.stage)),
    condition: oneOf(CONDITIONS, params.get(PARAM.condition)),
    relationship: relationship === RELATIONSHIP_PARAM.shop ? "shop" : relationship === RELATIONSHIP_PARAM.barber ? "barber" : null,
    barber: params.get(PARAM.barber),
    reason: oneOf(QUEUE_REASONS, params.get(PARAM.reason)),
    tag: params.get(PARAM.tag),
    source: params.get(PARAM.source),
    wonBack: params.get(PARAM.wonBack) === WON_BACK_PARAM ? "yes" : null,
    restriction: oneOf(RESTRICTIONS, params.get(PARAM.restriction)),
    branch: params.get(PARAM.branch),
    promo: promoFrom(params.get(PARAM.promo)),
    experience: experienceFrom(params.get(PARAM.experience)),
    moment: momentFrom(params.get(PARAM.moment)),
    conditions: parseConditions(params.get(PARAM.conditions), BOOK_CONDITION_TYPES),
  };
}

/** Lo que va en la URL para un filtro (o `null` para quitarlo). */
export function paramValue<K extends keyof BookFilters>(key: K, value: BookFilters[K]): string | null {
  if (value === null) return null;
  if (key === "relationship") return RELATIONSHIP_PARAM[value as "shop" | "barber"];
  if (key === "wonBack") return WON_BACK_PARAM;
  if (key === "promo") return PROMO_PARAM[value as PromoAnswer];
  if (key === "experience") return EXPERIENCE_PARAM[value as Experience];
  if (key === "moment") return value === "some" ? MOMENT_ANY_PARAM : (value as string);
  if (key === "conditions") return JSON.stringify(value);
  return value as string;
}

export function matches(row: BookRow, filters: BookFilters, now?: Date): boolean {
  if (filters.stage !== null && row.state.stage !== filters.stage) return false;
  if (filters.condition !== null && row.state.condition?.kind !== filters.condition) return false;
  if (filters.relationship !== null && row.state.relationship.kind !== filters.relationship) return false;
  if (filters.barber !== null && barberOf(row) !== filters.barber) return false;
  if (filters.reason !== null && reasonOf(row) !== filters.reason) return false;
  if (filters.tag !== null && !row.tags.includes(filters.tag)) return false;
  if (filters.source !== null && (row.source ?? UNKNOWN_SOURCE) !== filters.source) return false;
  if (filters.wonBack !== null && row.state.wonBackAt === null) return false;
  if (filters.restriction !== null && !row.restrictions.includes(filters.restriction)) return false;
  if (filters.branch !== null && row.branchId !== filters.branch) return false;
  if (filters.promo !== null && promoAnswerOf(row.promo) !== filters.promo) return false;
  if (filters.experience !== null && experienceOf(row.experience) !== filters.experience) return false;
  if (filters.moment !== null && (row.moment === null || (filters.moment !== "some" && row.moment !== filters.moment))) return false;
  if (filters.conditions !== null && !matchesBookConditions(row, filters.conditions, now)) return false;
  return true;
}

/** Cuántos hay de cada experiencia (Satisfacción). */
export function countByExperience(rows: readonly BookRow[]): Record<Experience, number> {
  const counts = Object.fromEntries(EXPERIENCES.map((id) => [id, 0])) as Record<Experience, number>;
  for (const row of rows) counts[experienceOf(row.experience)] += 1;
  return counts;
}

/** Cuántos tienen un momento abierto, en total (`some`) y por momento. */
export function countByMoment(rows: readonly BookRow[]): Record<MomentFilter, number> {
  const counts = Object.fromEntries(MOMENT_FILTERS.map((id) => [id, 0])) as Record<MomentFilter, number>;
  for (const row of rows) {
    if (row.moment === null) continue;
    counts.some += 1;
    counts[row.moment] += 1;
  }
  return counts;
}

/** Los filtros de la lista como un grupo guardado (los de Clientes —segmento, aviso— quedan vacíos). */
export const toGroupFilters = (filters: BookFilters): GroupFilters => ({ segment: null, alert: null, ...filters });

/**
 * Un grupo guardado como filtros de la lista. Lo que no se reconoce (un grupo viejo, un valor que ya no existe)
 * queda vacío; el segmento y el aviso de Clientes no tienen equivalente aquí.
 */
export function fromGroupFilters(group: GroupFilters): BookFilters {
  const relationship = group.relationship ?? null;
  return {
    stage: oneOf(STAGES, group.stage ?? null),
    condition: oneOf(CONDITIONS, group.condition ?? null),
    relationship: relationship === "shop" || relationship === "barber" ? relationship : null,
    barber: group.barber ?? null,
    reason: oneOf(QUEUE_REASONS, group.reason ?? null),
    tag: group.tag,
    source: group.source,
    wonBack: group.wonBack === "yes" ? "yes" : null,
    restriction: oneOf(RESTRICTIONS, group.restriction ?? null),
    branch: group.branch ?? null,
    promo: promoFrom(group.promo),
    experience: experienceFrom(group.experience),
    moment: momentFrom(group.moment),
    conditions: readConditions(group.conditions, BOOK_CONDITION_TYPES),
  };
}

/** Las columnas que ordenan. Las cifras y fechas pasadas empiezan de mayor a menor; los textos y la próxima cita, de menor a mayor. */
export const SORT_KEYS = ["customer", "stage", "relationship", "condition", "next", "visits", "lastVisit", "rhythm", "branch", "ltv"] as const;
export type BookSortKey = (typeof SORT_KEYS)[number];
export interface BookSort {
  key: BookSortKey;
  dir: "asc" | "desc";
}
const ASC_FIRST_KEYS: ReadonlySet<BookSortKey> = new Set(["customer", "relationship", "branch", "next"]);
export const SORT_PARAM = "orden";
export const DIR_PARAM = "dir";

export function parseSort(params: URLSearchParams): BookSort | null {
  const key = oneOf(SORT_KEYS, params.get(SORT_PARAM));
  if (key === null) return null;
  return { key, dir: params.get(DIR_PARAM) === "asc" ? "asc" : params.get(DIR_PARAM) === "desc" ? "desc" : ASC_FIRST_KEYS.has(key) ? "asc" : "desc" };
}

/** El clic en una columna: la primera vez, su dirección natural; en la misma, la invierte. */
export function nextSort(current: BookSort | null, key: BookSortKey): BookSort {
  if (current?.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: ASC_FIRST_KEYS.has(key) ? "asc" : "desc" };
}

/** El valor por el que ordena cada columna; `null` (nunca vino, sin ritmo) queda siempre al final. */
function sortValue(row: BookRow, key: BookSortKey, nameOf: (id: string | null) => string | null, branchOf: (id: string) => string): string | number | null {
  switch (key) {
    case "customer":
      return row.name;
    case "stage":
      return STAGES.indexOf(row.state.stage);
    case "relationship":
      return row.state.relationship.kind === "barber" ? (nameOf(row.state.relationship.barberId) ?? "") : "";
    case "condition":
      return row.state.condition ? CONDITIONS.indexOf(row.state.condition.kind) : null;
    case "next":
      return row.state.nextAppointment?.start ?? null;
    case "visits":
      return row.state.completedVisits;
    case "lastVisit":
      return row.state.lastVisitAt;
    case "rhythm":
      return row.state.rhythmDays;
    case "branch":
      return branchOf(row.branchId);
    case "ltv":
      return row.ltv;
  }
}

/** Una copia ordenada (la lista que llega no se toca); sin orden, la misma lista. */
export function sortRows(rows: readonly BookRow[], sort: BookSort | null, nameOf: (id: string | null) => string | null = () => null, branchOf: (id: string) => string = (id) => id): readonly BookRow[] {
  if (sort === null) return rows;
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortValue(a, sort.key, nameOf, branchOf);
    const right = sortValue(b, sort.key, nameOf, branchOf);
    if (left === null || right === null) return left === right ? 0 : left === null ? 1 : -1;
    const order = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "es");
    return order * sign || a.name.localeCompare(b.name, "es");
  });
}

/**
 * Lo que filtra el panel: lo que no tiene columna a la vista. Etapa, condición, relación y barbero se filtran en el
 * encabezado de su columna y no se repiten aquí. El botón cuenta y «Quitar filtros» quita solo estos.
 */
export const PANEL_KEYS = ["branch", "source", "restriction", "promo", "experience", "moment", "wonBack", "reason", "tag", "conditions"] as const satisfies readonly (keyof BookFilters)[];

export const hasFilters = (filters: BookFilters): boolean => Object.values(filters).some((value) => value !== null);

export function countByStage(rows: readonly BookRow[]): Readonly<Record<BookStage, number>> {
  const counts: Record<BookStage, number> = { none: 0, new: 0, retained: 0, repeat: 0, vip: 0 };
  for (const row of rows) counts[row.state.stage] += 1;
  return counts;
}

/** Cuántos hay en cada condición; quien no tiene condición (sin visitas) no cuenta en ninguna. */
export function countByCondition(rows: readonly BookRow[]): Readonly<Record<BookConditionKind, number>> {
  const counts: Record<BookConditionKind, number> = { learning: 0, onRhythm: 0, due: 0, late: 0, slipping: 0, lost: 0 };
  for (const row of rows) if (row.state.condition) counts[row.state.condition.kind] += 1;
  return counts;
}

export function countByReason(rows: readonly BookRow[]): Readonly<Record<TodayReason, number>> {
  const counts: Record<TodayReason, number> = { slipping: 0, late: 0, noSecond: 0, lost: 0, unreliable: 0, birthday: 0, anniversary: 0, visitMilestone: 0, firstThanks: 0, expiring: 0 };
  for (const row of rows) {
    const reason = reasonOf(row);
    if (reason) counts[reason] += 1;
  }
  return counts;
}

/** Si ya se le esperaba (la fecha quedó atrás) o todavía no: sale de la condición, sin mirar el reloj al pintar. */
export const expectedIsPast = (kind: BookConditionKind): boolean => kind === "due" || kind === "late" || kind === "slipping" || kind === "lost";

/** «Cada 3 semanas» desde dos semanas; por debajo, en días. */
export function rhythmLabel(days: number): { key: AppMessageKey; count: number } {
  return days >= 14 ? { key: "book.rhythm.weeks", count: Math.round(days / 7) } : { key: "book.rhythm.days", count: days };
}

export const shareOf = (part: number, total: number): number => (total === 0 ? 0 : Math.round((part / total) * 1000) / 10);

/** Las etiquetas en uso en estas filas, con cuántos las tienen: de la más usada a la menos. */
export function tagCountsOf(rows: readonly BookRow[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const row of rows) for (const tag of row.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"));
}

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

/**
 * La lista tal como la ve quien descarga, en CSV: con etapa, relación y condición, el mismo recorte por rol que la
 * pantalla, y nunca notas médicas.
 */
export function bookCsvRows(t: Translate, rows: readonly BookRow[], nameOf: (id: string | null) => string | null, { showContact, showMoney }: { showContact: boolean; showMoney: boolean }): { header: string[]; rows: (string | number)[][] } {
  const header = [
    t("book.column.customer"),
    ...(showContact ? [t("customers.form.phone"), t("customers.column.email")] : []),
    t("book.column.stage"),
    t("book.column.relationship"),
    t("book.column.condition"),
    t("book.column.visits"),
    t("book.column.lastVisit"),
    ...(showMoney ? [t("book.column.ltv")] : []),
    t("book.column.tags"),
  ];
  return {
    header,
    rows: rows.map((row) => {
      const barber = nameOf(row.state.relationship.barberId);
      return [
        row.name,
        ...(showContact ? [row.phone, row.email] : []),
        t(STAGE_KEYS[row.state.stage]),
        row.state.relationship.kind === "barber" && barber ? t("book.relationship.barber", { name: barber }) : t("book.relationship.shop"),
        row.state.condition ? t(CONDITION_KEYS[row.state.condition.kind]) : "",
        row.state.completedVisits,
        row.state.lastVisitAt ? row.state.lastVisitAt.slice(0, 10) : "",
        ...(showMoney ? [row.ltv] : []),
        row.tags.join(", "),
      ];
    }),
  };
}
