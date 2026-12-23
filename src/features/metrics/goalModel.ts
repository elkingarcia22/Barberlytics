import { z } from "zod";

/**
 * La meta de ingresos del mes de una sucursal y cómo va (docs/API_CONTRACT.md, «Reportes › Meta del mes»). El ingreso
 * es el del estado de resultados; la proyección lleva el ritmo de lo que va del mes a sus días. Lo lee también la app móvil.
 */
export const monthGoalSchema = z.object({
  month: z.string(),
  goal: z.object({ branchId: z.string(), month: z.string(), revenue: z.number(), setBy: z.string(), setAt: z.string() }).nullable(),
  revenue: z.number(),
  days: z.number(),
  elapsedDays: z.number(),
  projected: z.number(),
  progress: z.number().nullable(),
  neededPerDay: z.number().nullable(),
  onTrack: z.boolean().nullable(),
});

export type MonthGoal = z.infer<typeof monthGoalSchema>;
