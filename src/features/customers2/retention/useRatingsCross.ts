import * as React from "react";
import { useSatisfactionQuery } from "../satisfaction/satisfactionQueries";
import { barberRatingsOf, clientRatingsOf, type ClientRating } from "./ratingsCross";

export interface RatingsCross {
  clients: ReadonlyMap<string, ClientRating>;
  barbers: ReadonlyMap<string, { average: number; count: number }>;
}

const EMPTY: RatingsCross = { clients: new Map(), barbers: new Map() };

/** Las estrellas de cada cliente y de cada barbero, de Satisfacción; vacío mientras llega (nada se pinta en cero). */
export function useRatingsCross(): RatingsCross & { ready: boolean } {
  const satisfaction = useSatisfactionQuery();
  const data = satisfaction.data;
  const cross = React.useMemo(() => (data ? { clients: clientRatingsOf(data.items), barbers: barberRatingsOf(data.items) } : EMPTY), [data]);
  return { ...cross, ready: data !== undefined };
}
