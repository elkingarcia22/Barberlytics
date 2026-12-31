import { z } from "zod";

/** Los últimos 7 días contados con cifras («Cómo te fue», `/reports/week`). Puro: lo lee también la app móvil. */
export const weekReportSchema = z.object({
  from: z.string(),
  to: z.string(),
  revenue: z.number(),
  revenuePrev: z.number(),
  services: z.number(),
  servicesPrev: z.number(),
  occupancy: z.number(),
  noShows: z.number(),
  products: z.number(),
  topBarber: z.object({ name: z.string(), revenue: z.number() }).nullable(),
  bestDay: z.object({ day: z.string(), revenue: z.number() }).nullable(),
  atRisk: z.number(),
});
export type WeekReport = z.infer<typeof weekReportSchema>;
