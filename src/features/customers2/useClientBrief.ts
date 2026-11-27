import * as React from "react";
import { useAppT } from "@/app/i18n";
import { daysToBirthday } from "@/features/customers/groupFilter";
import type { CustomerDetail } from "@/features/customers/types";
import { NEXT_ACTION_KEYS, nextActionOf } from "./nextAction";
import type { BookDetail } from "./types";

export interface BookClientBriefProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/** Lo que toca hacer con el cliente, con su título y su explicación. La decide una regla (`nextAction.ts`), no la IA. */
export function useClientBrief({ detail, customer }: BookClientBriefProps) {
  const t = useAppT();
  const { item, visits } = detail;
  // La fecha de hoy se fija al abrir la ficha: no cambia mientras se mira.
  const [now] = React.useState(() => new Date());
  const birthdayInDays = daysToBirthday(customer?.birthDate ?? null, now);
  const next = nextActionOf({ row: item, visits, birthdayInDays, now });
  const keys = NEXT_ACTION_KEYS[next.id];
  return { next, now, actionTitle: t(keys.title), hint: t(keys.hint) };
}
