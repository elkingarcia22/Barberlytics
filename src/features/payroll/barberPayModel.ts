import { z } from "zod";

/** Lo del dinero del barbero, sin pedirlo: estado de cuenta, certificado, meta del ciclo y reclamos. Lo lee también la app móvil. */

const runStatus = z.enum(["open", "approved", "paid"]);

export const rentStatementSchema = z.object({
  memberId: z.string(),
  name: z.string(),
  rows: z.array(z.object({ from: z.string(), to: z.string(), status: runStatus, held: z.number(), rent: z.number(), deductions: z.number(), adjustments: z.number(), paid: z.number(), paidOut: z.number().default(0), balance: z.number(), running: z.number() })),
  payments: z.array(z.object({ id: z.string(), amount: z.number(), method: z.string(), date: z.string(), note: z.string(), by: z.string() })),
  balance: z.number(),
});
export type RentStatement = z.infer<typeof rentStatementSchema>;

export const certificateSchema = z.object({
  memberId: z.string(),
  name: z.string(),
  generatedAt: z.string(),
  from: z.string(),
  to: z.string(),
  payout: z.enum(["commission", "rent", "salary"]),
  rows: z.array(z.object({ month: z.string(), from: z.string(), to: z.string(), services: z.number(), sales: z.number(), tips: z.number(), adjustments: z.number(), costs: z.number(), earned: z.number() })),
  totals: z.object({ services: z.number(), sales: z.number(), tips: z.number(), adjustments: z.number(), costs: z.number(), earned: z.number() }),
});
export type IncomeCertificate = z.infer<typeof certificateSchema>;

export const memberGoalSchema = z.object({
  cycle: z.object({ from: z.string(), to: z.string() }),
  goal: z.object({ serviceSales: z.number().nullable(), productSales: z.number().nullable(), rebookRate: z.number().nullable(), setBy: z.string(), setAt: z.string() }).nullable(),
  progress: z.object({ serviceSales: z.number(), productSales: z.number(), rebookRate: z.number(), visits: z.number() }),
  nextTier: z.object({ percent: z.number(), from: z.number(), missing: z.number(), currentPercent: z.number().nullable() }).nullable(),
});
export type MemberGoal = z.infer<typeof memberGoalSchema>;
export interface MemberGoalInput {
  serviceSales: number | null;
  productSales: number | null;
  rebookRate: number | null;
}

export const disputeSchema = z.object({
  id: z.string(),
  memberId: z.string(),
  memberName: z.string(),
  from: z.string(),
  to: z.string(),
  appointmentId: z.string().nullable(),
  appointmentLabel: z.string().nullable(),
  appointmentAt: z.string().nullable().optional(),
  message: z.string(),
  createdAt: z.string(),
  status: z.enum(["open", "answered"]),
  answer: z.string().nullable(),
  answeredBy: z.string().nullable(),
  answeredAt: z.string().nullable(),
});
export type PayDispute = z.infer<typeof disputeSchema>;
