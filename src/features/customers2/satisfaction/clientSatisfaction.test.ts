import { describe, expect, test } from "vitest";
import { breakdownOf, byBarber, clientRowsOf, matchesClientView, sortClientRows, trendOf, weightedAverageOf, weightOf, DEFAULT_CLIENT_SORT } from "./clientSatisfaction";
import type { SatisfactionResponse } from "./satisfactionTypes";

const NOW = new Date("2026-12-15T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

let next = 0;
function response(changes: Partial<SatisfactionResponse>): SatisfactionResponse {
  next += 1;
  return {
    id: `r${next}`,
    clientId: "c1",
    clientName: "Andrés",
    avatarUrl: null,
    phone: "",
    visitAt: daysAgo(1),
    answeredAt: daysAgo(1),
    barberId: "b1",
    barberName: "Julián",
    branchId: "ma",
    service: "Corte",
    total: 30,
    rating: 5,
    nps: null,
    comment: "",
    themes: [],
    channel: "whatsapp",
    publicReview: false,
    recovery: null,
    ...changes,
  };
}

describe("satisfacción por cliente", () => {
  test("una calificación de hace tres meses pesa la mitad que la de hoy", () => {
    expect(weightOf(daysAgo(0), NOW)).toBeCloseTo(1);
    expect(weightOf(daysAgo(90), NOW)).toBeCloseTo(0.5);
    // 5 hoy y 1 hace 90 días: (5·1 + 1·0.5) / 1.5 ≈ 3.7, por encima del promedio simple (3).
    expect(weightedAverageOf([response({ rating: 5, answeredAt: daysAgo(0) }), response({ rating: 1, answeredAt: daysAgo(90) })], NOW)).toBe(3.7);
    expect(weightedAverageOf([], NOW)).toBeNull();
  });

  test("la tendencia compara las últimas con las anteriores", () => {
    const rising = [2, 2, 3, 5, 5].map((rating, index) => response({ rating, answeredAt: daysAgo(50 - index * 10) }));
    expect(trendOf(rising)).toEqual({ trend: "up", delta: 2.3 });
    const falling = [5, 5, 4, 2].map((rating, index) => response({ rating, answeredAt: daysAgo(40 - index * 10) }));
    expect(trendOf(falling).trend).toBe("down");
    expect(trendOf([response({ rating: 4 }), response({ rating: 4 })]).trend).toBe("steady");
    expect(trendOf([response({})])).toEqual({ trend: "single", delta: null });
  });

  test("junta por cliente, con su desglose por barbero, lo pendiente y la vista de los que van a peor", () => {
    const items = [
      response({ clientId: "c1", rating: 5, answeredAt: daysAgo(60), barberId: "b1", barberName: "Julián" }),
      response({ clientId: "c1", rating: 2, answeredAt: daysAgo(2), barberId: "b2", barberName: "Sara", recovery: { status: "open", note: null, by: null, at: null } }),
      response({ clientId: "c2", clientName: "Bruno", rating: 4, answeredAt: daysAgo(5) }),
    ];
    const rows = clientRowsOf(items, NOW);
    const andres = rows.find((row) => row.clientId === "c1")!;
    expect(andres).toMatchObject({ count: 2, average: 3.5, trend: "down", open: 1, low: 1, barbers: 2 });
    expect(andres.last.rating).toBe(2);
    expect(breakdownOf(andres.responses, byBarber).map((row) => [row.label, row.average])).toEqual([["Sara", 2], ["Julián", 5]]);
    expect(rows.filter((row) => matchesClientView(row, "declining")).map((row) => row.clientId)).toEqual(["c1"]);
    expect(rows.filter((row) => matchesClientView(row, "repeat")).map((row) => row.clientId)).toEqual(["c1"]);
    // Por defecto, el peor ponderado primero.
    expect(sortClientRows(rows, DEFAULT_CLIENT_SORT)[0].clientId).toBe("c1");
  });
});
