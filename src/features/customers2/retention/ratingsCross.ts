import type { SatisfactionResponse } from "../satisfaction/satisfactionTypes";
import { LEVEL_FAIR, LEVEL_GOOD } from "../satisfaction/clientLabels";

/**
 * Lo que opinan los clientes cruzado con si vuelven (Métricas de Clientes): las estrellas de cada uno y de cada
 * barbero, sacadas de las respuestas de Satisfacción (los últimos 180 días). Sin React.
 */

/** Hasta cuántas estrellas una calificación es mala: la misma regla que pide atención en Satisfacción. */
export const BAD_RATING_MAX = 3;

export interface ClientRating {
  /** El promedio de sus respuestas. */
  average: number;
  /** La última que dio. */
  last: number;
  count: number;
}

export type RatingBand = "good" | "fair" | "bad" | "none";
export const RATING_BANDS: readonly RatingBand[] = ["good", "fair", "bad", "none"];

type Response = Pick<SatisfactionResponse, "clientId" | "barberId" | "rating" | "answeredAt">;

const average = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Las estrellas de cada cliente: su promedio y la última, sin importar en qué orden lleguen las respuestas. */
export function clientRatingsOf(items: readonly Response[]): ReadonlyMap<string, ClientRating> {
  const byClient = new Map<string, Response[]>();
  for (const item of items) byClient.set(item.clientId, [...(byClient.get(item.clientId) ?? []), item]);
  return new Map(
    [...byClient].map(([id, list]) => {
      const latest = list.reduce((a, b) => (b.answeredAt > a.answeredAt ? b : a));
      return [id, { average: average(list.map((item) => item.rating)), last: latest.rating, count: list.length }];
    }),
  );
}

/** El promedio de estrellas de cada barbero en las visitas que atendió. */
export function barberRatingsOf(items: readonly Response[]): ReadonlyMap<string, { average: number; count: number }> {
  const byBarber = new Map<string, number[]>();
  for (const item of items) if (item.barberId) byBarber.set(item.barberId, [...(byBarber.get(item.barberId) ?? []), item.rating]);
  return new Map([...byBarber].map(([id, ratings]) => [id, { average: average(ratings), count: ratings.length }]));
}

/** Bien (4 o más en promedio), regular (3 a 4), mal (menos de 3) o sin contestar. */
export function ratingBandOf(rating: ClientRating | undefined): RatingBand {
  if (!rating) return "none";
  if (rating.average >= LEVEL_GOOD) return "good";
  return rating.average >= LEVEL_FAIR ? "fair" : "bad";
}

/** Su última calificación fue mala: lo que más pesa si además se está alejando. */
export const ratedBadly = (rating: ClientRating | undefined): boolean => rating !== undefined && rating.last <= BAD_RATING_MAX;

export interface BandKeep {
  id: RatingBand;
  ids: string[];
  /** Los que siguen viniendo. */
  active: string[];
  /** Qué parte sigue viniendo, 0–100; `null` sin nadie. */
  share: number | null;
}

/** Por cada tramo de calificación, cuántos hay y qué parte sigue viniendo. */
export function keepByBandOf(clients: readonly string[], ratings: ReadonlyMap<string, ClientRating>, active: ReadonlySet<string>): BandKeep[] {
  return RATING_BANDS.map((band) => {
    const ids = clients.filter((id) => ratingBandOf(ratings.get(id)) === band);
    const kept = ids.filter((id) => active.has(id));
    return { id: band, ids, active: kept, share: ids.length === 0 ? null : Math.round((kept.length / ids.length) * 1000) / 10 };
  });
}
