import { z } from "zod";
import { bookBucketSchema, funnelStageSchema, returnedToSchema } from "@/features/customers2/retentionTypes";
import { conditionKindSchema, stageSchema } from "@/features/customers2/types";

/** Lo que devuelve `/customers-v2/portfolio` (docs/API_CONTRACT.md, «Mi cartera»; docs/BARBERO_VISTA.md). */

const ids = z.array(z.string());

export const portfolioSchema = z.object({
  asOf: z.string(),
  barber: z.object({ id: z.string(), name: z.string(), avatarUrl: z.string().nullable() }),
  /** Los clientes que se ganó (3 visitas pidiéndolo). */
  earned: ids,
  /** Todos los suyos: ganados o que lo prefieren. */
  clients: ids,
  book: z.object({ conditions: z.record(bookBucketSchema, ids), wonBack: ids }),
  funnel: z.array(z.object({ stage: funnelStageSchema, from: z.number(), reached: z.number(), inProgress: z.number(), stuck: ids })),
  /** Sus nuevos maduros (primera visita con él hace 90–180 días): a dónde volvieron; y cuántos en toda la barbería. */
  scorecard: z.object({ from: z.string(), to: z.string(), observeDays: z.number(), own: z.record(returnedToSchema, ids), shop: z.record(returnedToSchema, z.number()) }),
  /** Los suyos que en 90 días se fueron con otro barbero, y los que le llegaron de otro. */
  left: ids,
  came: ids,
  people: z.record(
    z.string(),
    z.object({ name: z.string(), avatarUrl: z.string().nullable(), stage: stageSchema, condition: conditionKindSchema.nullable(), lastVisitAt: z.string().nullable(), nextAt: z.string().nullable(), yearValue: z.number() })
  ),
});
export type Portfolio = z.infer<typeof portfolioSchema>;
