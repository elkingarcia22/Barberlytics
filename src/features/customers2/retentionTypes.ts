import { z } from "zod";
import { stageSchema } from "./types";

/** Lo que devuelve `/customers-v2/retention` (docs/API_CONTRACT.md). */

export const returnedToSchema = z.enum(["sameRequested", "sameUnrequested", "other", "none"]);
export type ReturnedToId = z.infer<typeof returnedToSchema>;

export const bookBucketSchema = z.enum(["onRhythm", "due", "learning", "late", "slipping", "lost", "none"]);
export type BookBucket = z.infer<typeof bookBucketSchema>;

export const retentionReportSchema = z.object({
  asOf: z.string(),
  cohort: z.object({
    from: z.string(),
    to: z.string(),
    observeDays: z.number(),
    size: z.number(),
    returned: z.number(),
    avgTicket: z.number(),
    lostValue: z.number(),
    buckets: z.record(returnedToSchema, z.array(z.string())),
  }),
  journey: z.array(z.object({ visits: z.number(), clients: z.number() })),
  book: z.record(bookBucketSchema, z.array(z.string())),
  barbers: z.array(z.object({ id: z.string(), name: z.string(), avatarUrl: z.string().nullable(), earned: z.number(), firstTimers: z.number(), keptFirstTimers: z.number(), shopServed: z.number() })),
  people: z.record(z.string(), z.object({ name: z.string(), avatarUrl: z.string().nullable(), stage: stageSchema })),
});
export type RetentionReport = z.infer<typeof retentionReportSchema>;
