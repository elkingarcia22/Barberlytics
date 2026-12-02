import type { NextActionId } from "./nextAction";

/**
 * El «lente» del vistazo de un cliente: con la misma tarjeta y las mismas cajitas, qué se cuenta de él según su
 * momento. Lo decide la misma regla que «Lo que toca» (`nextAction.ts`), para que la tarjeta de arriba explique el
 * porqué de la acción de abajo: a un bloqueado se le ven sus faltas; al que aún no viene, cómo llegó; al que tiene cita,
 * lo que hay que preparar; al nuevo, su primera visita; al atrasado, cuánto lleva; al perdido, lo que se va; al que
 * cumple años, su cumpleaños; al que le toca, cuándo suele venir y con quién; y al que va al día, lo de la silla.
 */

export type PeekLensId = "blocked" | "prospect" | "upcoming" | "firstTimer" | "late" | "lost" | "birthday" | "due" | "regular";

/** Las filas que puede traer la tarjeta. Una sin dato no se pinta. */
export type PeekFactId =
  | "misses"
  | "conduct"
  | "signedUp"
  | "source"
  | "referredBy"
  | "nextWith"
  | "firstVisit"
  | "expected"
  | "last"
  | "formula"
  | "rhythmBefore"
  /** Cada cuánto viene, en los lentes cuyo encabezado no lo dice ya (Gilbert lo pidió a la vista el 2026-12-01). */
  | "rhythm"
  | "barber"
  | "usualService"
  | "usualSlot"
  | "birthday";

/** Las cajitas de cifras de debajo. */
export type PeekStatId = "visits" | "ltv" | "ticket" | "missed" | "noShows" | "cancellations";

export interface PeekLens {
  id: PeekLensId;
  facts: readonly PeekFactId[];
  stats: readonly PeekStatId[];
}

export interface PeekLensInput {
  action: NextActionId;
  completedVisits: number;
  /** Sin permiso de dinero salen el valor de vida y el ticket. */
  showMoney: boolean;
}

const MONEY: ReadonlySet<PeekStatId> = new Set(["ltv", "ticket"]);
/** Hasta aquí son «sus primeras visitas»: luego ya se le mide el ritmo. */
const FIRST_VISITS = 2;

const lensOf = (id: PeekLensId, facts: readonly PeekFactId[], stats: readonly PeekStatId[]): PeekLens => ({ id, facts, stats });

function pick({ action, completedVisits }: PeekLensInput): PeekLens {
  switch (action) {
    case "blocked":
      return lensOf("blocked", ["misses", "conduct", "rhythm", "last"], ["noShows", "cancellations", "visits", "ltv"]);
    case "firstVisit":
      return lensOf("prospect", ["signedUp", "source", "referredBy"], []);
    case "confirm":
      return lensOf("upcoming", ["nextWith", "misses", "rhythm", "last", "conduct"], ["noShows", "cancellations", "visits", "ticket"]);
    case "booked":
      return lensOf("upcoming", ["nextWith", "rhythm", "last", "formula", "conduct"], ["visits", "ltv", "ticket", "missed"]);
    case "birthday":
      return lensOf("birthday", ["birthday", "rhythm", "expected", "last", "formula", "conduct"], ["visits", "ltv", "ticket", "missed"]);
    case "remind":
      return lensOf("late", ["expected", "last", "formula", "conduct"], ["visits", "ltv", "ticket", "missed"]);
    case "soon":
      return lensOf("due", ["usualSlot", "barber", "last", "formula", "conduct"], ["visits", "ltv", "ticket", "missed"]);
    case "winBack":
      return lensOf("lost", ["last", "rhythmBefore", "barber", "usualService", "conduct"], ["ltv", "visits", "ticket", "missed"]);
    default:
      if (completedVisits <= FIRST_VISITS) {
        const facts: PeekFactId[] = completedVisits > 1 ? ["firstVisit", "last", "source", "formula", "conduct"] : ["firstVisit", "source", "formula", "conduct"];
        return lensOf("firstTimer", facts, ["visits", "ticket", "missed", "ltv"]);
      }
      return lensOf("regular", ["last", "barber", "usualSlot", "formula", "conduct"], ["visits", "ltv", "ticket", "missed"]);
  }
}

export function peekLensOf(input: PeekLensInput): PeekLens {
  const lens = pick(input);
  return input.showMoney ? lens : { ...lens, stats: lens.stats.filter((stat) => !MONEY.has(stat)) };
}
