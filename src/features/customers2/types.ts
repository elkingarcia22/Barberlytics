import { z } from "zod";

/**
 * Lo que devuelve `/customers-v2` (docs/API_CONTRACT.md, «Clientes 2»): cada cliente con el estado que
 * calcula el motor de `features/customers/engine` y las cifras de toda la barbería.
 */

export const stageSchema = z.enum(["none", "new", "retained", "repeat", "vip"]);
export type BookStage = z.infer<typeof stageSchema>;

export const conditionKindSchema = z.enum(["learning", "onRhythm", "due", "late", "slipping", "lost"]);
export type BookConditionKind = z.infer<typeof conditionKindSchema>;

export const restrictionSchema = z.enum(["blocked", "onlineOnly", "smsStop", "noPromotions"]);
export type BookRestriction = z.infer<typeof restrictionSchema>;

export const clientStateSchema = z.object({
  stage: stageSchema,
  completedVisits: z.number(),
  cancellations: z.number(),
  noShows: z.number(),
  firstVisitAt: z.string().nullable(),
  lastVisitAt: z.string().nullable(),
  rhythmDays: z.number().nullable(),
  condition: z.object({ kind: conditionKindSchema, expectedAt: z.string() }).nullable(),
  relationship: z.object({ kind: z.enum(["shop", "barber"]), barberId: z.string().nullable(), since: z.string().nullable() }),
  wonBackAt: z.string().nullable(),
  nextAppointment: z.object({ start: z.string(), barberId: z.string().nullable(), newToBarber: z.boolean() }).nullable(),
});
export type BookClientState = z.infer<typeof clientStateSchema>;

/**
 * Cómo vive sus visitas (Fidelización › Satisfacción): su promedio con lo reciente pesando más, hacia dónde va y
 * cuántas malas siguen sin resolver. `null` si nunca calificó. El barbero lo recibe solo con lo que dijeron de él.
 */
export const bookExperienceSchema = z.object({
  weighted: z.number(),
  trend: z.enum(["up", "down", "steady", "single"]),
  count: z.number(),
  unresolved: z.number(),
});
export type BookExperience = z.infer<typeof bookExperienceSchema>;

/** Los momentos de Fidelización que pueden tener un caso abierto. */
export const momentReasonSchema = z.enum(["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"]);

export const bookRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  avatarUrl: z.string().nullable(),
  email: z.string(),
  branchId: z.string(),
  preferredBarberId: z.string().nullable(),
  medicalNotes: z.number(),
  tags: z.array(z.string()),
  source: z.string().nullable().default(null),
  ltv: z.number(),
  restrictions: z.array(restrictionSchema),
  state: clientStateSchema,
  /** Promociones (campañas y momentos) que le llegaron en el último año y cuántas trajeron una visita; `null` sin ninguna. */
  promo: z.object({ sent: z.number(), brought: z.number() }).nullable().default(null),
  experience: bookExperienceSchema.nullable().default(null),
  /** Su momento abierto hoy en Fidelización › Momentos (cumpleaños, aniversario…); `null` sin ninguno. Solo dueño y administrador. */
  moment: momentReasonSchema.nullable().default(null),
});
export type BookRow = z.infer<typeof bookRowSchema>;

export const bookBarberSchema = z.object({ id: z.string(), name: z.string(), avatarUrl: z.string().nullable() });
export type BookBarber = z.infer<typeof bookBarberSchema>;

/** Las cifras de toda la barbería (o, para el barbero, de sus clientes): nunca dependen de los filtros. */
export const shopNumbersSchema = z.object({
  matureNew: z.number(),
  returned: z.number(),
  visited: z.number(),
  avgLtv: z.number(),
  withRhythm: z.number(),
  steady: z.number(),
});
export type ShopNumbers = z.infer<typeof shopNumbersSchema>;

export const bookResponseSchema = z.object({ items: z.array(bookRowSchema), shop: shopNumbersSchema, barbers: z.array(bookBarberSchema) });
export type BookResponse = z.infer<typeof bookResponseSchema>;

export const bookVisitSchema = z.object({
  id: z.string(),
  start: z.string(),
  status: z.enum(["completed", "cancelled", "noShow", "booked"]),
  preference: z.enum(["requested", "none", "unknown"]),
  requestedBarberId: z.string().nullable(),
  barberId: z.string().nullable(),
  walkIn: z.boolean(),
  service: z.string(),
  total: z.number(),
  /** Cómo llegó: en línea, desde el mostrador o sin cita. */
  source: z.enum(["online", "internal", "walkin"]).default("internal"),
  /** Cómo pagó una visita cobrada. */
  method: z.enum(["cash", "card", "link", "mixed", "transfer"]).nullable().default(null),
  /** Cuándo se reservó (sin cita: el mismo momento). */
  bookedAt: z.string(),
  /**
   * Con qué se pagó, parte por parte (los cobros de la caja): efectivo, tarjeta, link, transferencia, tarjeta de regalo,
   * saldo a favor, una sesión de paquete, la cortesía de su membresía y lo pagado en línea. Sin él, vale `method`.
   */
  paidWith: z.array(z.object({ means: z.enum(["cash", "card", "link", "transfer", "gift", "credit", "package", "courtesy", "online"]), amount: z.number() })).default([]),
  /** La sede donde fue la visita. */
  branchId: z.string().nullable().default(null),
});
export type BookVisit = z.infer<typeof bookVisitSchema>;
export type PaidMeans = BookVisit["paidWith"][number]["means"];

export const bookDetailSchema = z.object({ item: bookRowSchema, visits: z.array(bookVisitSchema), barbers: z.array(bookBarberSchema) });
export type BookDetail = z.infer<typeof bookDetailSchema>;
