import { z } from "zod";

/**
 * «Satisfacción» (Clientes › Satisfacción; docs/API_CONTRACT.md, «Clientes › Satisfacción»): lo que contestó cada
 * cliente a la encuesta que le llega después de su visita —las estrellas, si nos recomendaría (0 a 10) y lo que
 * escribió— y lo que hizo la barbería con las malas. La encuesta y la invitación a Google llegan a todos por
 * igual: nunca se filtra a los contentos (reglas de Google y de la FTC sobre reseñas).
 */

/** Lo que se menciona en los comentarios: lo detecta el servidor y sirve para ver qué gusta y qué molesta. */
export const SATISFACTION_THEMES = ["result", "treatment", "punctuality", "wait", "price", "cleanliness", "ambience"] as const;
export type SatisfactionTheme = (typeof SATISFACTION_THEMES)[number];

/** Qué se hizo con una respuesta mala: sin contactar, contactado (se le escribió o llamó) o resuelto. */
export const RECOVERY_STATUSES = ["open", "contacted", "resolved"] as const;
export type RecoveryStatus = (typeof RECOVERY_STATUSES)[number];

export const recoverySchema = z.object({
  status: z.enum(RECOVERY_STATUSES),
  note: z.string().nullable(),
  by: z.string().nullable(),
  at: z.string().nullable(),
});
export type Recovery = z.infer<typeof recoverySchema>;

export const satisfactionResponseSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  clientName: z.string(),
  avatarUrl: z.string().nullable(),
  phone: z.string(),
  visitAt: z.string(),
  answeredAt: z.string(),
  barberId: z.string().nullable(),
  barberName: z.string(),
  branchId: z.string(),
  service: z.string(),
  total: z.number(),
  /** 1 a 5. */
  rating: z.number().int().min(1).max(5),
  /** 0 a 10: qué tan probable es que nos recomiende. `null` si solo calificó con estrellas. */
  nps: z.number().int().min(0).max(10).nullable(),
  comment: z.string(),
  /** Lo que menciona y en qué tono. */
  themes: z.array(z.object({ id: z.enum(SATISFACTION_THEMES), tone: z.enum(["good", "bad"]) })),
  channel: z.enum(["whatsapp", "email", "booking"]),
  /** Si, tras contestar, abrió el enlace para dejar la reseña pública (Google). La invitación les llega a todos. */
  publicReview: z.boolean(),
  /** Solo las que piden atención (≤ 3 estrellas o ≤ 6 de recomendación). */
  recovery: recoverySchema.nullable(),
  sample: z.boolean().optional(),
});
export type SatisfactionResponse = z.infer<typeof satisfactionResponseSchema>;

export const satisfactionReportSchema = z.object({
  /** Datos de ejemplo de la demo: se muestran marcados y nunca junto a respuestas reales. */
  sample: z.boolean(),
  /** Las respuestas de los últimos 180 días, de la más nueva a la más vieja. */
  items: z.array(satisfactionResponseSchema),
  /** Cuándo salió cada encuesta en el mismo plazo (contestada o no): con ellas se mide cuántos responden. */
  sent: z.array(z.object({ at: z.string(), branchId: z.string() })),
});
export type SatisfactionReport = z.infer<typeof satisfactionReportSchema>;

export interface RecoveryInput {
  status: RecoveryStatus;
  note?: string;
}
