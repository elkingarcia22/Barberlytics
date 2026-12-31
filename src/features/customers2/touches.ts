import { z } from "zod";
import { followUpReasonSchema } from "./followUpTypes";

/**
 * Lo que le hicimos a un cliente y lo que pasó después (docs/FIDELIZACION.md). Un *toque* es cualquier mensaje o
 * llamada que salió hacia él: un seguimiento por su ritmo, un momento (cumpleaños, aniversario…) o una campaña.
 *
 * Dos preguntas, dos reglas:
 * - **¿Qué trajo esta visita?** La reservó dentro de los 14 días de un toque: la trajo el último toque antes de
 *   reservar. Cada toque trae a lo sumo una visita, la primera que reservó después.
 * - **¿Funcionó el momento?** Cada momento tiene su meta y su plazo: el cumpleaños, que venga en el mes; las
 *   gracias por la primera, que haga la segunda; el aniversario, que siga viniendo… Se compara con los apartados
 *   (a quienes no se les escribió) para ver si el momento cambia algo o vendrían igual.
 */

export const TOUCH_WINDOW_DAYS = 14;
const DAY_MS = 86_400_000;
const time = (iso: string) => Date.parse(iso);

export const touchKindSchema = z.enum(["followUp", "moment", "campaign"]);
export type TouchKind = z.infer<typeof touchKindSchema>;
/**
 * Lo que cuenta el Resumen de Fidelización: momentos y campañas. El seguimiento es de Clientes (recuperar) y no
 * entra en ese resumen.
 */
export const loyaltyTouchKindSchema = z.enum(["moment", "campaign"]);
export type LoyaltyTouchKind = z.infer<typeof loyaltyTouchKindSchema>;

const touchActionSchema = z.enum(["reminder", "discount", "gift", "product", "credit", "askWhy"]);

export const touchSchema = z.object({
  id: z.string(),
  kind: touchKindSchema,
  /** El motivo del seguimiento o el momento; `null` en una campaña. */
  reason: followUpReasonSchema.nullable(),
  at: z.string(),
  /** Lo que llevaba: recordatorio, descuento, regalo… */
  action: touchActionSchema.nullable(),
  campaignId: z.string().nullable(),
  campaignName: z.string().nullable(),
  /** El cupón de la campaña, si llevaba. */
  couponCode: z.string().nullable(),
  auto: z.boolean(),
  channel: z.enum(["message", "call"]),
});
export type Touch = z.infer<typeof touchSchema>;

export const clientTouchesSchema = z.object({ windowDays: z.number(), touches: z.array(touchSchema) });
export type ClientTouches = z.infer<typeof clientTouchesSchema>;

/** Promociones (campañas y momentos) que le llegaron en el último año y cuántas trajeron una visita. */
export const promoResponseSchema = z.object({ sent: z.number(), brought: z.number() });
export type PromoResponse = z.infer<typeof promoResponseSchema>;
/** Con cuántas promociones sin respuesta se dice que «no responde» (con una sola no se sabe). */
export const MIN_PROMOS_TO_IGNORE = 2;
export type PromoAnswer = "responds" | "ignores";
/** Responde si alguna lo trajo; no responde si recibió varias y ninguna lo trajo; si no, aún no se sabe. */
export function promoAnswerOf(promo: PromoResponse | null): PromoAnswer | null {
  if (!promo) return null;
  if (promo.brought > 0) return "responds";
  return promo.sent >= MIN_PROMOS_TO_IGNORE ? "ignores" : null;
}

const clientStageSchema = z.enum(["none", "new", "retained", "repeat", "vip"]);

/** Un cliente al que le llegó algo: en qué etapa va, las visitas que trajimos y cómo responde a las promociones. */
export const touchedClientSchema = z.object({
  clientId: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  stage: clientStageSchema,
  visits: z.array(z.object({ id: z.string(), kind: loyaltyTouchKindSchema, reason: followUpReasonSchema.nullable(), campaignName: z.string().nullable(), start: z.string(), total: z.number() })),
  promo: promoResponseSchema.nullable(),
});
export type TouchedClient = z.infer<typeof touchedClientSchema>;

export const touchSummarySchema = z.object({
  days: z.number(),
  kinds: z.array(z.object({ kind: loyaltyTouchKindSchema, touches: z.number(), clients: z.number(), brought: z.number(), revenue: z.number() })),
  stages: z.array(z.object({ stage: clientStageSchema, touched: z.number(), brought: z.number() })),
  /** Mes a mes (`AAAA-MM`, por el día de la visita): cuántas trajo cada cosa y lo que dejaron. Del más viejo al de ahora. */
  monthly: z.array(z.object({ month: z.string(), moment: z.number(), campaign: z.number(), revenue: z.number() })).default([]),
  responds: z.number(),
  ignores: z.number(),
  /** Quiénes están detrás de las cifras: cada cliente al que le llegó algo. */
  people: z.array(touchedClientSchema).default([]),
});
export type TouchSummary = z.infer<typeof touchSummarySchema>;

/**
 * Los filtros de lo que trajo cada cosa (los del Resumen de Fidelización). Sin periodo, el último año. El barbero y
 * los servicios acotan a su clientela: los clientes que han venido con ese barbero o por ese servicio, y de lo que
 * trajimos, solo las visitas con él o de esos servicios.
 */
export interface TouchSummaryFilters {
  /** `AAAA-MM-DD`, en la hora de la barbería. */
  from: string | null;
  to: string | null;
  barberId: string | null;
  services: readonly string[];
}

export const NO_TOUCH_FILTERS: TouchSummaryFilters = { from: null, to: null, barberId: null, services: [] };

/** Los filtros como parámetros de `GET /customers-v2/touches/summary` (`from`, `to`, `barber`, `service` repetido). */
export function touchSummaryParams(filters: TouchSummaryFilters): string {
  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.barberId) params.set("barber", filters.barberId);
  for (const service of filters.services) params.append("service", service);
  return params.toString();
}

/** Lo mínimo de una visita para decir qué la trajo. */
export interface AttributableVisit {
  id: string;
  start: string;
  status: "completed" | "cancelled" | "noShow" | "booked";
  walkIn: boolean;
  bookedAt: string;
  /** Vino en una importación: no la trajo ningún mensaje de aquí. */
  imported?: boolean;
}

/** Cuándo se decidió la visita: al reservar (sin cita, al llegar). */
const decidedAt = (visit: AttributableVisit) => time(visit.walkIn ? visit.start : visit.bookedAt);

/**
 * Qué trajo cada visita: visita → el toque. La que se reservó en los 14 días de un toque es de ese toque (del último,
 * si hubo varios); un toque trae solo la primera que se reservó después. Las canceladas no cuentan.
 */
export function broughtByOf(visits: readonly AttributableVisit[], touches: readonly Touch[], windowDays = TOUCH_WINDOW_DAYS): Map<string, Touch> {
  const result = new Map<string, Touch>();
  const used = new Set<string>();
  const ordered = [...visits].filter((visit) => visit.status !== "cancelled" && !visit.imported).sort((a, b) => decidedAt(a) - decidedAt(b));
  for (const visit of ordered) {
    const at = decidedAt(visit);
    const touch = touches
      .filter((item) => !used.has(item.id) && time(item.at) <= at && at <= time(item.at) + windowDays * DAY_MS)
      .sort((a, b) => time(b.at) - time(a.at))[0];
    if (!touch) continue;
    used.add(touch.id);
    result.set(visit.id, touch);
  }
  return result;
}

/* --- Los momentos y su meta --- */

export const MOMENT_GOAL_IDS = ["birthday", "firstThanks", "anniversary", "visitMilestone", "expiring", "unreliable"] as const;
export type MomentGoalId = (typeof MOMENT_GOAL_IDS)[number];

/**
 * La meta de cada momento y en cuántos días se mide:
 * - `came`: que venga (y cobre) dentro del plazo —cumpleaños, se le vence, gracias por la primera, aniversario e
 *   hito de visitas—; lo que cambia es el plazo y lo que eso significa: usar el regalo, hacer la segunda visita,
 *   seguir viniendo;
 * - `noMisses`: que en sus citas siguientes no vuelva a faltar (incumplido).
 */
export const MOMENT_GOALS: Readonly<Record<MomentGoalId, { goal: "came" | "noMisses"; days: number }>> = {
  birthday: { goal: "came", days: 30 },
  expiring: { goal: "came", days: 30 },
  firstThanks: { goal: "came", days: 60 },
  anniversary: { goal: "came", days: 90 },
  visitMilestone: { goal: "came", days: 90 },
  unreliable: { goal: "noMisses", days: 90 },
};

export const isMomentGoal = (reason: string | null): reason is MomentGoalId => reason !== null && (MOMENT_GOAL_IDS as readonly string[]).includes(reason);

export interface GoalVisit {
  start: string;
  status: AttributableVisit["status"];
  total: number;
}

export type MomentOutcome = "measuring" | "met" | "missed";

/** Si un momento cumplió su meta con las visitas que siguieron, y lo que dejaron en el plazo. */
export function momentOutcomeOf(reason: MomentGoalId, at: string, visits: readonly GoalVisit[], now: Date): { outcome: MomentOutcome; revenue: number } {
  const { goal, days } = MOMENT_GOALS[reason];
  const from = time(at);
  const until = from + days * DAY_MS;
  const after = visits.filter((visit) => time(visit.start) > from && time(visit.start) <= Math.min(until, now.getTime()));
  const done = after.filter((visit) => visit.status === "completed");
  const revenue = done.reduce((sum, visit) => sum + visit.total, 0);
  const closed = now.getTime() >= until;
  if (goal === "came") return { outcome: done.length > 0 ? "met" : closed ? "missed" : "measuring", revenue };
  if (after.some((visit) => visit.status === "noShow")) return { outcome: "missed", revenue };
  if (!closed) return { outcome: "measuring", revenue };
  return { outcome: done.length > 0 ? "met" : "missed", revenue };
}

export interface MomentTouch {
  clientId: string;
  reason: MomentGoalId;
  at: string;
  /** Apartado para medir: no se le escribió. */
  heldOut: boolean;
  action: Touch["action"];
}

export const momentImpactSchema = z.object({
  reason: z.enum(MOMENT_GOAL_IDS),
  days: z.number(),
  /** Los que se les escribió. */
  sent: z.number(),
  measuring: z.number(),
  met: z.number(),
  /** Ya cerrados: los que cumplieron más los que no. */
  measured: z.number(),
  heldOut: z.number(),
  heldOutMeasured: z.number(),
  heldOutMet: z.number(),
  /** Lo que dejaron en el plazo los que cumplieron (sin los apartados); `null` para quien no ve dinero. */
  revenue: z.number().nullable(),
  /** Cada acción que se probó: cuántos se cerraron y cuántos cumplieron. */
  actions: z.array(z.object({ action: touchActionSchema, measured: z.number(), met: z.number() })),
});
export type MomentImpact = z.infer<typeof momentImpactSchema>;

export const momentsImpactSchema = z.object({ items: z.array(momentImpactSchema) });

/** Lo que dejó cada momento: un renglón por momento, aunque no se haya escrito ninguno. */
export function momentImpactOf(touches: readonly MomentTouch[], visitsOf: (clientId: string) => readonly GoalVisit[], now: Date): MomentImpact[] {
  return MOMENT_GOAL_IDS.map((reason) => {
    const mine = touches.filter((touch) => touch.reason === reason).map((touch) => ({ touch, ...momentOutcomeOf(reason, touch.at, visitsOf(touch.clientId), now) }));
    const sent = mine.filter((item) => !item.touch.heldOut);
    const held = mine.filter((item) => item.touch.heldOut);
    const actions = new Map<NonNullable<Touch["action"]>, { measured: number; met: number }>();
    for (const item of sent) {
      if (!item.touch.action || item.outcome === "measuring") continue;
      const row = actions.get(item.touch.action) ?? { measured: 0, met: 0 };
      actions.set(item.touch.action, { measured: row.measured + 1, met: row.met + (item.outcome === "met" ? 1 : 0) });
    }
    return {
      reason,
      days: MOMENT_GOALS[reason].days,
      sent: sent.length,
      measuring: sent.filter((item) => item.outcome === "measuring").length,
      met: sent.filter((item) => item.outcome === "met").length,
      measured: sent.filter((item) => item.outcome !== "measuring").length,
      heldOut: held.length,
      heldOutMeasured: held.filter((item) => item.outcome !== "measuring").length,
      heldOutMet: held.filter((item) => item.outcome === "met").length,
      revenue: sent.filter((item) => item.outcome === "met").reduce((sum, item) => sum + item.revenue, 0),
      actions: [...actions.entries()].map(([action, row]) => ({ action, ...row })).sort((a, b) => b.measured - a.measured),
    };
  });
}

/** Cómo terminó un toque para el cliente: lo trajo, aún puede traerlo (en sus 14 días) o no trajo nada. */
export type TouchOutcome = "brought" | "pending" | "none";
export interface TouchLogRow {
  touch: Touch;
  outcome: TouchOutcome;
  /** La visita que trajo, si la trajo. */
  visitId: string | null;
}
export interface TouchLog {
  rows: TouchLogRow[];
  /** Toques del último año, sin contar los que aún están en plazo. */
  decided: number;
  brought: number;
  /** De cada clase (seguimiento, momento, campaña): cuántos y cuántos trajeron una visita. */
  byKind: Readonly<Record<TouchKind, { sent: number; brought: number }>>;
}
const LOG_DAYS = 365;

/**
 * «Lo que le mandamos y lo que hizo» de la ficha: cada toque del último año, del más nuevo al más viejo, con lo que
 * hizo el cliente, y las cuentas por clase. Usa la misma regla que la marca de Visitas (`broughtByOf`).
 */
export function touchLogOf(visits: readonly AttributableVisit[], touches: readonly Touch[], now: Date): TouchLog {
  const since = now.getTime() - LOG_DAYS * DAY_MS;
  const recent = touches.filter((touch) => time(touch.at) >= since && time(touch.at) <= now.getTime());
  const visitOf = new Map([...broughtByOf(visits, touches).entries()].map(([visitId, touch]) => [touch.id, visitId]));
  const rows = [...recent]
    .sort((a, b) => time(b.at) - time(a.at))
    .map((touch): TouchLogRow => {
      const visitId = visitOf.get(touch.id) ?? null;
      const outcome: TouchOutcome = visitId ? "brought" : now.getTime() - time(touch.at) < TOUCH_WINDOW_DAYS * DAY_MS ? "pending" : "none";
      return { touch, outcome, visitId };
    });
  const empty = () => ({ sent: 0, brought: 0 });
  const byKind: Record<TouchKind, { sent: number; brought: number }> = { followUp: empty(), moment: empty(), campaign: empty() };
  for (const row of rows) {
    const current = byKind[row.touch.kind];
    byKind[row.touch.kind] = { sent: current.sent + 1, brought: current.brought + (row.outcome === "brought" ? 1 : 0) };
  }
  const decided = rows.filter((row) => row.outcome !== "pending").length;
  return { rows, decided, brought: rows.filter((row) => row.outcome === "brought").length, byKind };
}
