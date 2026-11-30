import * as React from "react";
import { useCustomerRelationship, type CustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import type { ClientFollowUp } from "../followUpTypes";
import { useClientFollowUpQuery } from "../queries";

/** Cuántos meses dibuja la línea de contacto. */
const CONTACT_MONTHS = 6;

/** Lo que cuentan las cifras de fidelidad: membresía, lo que tiene a favor, a quién trajo y cuánto se le escribe. */
export interface LoyaltyNumbers {
  data: CustomerRelationship;
  customer: CustomerDetail;
  sessions: number;
  written: number;
  /** Cuánto se le escribió mes a mes (avisos de citas y seguimiento), los últimos meses. */
  monthly: { label: string; value: number }[];
  /** Avance de la membresía en porcentaje (0 sin membresía). */
  share: number;
  /** Lo que se le escribió o se le llamó desde Seguimiento. */
  followUp: ClientFollowUp["contacts"];
}

/** Junta las cifras de fidelidad a partir de la relación y el seguimiento del cliente. */
export function loyaltyNumbersOf(data: CustomerRelationship, customer: CustomerDetail, followUp: ClientFollowUp | undefined, now: Date): LoyaltyNumbers {
  const contacts = followUp?.contacts ?? [];
  const months = Array.from({ length: CONTACT_MONTHS }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (CONTACT_MONTHS - 1 - index), 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: date.toISOString().slice(0, 7) };
  });
  const counts = new Map<string, number>();
  for (const at of [...data.messages.map((message) => message.at), ...contacts.map((contact) => contact.at)]) {
    const date = new Date(at);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const { membership } = data;
  return {
    data,
    customer,
    sessions: data.packages.reduce((sum, item) => sum + item.remaining, 0),
    written: data.messages.length + contacts.length,
    monthly: months.map(({ key, label }) => ({ label, value: counts.get(key) ?? 0 })),
    share: membership ? Math.round((Math.min(membership.progress, membership.every) / membership.every) * 100) : 0,
    followUp: contacts,
  };
}

/** Las cifras de fidelidad del cliente, cargando la relación y el seguimiento; `null` mientras llegan. */
export function useLoyaltyNumbers(customerId: string, customer: CustomerDetail | undefined): LoyaltyNumbers | null {
  const relationship = useCustomerRelationship(customerId);
  const followUp = useClientFollowUpQuery(customerId);
  const [now] = React.useState(() => new Date());
  const data = relationship.data;
  return React.useMemo(() => (data && customer ? loyaltyNumbersOf(data, customer, followUp.data, now) : null), [data, customer, followUp.data, now]);
}

