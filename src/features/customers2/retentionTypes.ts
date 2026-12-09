import { z } from "zod";
import { conditionKindSchema, stageSchema } from "./types";

/** Lo que devuelve `/customers-v2/retention` (docs/API_CONTRACT.md). */

export const returnedToSchema = z.enum(["sameRequested", "sameUnrequested", "other", "none"]);
export type ReturnedToId = z.infer<typeof returnedToSchema>;

export const bookBucketSchema = z.enum(["onRhythm", "due", "learning", "late", "slipping", "lost", "none"]);
export type BookBucket = z.infer<typeof bookBucketSchema>;

export const funnelStageSchema = z.enum(["new", "retained", "repeat", "vip"]);
export type FunnelStage = z.infer<typeof funnelStageSchema>;

/** Lo que se necesita de cada persona para listarla al abrir una cifra; el dinero, sobre su último año. */
export const retentionPersonSchema = z.object({
  name: z.string(),
  avatarUrl: z.string().nullable(),
  branchId: z.string(),
  stage: stageSchema,
  condition: conditionKindSchema.nullable(),
  lastVisitAt: z.string().nullable(),
  /** Lo que dejó en los últimos 365 días. */
  yearValue: z.number(),
  /** El barbero que se lo ganó, si alguno. */
  barberId: z.string().nullable(),
  /** Su próxima cita, si la tiene. */
  nextAt: z.string().nullable(),
  /** Su primera visita cobrada y quién lo atendió en ella: con eso se arman las cohortes por barbero. */
  firstVisitAt: z.string().nullable(),
  firstBarberId: z.string().nullable(),
  /** Cómo llegó («¿cómo nos conociste?»); `null` si no se sabe. */
  source: z.string().nullable(),
});
export type RetentionPerson = z.infer<typeof retentionPersonSchema>;

const ids = z.array(z.string());

export const retentionReportSchema = z.object({
  asOf: z.string(),
  /** Cuántos meses de cohortes y de tendencia. */
  months: z.number(),
  /** El rango elegido a mano, si lo hay (manda sobre los meses). */
  range: z.object({ from: z.string(), to: z.string() }).nullable().default(null),
  /** La sede elegida, o `null` para todas. */
  branch: z.string().nullable(),
  /** Las sedes con clientes, para elegir. */
  branches: z.array(z.string()),
  /** Qué se puede elegir en los filtros de Métricas, de la sede sin filtrar. */
  options: z
    .object({ barbers: z.array(z.object({ id: z.string(), name: z.string() })), sources: z.array(z.string()), services: z.array(z.string()) })
    .default({ barbers: [], sources: [], services: [] }),
  /** Ticket promedio de la barbería (o de la sede). */
  avgTicket: z.number(),
  /** Toda la clientela hoy, por condición (`none`: sin visitas cobradas), y quién volvió tras perderse en 90 días. */
  book: z.object({ conditions: z.record(bookBucketSchema, ids), wonBack: ids }),
  /** La clientela al cierre de cada mes, con las reglas de hoy sobre las visitas que había entonces. */
  trend: z.array(z.object({ month: z.string(), total: z.number(), active: z.number(), atRisk: z.number(), lost: z.number() })),
  /** Una fila por mes de primera visita: si volvieron a los 30, 60 y 90 días y quiénes siguen activos hoy. */
  cohorts: z.array(
    z.object({
      month: z.string(),
      ids,
      /** `eligible`: los que ya tuvieron esos días; `returned` y `missed` suman `eligible`. */
      windows: z.array(z.object({ days: z.number(), eligible: z.number(), returned: ids, missed: ids })),
      active: ids,
    })
  ),
  /** La cohorte madura fija (primera visita hace 90–180 días): a quién volvieron. */
  mature: z.object({ from: z.string(), to: z.string(), observeDays: z.number(), buckets: z.record(returnedToSchema, ids) }),
  /** El camino por etapas: cuántos llegaron, cuántos siguen en ella y quiénes se quedaron ahí. */
  funnel: z.array(z.object({ stage: funnelStageSchema, from: z.number(), reached: z.number(), inProgress: z.number(), stuck: ids })),
  barbers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      avatarUrl: z.string().nullable(),
      /** Las sedes en que trabaja. */
      branchIds: z.array(z.string()).default([]),
      /** Los clientes que se ganó. */
      earned: ids,
      /** De esos, los que van tarde o se están yendo. */
      atRisk: ids,
      /** De esos, los perdidos. */
      lost: ids,
      firstTimers: z.number(),
      keptFirstTimers: z.number(),
      shopServed: z.number(),
      /** Sus clientes que en los últimos 90 días se cambiaron a otro barbero, por barbero al que se fueron. */
      leftTo: z.record(z.string(), ids).default({}),
      /** Los que llegaron de otro barbero, por barbero del que vinieron. */
      cameFrom: z.record(z.string(), ids).default({}),
    })
  ),
  people: z.record(z.string(), retentionPersonSchema),
});
export type RetentionReport = z.infer<typeof retentionReportSchema>;
export type RetentionBarber = RetentionReport["barbers"][number];
export type RetentionCohort = RetentionReport["cohorts"][number];
export type RetentionFunnelStep = RetentionReport["funnel"][number];
