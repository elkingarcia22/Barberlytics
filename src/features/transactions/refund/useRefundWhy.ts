import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { transactionsApi } from "../api";
import type { RefundInput, RefundReason } from "../types";

const MIN_REASON = 3;

/** Los motivos que Vaho sabe decir en cada idioma; otro que mande el servidor sale con su nombre. */
const REASON_KEYS: Readonly<Record<string, AppMessageKey>> = {
  unsatisfied: "calendar.refund.reason.unsatisfied",
  duplicate: "calendar.refund.reason.duplicate",
  faulty: "calendar.refund.reason.faulty",
  other: "calendar.refund.reason.other",
};

/** Por qué se devuelve y quién devuelve: lo comparten el panel de la cita y Transacciones. */
export function useRefundWhy(appointmentId: string) {
  const t = useAppT();
  const query = useQuery({ queryKey: ["refund-params", appointmentId], queryFn: ({ signal }) => transactionsApi.refundParams(appointmentId, signal) });
  const [reasonId, setReasonId] = React.useState("");
  const [words, setWords] = React.useState("");
  const [chosenGiver, setGiverId] = React.useState<string | null>(null);

  const nameOf = (item: RefundReason): string => (REASON_KEYS[item.id] ? t(REASON_KEYS[item.id]) : item.name);
  const reason = query.data?.reasons.find((item) => item.id === reasonId);
  // De entrada, quien está dentro.
  const giverId = chosenGiver ?? query.data?.defaultGiverId ?? "";
  const text = reason ? (reason.ownWords ? words.trim() : nameOf(reason)) : "";
  const input: Pick<RefundInput, "reason" | "reasonId" | "givenById"> | null = text.length >= MIN_REASON && giverId ? { reason: text, reasonId, givenById: giverId } : null;

  return { query, reasonId, setReasonId, words, setWords, giverId, setGiverId, nameOf, ownWords: Boolean(reason?.ownWords), input };
}

export type RefundWhy = ReturnType<typeof useRefundWhy>;
