import { z } from "zod";
import { conditionKindSchema, stageSchema } from "../types";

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
  /** El cliente hoy, según Clientes: su etapa y cómo va su ritmo. Lo trae el informe; la ficha no lo necesita. */
  client: z.object({ stage: stageSchema, condition: conditionKindSchema.nullable() }).nullable().optional(),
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

/** Lo que calificó un cliente, para su ficha (`GET /customers-v2/:id/satisfaction`): sus respuestas, de la más nueva a la más vieja. */
export const clientSatisfactionSchema = z.object({ sample: z.boolean(), items: z.array(satisfactionResponseSchema) });
export type ClientSatisfactionReport = z.infer<typeof clientSatisfactionSchema>;

export interface RecoveryInput {
  status: RecoveryStatus;
  note?: string;
}

/**
 * Cómo sale la encuesta (Fidelización › Configurar › Encuesta). Las mismas reglas para todos los clientes: no hay
 * forma de mandarla solo a los contentos ni de invitar a Google solo a quien puso 5 estrellas.
 */
export const SURVEY_DELAY_HOURS = [1, 2, 4, 24] as const;
/** Días después para recordarle si no contestó; 0, sin recordatorio. */
export const SURVEY_REMINDER_DAYS = [0, 1, 2, 3] as const;
/** No volver a preguntarle a la misma persona antes de estos días; 0, después de cada visita. */
export const SURVEY_COOLDOWN_DAYS = [0, 30, 60, 90] as const;
/** Desde cuántas estrellas para abajo una respuesta pide que alguien la atienda. */
export const SURVEY_LOW_RATINGS = [2, 3] as const;
/** En cuántas horas hay que atender una mala antes de que salga como vencida. */
export const SURVEY_RESPOND_HOURS = [24, 48, 72] as const;
export const SURVEY_CHANNELS = ["whatsapp", "email"] as const;
export const SURVEY_NOTIFY = ["owner", "admin", "barber"] as const;
export const MAX_SURVEY_MESSAGE = 400;

const oneOf = <T extends readonly number[]>(values: T) => z.number().refine((value): value is T[number] => (values as readonly number[]).includes(value), { message: "Valor no permitido." });

export const surveySettingsSchema = z.object({
  enabled: z.boolean(),
  /** Por dónde sale primero; si no tiene ese dato, por el otro. */
  channel: z.enum(SURVEY_CHANNELS),
  delayHours: oneOf(SURVEY_DELAY_HOURS),
  reminderDays: oneOf(SURVEY_REMINDER_DAYS),
  cooldownDays: oneOf(SURVEY_COOLDOWN_DAYS),
  /** Preguntar también «¿nos recomendarías?» de 0 a 10 (el NPS). */
  askNps: z.boolean(),
  askComment: z.boolean(),
  lowRating: oneOf(SURVEY_LOW_RATINGS),
  respondHours: oneOf(SURVEY_RESPOND_HOURS),
  /** A quién se le avisa cuando llega una mala. */
  notify: z.array(z.enum(SURVEY_NOTIFY)),
  /** Al terminar, la invitación a dejar la reseña en Google: a todos, sin mirar la calificación. */
  googleInvite: z.boolean(),
  googleUrl: z.union([z.literal(""), z.string().url().max(300)]),
  message: z.string().trim().min(1).max(MAX_SURVEY_MESSAGE),
});
export type SurveySettings = z.infer<typeof surveySettingsSchema>;

export const DEFAULT_SURVEY_SETTINGS: SurveySettings = {
  enabled: true,
  channel: "whatsapp",
  delayHours: 2,
  reminderDays: 1,
  cooldownDays: 30,
  askNps: true,
  askComment: true,
  lowRating: 3,
  respondHours: 48,
  notify: ["owner", "admin"],
  googleInvite: true,
  googleUrl: "",
  message: "Hola {nombre}, gracias por venir a {barberia}. ¿Cómo te fue con {barbero}? Son dos preguntas: {enlace}",
};
