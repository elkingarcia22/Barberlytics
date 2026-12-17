import { z } from "zod";
import { bookBarberSchema, stageSchema } from "./types";
import { SATISFACTION_THEMES } from "./satisfaction/satisfactionTypes";
import { DEFAULT_FOLLOW_UP_ESCALATION } from "@/features/customers/engine/rules";
import { MAX_MESSAGE_LENGTH, DEFAULT_PLAY_DEFAULTS, DEFAULT_QUIET, QUIET_HOURS, MAX_NEXT_OFFERS, DEFAULT_ANNIVERSARY, DEFAULT_BIRTHDAY, DEFAULT_EXPIRING, MAX_EXPIRING_DAYS, DEFAULT_FIRST_THANKS, MAX_FIRST_THANKS_DAYS, DEFAULT_UNRELIABLE, DEFAULT_VISIT_MILESTONE, MAX_AFTER_DAYS, MAX_BIRTHDAY_DAYS, MAX_CREDIT_AMOUNT, MAX_DISCOUNT_PCT } from "@/features/customers/engine/followUp";

/** Lo que devuelve `/customers-v2/follow-ups` (docs/API_CONTRACT.md, «Clientes 2 › Seguimiento»). */

export const followUpReasonSchema = z.enum(["slipping", "late", "noSecond", "lost", "unreliable", "birthday", "anniversary", "visitMilestone", "firstThanks", "expiring"]);
export type FollowUpReasonId = z.infer<typeof followUpReasonSchema>;

export const leftOutReasonSchema = z.enum(["blocked", "discarded", "booked", "paused", "recent", "heldOut", "automatic", "noConsent"]);
export type LeftOutReasonId = z.infer<typeof leftOutReasonSchema>;

/** `notYet`: respondió que aún no (se está dejando crecer el pelo, anda de viaje): su caso se pausa un mes. */
export const callOutcomeSchema = z.enum(["booked", "noAnswer", "declined", "later", "notYet"]);
export type CallOutcome = z.infer<typeof callOutcomeSchema>;

/** `gift`, un servicio de regalo; `product`, un producto de regalo; `credit`, saldo a favor; `askWhy`, preguntarle qué pasó. */
export const followUpActionSchema = z.enum(["reminder", "discount", "gift", "product", "credit", "askWhy"]);

/** Lo que lleva un mensaje de la escalera (ver `OfferStep` en el motor). */
const offerStepSchema = z.object({
  action: followUpActionSchema,
  discountPct: z.number().int().min(1).max(MAX_DISCOUNT_PCT),
  giftServiceId: z.string().nullable().default(null),
  giftProductId: z.string().nullable().default(null),
  creditAmount: z.number().positive().max(MAX_CREDIT_AMOUNT).default(10),
});
export type OfferStepInput = z.infer<typeof offerStepSchema>;

/** Qué se hace con un motivo de ritmo (ver `FollowUpPlay` en el motor). */
function followUpPlaySchema() {
  return z.object({
    action: followUpActionSchema,
    discountPct: z.number().int().min(1).max(MAX_DISCOUNT_PCT),
    /** El servicio y el producto de regalo; las reglas guardadas antes no los traen. */
    giftServiceId: z.string().nullable().default(null),
    giftProductId: z.string().nullable().default(null),
    creditAmount: z.number().positive().max(MAX_CREDIT_AMOUNT).default(10),
    afterDays: z.number().int().min(0).max(MAX_AFTER_DAYS),
    auto: z.boolean(),
    askContext: z.boolean(),
    /** Quién firma este motivo; `inherit`, el de la regla general. */
    sender: z.enum(["inherit", "barber", "shop"]).default("inherit"),
    /** Si no responde, lo que lleva el 2.º y el 3.º mensaje; las reglas guardadas antes no lo traen. */
    nextOffers: z.array(offerStepSchema).max(MAX_NEXT_OFFERS).default([]),
    /** El texto propio del mensaje, con sus campos; `null`, el de siempre. */
    message: z.string().max(MAX_MESSAGE_LENGTH).nullable().default(null),
  });
}
export type FollowUpPlayInput = z.infer<ReturnType<typeof followUpPlaySchema>>;
export type PlayReasonId = keyof FollowUpRulesInput["plays"];

const quietSchema = z.object({ offDays: z.array(z.number().int().min(0).max(6)), fromHour: z.number().int().min(QUIET_HOURS.min).max(QUIET_HOURS.max), toHour: z.number().int().min(QUIET_HOURS.min).max(QUIET_HOURS.max) });

export const followUpRulesSchema = z.object({
  sender: z.enum(["barber", "shop"]),
  includeSlipping: z.boolean(),
  includeLost: z.boolean(),
  waitDays: z.union([z.literal(14), z.literal(30), z.literal(45)]),
  attemptsBeforeCall: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  holdout: z.boolean(),
  includeUnreliable: z.boolean(),
  includeBirthday: z.boolean(),
  includeAnniversary: z.boolean().default(true),
  /** Cumpleaños, aniversario y falla seguido; las reglas guardadas antes no los traen. */
  birthday: z.object({ daysBefore: z.number().int().min(0).max(MAX_BIRTHDAY_DAYS), play: followUpPlaySchema() }).default(DEFAULT_BIRTHDAY),
  anniversary: z.object({ milestones: z.array(z.number().int().positive()), everyYear: z.boolean(), play: followUpPlaySchema() }).default(DEFAULT_ANNIVERSARY),
  includeVisitMilestone: z.boolean().default(true),
  includeFirstThanks: z.boolean().default(true),
  includeExpiring: z.boolean().default(true),
  expiring: z.object({ daysBefore: z.number().int().min(1).max(MAX_EXPIRING_DAYS), kinds: z.array(z.enum(["package", "coupon"])), play: followUpPlaySchema() }).default(DEFAULT_EXPIRING),
  firstThanks: z.object({ daysAfter: z.number().int().min(1).max(MAX_FIRST_THANKS_DAYS), play: followUpPlaySchema() }).default(DEFAULT_FIRST_THANKS),
  visitMilestone: z.object({ milestones: z.array(z.number().int().positive()), everyTen: z.boolean(), play: followUpPlaySchema() }).default(DEFAULT_VISIT_MILESTONE),
  /** Días y horas en que la barbería escribe; las reglas guardadas antes no lo traen. */
  quiet: quietSchema.default(DEFAULT_QUIET),
  /** El horario y la firma de los momentos (Fidelización); las reglas guardadas antes no los traen. */
  moments: z.object({ sender: z.enum(["barber", "shop"]), quiet: quietSchema }).default({ sender: "barber", quiet: DEFAULT_QUIET }),
  /** Los valores por defecto de los motivos (General); las reglas guardadas antes no los traen. */
  defaults: z.object({ auto: z.boolean(), askContext: z.boolean(), afterDays: z.number().int().min(0).max(MAX_AFTER_DAYS) }).default(DEFAULT_PLAY_DEFAULTS),
  unreliable: z.object({ misses: z.number().int().min(1), days: z.number().int().positive() }).default(DEFAULT_UNRELIABLE),
  plays: z.object({ late: followUpPlaySchema(), noSecond: followUpPlaySchema(), slipping: followUpPlaySchema(), lost: followUpPlaySchema() }),
  /** Cuándo pasa de un motivo al siguiente; las reglas guardadas antes no la traen. */
  escalation: z.object({ slippingAfterLateDays: z.number().int().positive(), lostAfterLateDays: z.number().int().positive(), lostCapDays: z.number().int().positive() }).default(DEFAULT_FOLLOW_UP_ESCALATION),
});
export type FollowUpRulesInput = z.infer<typeof followUpRulesSchema>;

/**
 * Lo que la fila de «Por hacer» le pide a una persona: escribirle (el dueño aprueba el mensaje), llamarlo, volver a
 * llamarlo porque no contestó el mensaje o agendarlo porque contestó que sí o quiere otra hora.
 */
export const queueTaskSchema = z.enum(["write", "call", "callBack", "reschedule"]);
export type QueueTask = z.infer<typeof queueTaskSchema>;

/**
 * Una queja sin resolver (Fidelización › Satisfacción): la mala más reciente que nadie ha cerrado. Con ella el caso
 * se llama en vez de escribirse, y lo primero es su queja, no la promoción.
 */
export const queueComplaintSchema = z.object({
  responseId: z.string(),
  rating: z.number().int().min(1).max(5),
  answeredAt: z.string(),
  barberName: z.string(),
  comment: z.string(),
  /** Lo que más le molestó, si el comentario lo dice. */
  theme: z.enum(SATISFACTION_THEMES).nullable(),
  /** Sin contactar o ya contactado (aún sin resolver). */
  status: z.enum(["open", "contacted"]),
});
export type QueueComplaint = z.infer<typeof queueComplaintSchema>;

export const queueItemSchema = z.object({
  clientId: z.string(),
  name: z.string(),
  phone: z.string(),
  avatarUrl: z.string().nullable(),
  branchId: z.string(),
  stage: stageSchema,
  reason: followUpReasonSchema,
  channel: z.enum(["message", "call"]),
  assignee: z.object({ kind: z.enum(["barber", "desk"]), barberId: z.string().nullable() }),
  lastVisitAt: z.string().nullable(),
  expectedAt: z.string().nullable(),
  rhythmDays: z.number().nullable(),
  completedVisits: z.number(),
  attempts: z.number(),
  misses: z.number(),
  ticket: z.number().nullable(),
  offer: z.object({ start: z.string(), barberId: z.string(), branchId: z.string() }).nullable(),
  consent: z.boolean(),
  /** El hito que cumple con la barbería, en meses, si el motivo es el aniversario. */
  milestoneMonths: z.number().nullable().default(null),
  /** Lo suyo que vence, cuando el motivo es «Algo suyo por vencer». */
  expiring: z.object({ kind: z.enum(["package", "coupon"]), name: z.string(), expiresAt: z.string() }).nullable().default(null),
  /** Pausado hasta esa fecha: sigue en «Por hacer», en el filtro «Pausados». */
  pausedUntil: z.string().nullable(),
  task: queueTaskSchema,
  /** Para volver a llamar o agendar: cuándo fue el último contacto del seguimiento en curso. */
  contactedAt: z.string().nullable().default(null),
  /** Lo que contestó, si es lo que pide agendarlo («quiere otra hora», «sí»). */
  response: callOutcomeSchema.nullable().default(null),
  /** Lo que dijo, en palabras de quien lo anotó. */
  note: z.string().nullable().default(null),
  complaint: queueComplaintSchema.nullable().default(null),
});
export type QueueItem = z.infer<typeof queueItemSchema>;

export const leftOutItemSchema = z.object({ clientId: z.string(), name: z.string(), reason: leftOutReasonSchema, followReason: followUpReasonSchema, until: z.string().nullable() });
export type LeftOutItem = z.infer<typeof leftOutItemSchema>;

export const followUpBatchSchema = z.object({ id: z.string(), at: z.string(), by: z.string(), sent: z.number(), calls: z.number(), heldOut: z.number() });
export type FollowUpBatch = z.infer<typeof followUpBatchSchema>;

export const followUpsResponseSchema = z.object({
  items: z.array(queueItemSchema),
  leftOut: z.array(leftOutItemSchema),
  rules: followUpRulesSchema,
  shopName: z.string(),
  barbers: z.array(bookBarberSchema),
  lastBatch: followUpBatchSchema.nullable(),
  window: z.object({ allowed: z.boolean(), nextAt: z.string(), timeZone: z.string() }),
  canApprove: z.boolean(),
  /** Cuántos mensajes salieron solos hoy por las reglas automáticas. */
  autoToday: z.number().default(0),
});
export type FollowUpsResponse = z.infer<typeof followUpsResponseSchema>;

/** Lo que salió al escribir: los que no estaban, estaban pausados o hay que llamarlos vuelven en `skipped`. */
export const batchResultSchema = followUpBatchSchema.extend({ skipped: z.array(z.object({ clientId: z.string(), reason: z.string() })) });
export type BatchResult = z.infer<typeof batchResultSchema>;

export const followUpContactSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  at: z.string(),
  channel: z.enum(["whatsapp", "call"]),
  outcome: z.enum(["sent", "heldOut", "booked", "noAnswer", "declined", "later", "notYet"]),
  /** Salió solo, por una regla automática. */
  auto: z.boolean().optional(),
  /** Lo que llevaba: recordatorio, descuento, regalo, saldo o la pregunta. */
  action: followUpActionSchema.optional(),
  /** Lo que se le dejó en su billetera al escribirle: el servicio de regalo, el producto o el saldo. */
  grant: z.object({ kind: z.enum(["service", "product", "credit", "coupon"]), name: z.string(), amount: z.number(), expiresAt: z.string().optional(), code: z.string().optional(), pct: z.number().optional() }).optional(),
  by: z.string(),
  reason: followUpReasonSchema.nullable(),
  batchId: z.string().nullable(),
  body: z.string().optional(),
  /** Lo que contestó, en palabras de quien lo anotó: «Está de viaje», «Prefiere la tarde». */
  note: z.string().optional(),
});
export type FollowUpContact = z.infer<typeof followUpContactSchema>;

/** Uno de sus seguimientos: lo mismo que un caso de «Resultados», sin los datos del cliente. */
export const followUpRoundSchema = z.lazy(() =>
  resultCaseSchema.pick({ id: true, startedAt: true, windowEndsAt: true, reason: true, heldOut: true, channel: true, response: true, attempts: true, status: true, returnedAt: true, revenue: true, action: true, auto: true }),
);
export type FollowUpRound = z.infer<typeof followUpRoundSchema>;

export const clientFollowUpSchema = z.object({
  case: z
    .object({ status: z.enum(["calling"]).nullable(), pausedUntil: z.string().nullable(), pausedBy: z.string().nullable(), reason: followUpReasonSchema.nullable(), discardedAt: z.string().nullable().optional(), discardedBy: z.string().nullable().optional() })
    .passthrough()
    .nullable(),
  contacts: z.array(followUpContactSchema),
  /** Sus seguimientos, del más nuevo al más viejo, con lo que pasó en cada uno. */
  rounds: z.array(followUpRoundSchema).default([]),
});
export type ClientFollowUp = z.infer<typeof clientFollowUpSchema>;

/** Un caso de «Resultados» (docs/SEGUIMIENTO_REDISENO.md): lo que pasó con un cliente desde el contacto. */
export const caseStatusSchema = z.enum(["waiting", "returned", "notReturned"]);
export type CaseStatus = z.infer<typeof caseStatusSchema>;

export const resultCaseSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  branchId: z.string(),
  stage: stageSchema,
  assignee: z.object({ kind: z.enum(["barber", "desk"]), barberId: z.string().nullable() }),
  reason: followUpReasonSchema.nullable(),
  startedAt: z.string(),
  windowEndsAt: z.string(),
  againAt: z.string(),
  heldOut: z.boolean(),
  channel: z.enum(["message", "call"]).nullable(),
  by: z.string(),
  response: callOutcomeSchema.nullable(),
  attempts: z.number(),
  status: caseStatusSchema,
  returnedAt: z.string().nullable(),
  /** `null` para quien no ve dinero. */
  revenue: z.number().nullable(),
  /** Lo que llevaba el mensaje; `null` si se apartó, se le llamó o es de antes de las reglas por motivo. */
  action: followUpActionSchema.nullable().default(null),
  auto: z.boolean().default(false),
});
export type ResultCase = z.infer<typeof resultCaseSchema>;

export const followUpResultsSchema = z.object({ windowDays: z.number(), cases: z.array(resultCaseSchema) });
export type FollowUpResults = z.infer<typeof followUpResultsSchema>;
