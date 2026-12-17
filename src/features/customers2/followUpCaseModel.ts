import type { FollowUpContact, FollowUpRound, QueueItem } from "./followUpTypes";
import type { CaseMode } from "./followUpResultsModel";
import { callWhyOf } from "./followUpModel";
import { CALL_BACK_AFTER_DAYS } from "@/features/customers/engine";

/**
 * El detalle de un caso del seguimiento, en datos: sus seguimientos con lo que se habló en cada uno, qué le ha
 * funcionado a este cliente y qué conviene hacer ahora, con su porqué.
 */

const DAY_MS = 86_400_000;
/** Con menos de dos seguimientos cerrados no se puede decir qué le funciona. */
export const MIN_DECIDED = 2;
/** Días sin contestar a partir de los cuales una llamada vale la pena: los mismos con que la fila vuelve a «Por hacer». */
export const CALL_AFTER_DAYS = CALL_BACK_AFTER_DAYS;
/** Seguimientos sin volver a partir de los cuales conviene dejarlo. */
export const GIVE_UP_AFTER = 3;

/* --- Seguimientos con sus contactos --- */

export interface RoundWithContacts {
  round: FollowUpRound;
  /** Lo que se habló en ese seguimiento, del más nuevo al más viejo. */
  contacts: FollowUpContact[];
}

/** Reparte los contactos en el seguimiento al que pertenecen (desde que empezó hasta que cerró su ventana). */
export function roundsWithContacts(rounds: readonly FollowUpRound[], contacts: readonly FollowUpContact[]): RoundWithContacts[] {
  const time = (iso: string) => new Date(iso).getTime();
  return rounds.map((round) => ({
    round,
    contacts: contacts.filter((contact) => time(contact.at) >= time(round.startedAt) && time(contact.at) < time(round.windowEndsAt)).sort((a, b) => time(b.at) - time(a.at)),
  }));
}

/* --- Qué le funciona --- */

/** Cómo se le buscó: lo que llevaba el mensaje o, si no llevaba nada, el canal. */
export type FollowUpWay = NonNullable<FollowUpRound["action"]> | "call" | "message";
export const wayOf = (round: Pick<FollowUpRound, "action" | "channel">): FollowUpWay => round.action ?? (round.channel === "call" ? "call" : "message");

export interface WayRow {
  way: FollowUpWay;
  /** Seguimientos ya cerrados con esa forma. */
  tries: number;
  returned: number;
}

export type InsightVerdict = "early" | "works" | "nothing";

export interface CaseInsight {
  /** Seguimientos en que se le contactó (sin los apartados para medir). */
  total: number;
  /** De esos, los que ya cerraron: volvió o se acabó la ventana. */
  decided: number;
  returned: number;
  /** En cuántos contestó algo (aunque fuera que no). */
  replied: number;
  /** Días que tardó en volver, en promedio, cuando volvió. */
  daysToReturn: number | null;
  verdict: InsightVerdict;
  /** Lo que mejor le ha funcionado, si ya se puede decir. */
  best: WayRow | null;
  byWay: WayRow[];
}

export function caseInsightOf(rounds: readonly FollowUpRound[]): CaseInsight {
  const contacted = rounds.filter((round) => !round.heldOut);
  const decided = contacted.filter((round) => round.status !== "waiting");
  const back = decided.filter((round) => round.status === "returned");
  const days = back.filter((round) => round.returnedAt).map((round) => (new Date(round.returnedAt as string).getTime() - new Date(round.startedAt).getTime()) / DAY_MS);
  const rows = new Map<FollowUpWay, WayRow>();
  for (const round of decided) {
    const way = wayOf(round);
    const row = rows.get(way) ?? { way, tries: 0, returned: 0 };
    rows.set(way, { ...row, tries: row.tries + 1, returned: row.returned + (round.status === "returned" ? 1 : 0) });
  }
  const byWay = [...rows.values()].sort((a, b) => b.returned / b.tries - a.returned / a.tries || b.tries - a.tries);
  const best = decided.length >= MIN_DECIDED ? (byWay.find((row) => row.returned > 0) ?? null) : null;
  const verdict: InsightVerdict = decided.length < MIN_DECIDED ? "early" : best ? "works" : "nothing";
  return {
    total: contacted.length,
    decided: decided.length,
    returned: back.length,
    replied: contacted.filter((round) => round.response !== null && round.response !== "noAnswer").length,
    daysToReturn: days.length > 0 ? Math.round(days.reduce((sum, value) => sum + value, 0) / days.length) : null,
    verdict,
    best,
    byWay,
  };
}

/* --- Qué hacer ahora --- */

export type MoveId = "write" | "logCall" | "reply" | "book" | "pause" | "resume" | "discard" | "reopen" | "profile";

/** Por qué se sugiere: una clave de texto y sus valores; la vista la pone en palabras. */
export type MoveWhy =
  | { kind: "callWhy"; why: NonNullable<ReturnType<typeof callWhyOf>> }
  | { kind: "works"; way: FollowUpWay; returned: number; tries: number }
  | { kind: "offer"; start: string }
  | { kind: "plain" }
  | { kind: "noReply"; days: number }
  | { kind: "logReply" }
  | { kind: "later" }
  | { kind: "booked" }
  | { kind: "declined" }
  | { kind: "giveUp"; count: number }
  | { kind: "notNow" }
  | { kind: "maybeBook" }
  | { kind: "paused" }
  | { kind: "returned" }
  | { kind: "discarded" }
  | { kind: "ownerWrites" }
  /** Tiene una queja sin resolver: se le llama por ella antes que nada. */
  | { kind: "complaint"; rating: number };

export interface Move {
  id: MoveId;
  why: MoveWhy;
}

export interface MovesInput {
  mode: CaseMode;
  item: Pick<QueueItem, "channel" | "offer" | "consent" | "reason"> & Partial<Pick<QueueItem, "complaint">> | null;
  /** El seguimiento más reciente. */
  latest: FollowUpRound | null;
  insight: CaseInsight;
  canWrite: boolean;
  now?: Date;
}

/**
 * Lo que conviene hacer ahora, en orden: el primero es la recomendación. Sale de en qué punto está el caso, de lo
 * que contestó y de lo que le ha funcionado antes.
 */
export function nextMovesOf({ mode, item, latest, insight, canWrite, now = new Date() }: MovesInput): Move[] {
  const giveUp: Move[] = insight.verdict === "nothing" && insight.decided >= GIVE_UP_AFTER ? [{ id: "discard", why: { kind: "giveUp", count: insight.decided } }] : [];
  switch (mode) {
    case "todo": {
      if (!item) return [];
      const why = callWhyOf(item);
      const first: Move = item.complaint
        ? { id: "logCall", why: { kind: "complaint", rating: item.complaint.rating } }
        : why || item.channel === "call"
          ? { id: "logCall", why: why ? { kind: "callWhy", why } : { kind: "plain" } }
          : !canWrite
            ? { id: "logCall", why: { kind: "ownerWrites" } }
            : { id: "write", why: insight.best ? { kind: "works", way: insight.best.way, returned: insight.best.returned, tries: insight.best.tries } : item.offer ? { kind: "offer", start: item.offer.start } : { kind: "plain" } };
      return [first, { id: "book", why: { kind: "maybeBook" } }, ...giveUp, { id: "pause", why: { kind: "notNow" } }];
    }
    case "paused":
      return [{ id: "resume", why: { kind: "paused" } }];
    case "waiting": {
      if (latest?.response === "later") return [{ id: "book", why: { kind: "later" } }, { id: "reply", why: { kind: "logReply" } }];
      if (latest?.response === "booked") return [{ id: "book", why: { kind: "booked" } }, { id: "reply", why: { kind: "logReply" } }];
      const days = latest ? Math.max(0, Math.floor((now.getTime() - new Date(latest.startedAt).getTime()) / DAY_MS)) : 0;
      const silent = latest !== null && latest.response === null && latest.channel === "message" && days >= CALL_AFTER_DAYS;
      return [
        ...(silent ? [{ id: "logCall", why: { kind: "noReply", days } } satisfies Move] : []),
        { id: "reply", why: { kind: "logReply" } },
        { id: "book", why: { kind: "maybeBook" } },
      ];
    }
    case "notReturned":
      if (latest?.response === "declined") return [{ id: "discard", why: { kind: "declined" } }, { id: "book", why: { kind: "maybeBook" } }];
      return [{ id: "book", why: { kind: "maybeBook" } }, ...giveUp];
    case "discarded":
      return [{ id: "reopen", why: { kind: "discarded" } }];
    case "returned":
    case "heldOut":
    case "none":
      return [{ id: "profile", why: { kind: "returned" } }];
  }
}
