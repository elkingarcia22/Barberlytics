import { db } from "../db";
import { invoiceOf } from "../transactions/handlers";
import { memberName } from "../team/seed";
import type { MockAppointment } from "./seed";

/** Lo que se elige al devolver: el motivo y quién devuelve (docs/API_CONTRACT.md, «Transacciones › Devolver»). */

export interface MockRefundReason {
  id: string;
  name: string;
  /** Se escribe con palabras propias. */
  ownWords?: boolean;
}

export const REFUND_REASONS: readonly MockRefundReason[] = [
  { id: "unsatisfied", name: "El cliente no quedó conforme" },
  { id: "duplicate", name: "Cobro duplicado" },
  { id: "faulty", name: "Producto en mal estado" },
  { id: "other", name: "Otro motivo", ownWords: true },
];

/** Quién puede figurar como quien devuelve: el equipo activo de la sucursal, y siempre quien está dentro. */
export function refundGivers(branchId: string, memberId: string): { id: string; name: string }[] {
  return db.team.members
    .filter((member) => member.id === memberId || (member.status === "active" && member.branchIds.includes(branchId)))
    .map((member) => ({ id: member.id, name: memberName(member) }));
}

/** La referencia de una devolución: el número de la cuenta y cuál es («DEV-04821733-2»). */
export const refundReference = (appointment: MockAppointment): string => `DEV-${invoiceOf(appointment.id)}-${(appointment.refunds?.length ?? 0) + 1}`;
