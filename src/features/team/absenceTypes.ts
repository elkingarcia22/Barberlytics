import { z } from "zod";

/** Una ausencia del equipo, como la manda el servidor. Aparte de sus peticiones: la app móvil lee el mismo contrato. */

export const absenceKindSchema = z.enum(["vacation", "sick", "personal"]);
export type AbsenceKind = z.infer<typeof absenceKindSchema>;
export const absenceSchema = z.object({
  id: z.string(),
  memberId: z.string(),
  memberName: z.string(),
  branchId: z.string(),
  kind: absenceKindSchema,
  startDate: z.string(),
  endDate: z.string(),
  note: z.string(),
  status: z.enum(["pending", "approved", "rejected"]),
  requestedBy: z.string(),
  requestedAt: z.string(),
  decidedBy: z.string().nullable(),
  decidedAt: z.string().nullable(),
  reason: z.string().nullable(),
  affected: z.array(z.object({ id: z.string(), start: z.string(), client: z.string(), clientId: z.string().optional(), serviceIds: z.array(z.string()).optional() })),
});
export type Absence = z.infer<typeof absenceSchema>;

export interface AbsenceInput {
  memberId?: string;
  branchId: string;
  kind: AbsenceKind;
  startDate: string;
  endDate: string;
  note: string;
}
