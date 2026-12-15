import { describe, expect, it } from "vitest";
import { barberRowsOf, inPeriod, isLow, matchesFilters, matchesView, npsGroupOf, parseFilters, parsePeriod, summaryOf, topThemes } from "./satisfactionModel";
import type { SatisfactionResponse } from "./satisfactionTypes";

const NOW = new Date("2026-12-14T12:00:00");
const DAY_MS = 86_400_000;

function response(overrides: Partial<SatisfactionResponse> = {}): SatisfactionResponse {
  return {
    id: "r1",
    clientId: "cli_1",
    clientName: "Andrés Mora",
    avatarUrl: null,
    phone: "3001234567",
    visitAt: new Date(NOW.getTime() - 3 * DAY_MS).toISOString(),
    answeredAt: new Date(NOW.getTime() - 2 * DAY_MS).toISOString(),
    barberId: "bar_1",
    barberName: "Julián",
    branchId: "br_1",
    service: "Corte",
    total: 40000,
    rating: 5,
    nps: 10,
    comment: "",
    themes: [],
    channel: "whatsapp",
    publicReview: false,
    recovery: null,
    ...overrides,
  };
}

describe("satisfactionModel", () => {
  it("agrupa la recomendación como el NPS: 9-10 promotores, 7-8 neutrales y 0-6 detractores", () => {
    expect([10, 9, 8, 7, 6, 0, null].map(npsGroupOf)).toEqual(["promoter", "promoter", "passive", "passive", "detractor", "detractor", null]);
  });

  it("pide atención con 3 estrellas o menos, o si no nos recomendaría", () => {
    expect(isLow(response({ rating: 3, nps: 9 }))).toBe(true);
    expect(isLow(response({ rating: 5, nps: 4 }))).toBe(true);
    expect(isLow(response({ rating: 4, nps: 8 }))).toBe(false);
  });

  it("calcula el promedio, el CSAT, el NPS y la tasa de respuesta sobre las encuestas enviadas", () => {
    const items = [
      response({ id: "a", rating: 5, nps: 10 }),
      response({ id: "b", rating: 4, nps: 9 }),
      response({ id: "c", rating: 4, nps: 7 }),
      response({ id: "d", rating: 2, nps: 3, recovery: { status: "open", note: null, by: null, at: null } }),
      response({ id: "e", rating: 5, nps: null, publicReview: true }),
    ];
    const summary = summaryOf(items, 10);
    expect(summary.average).toBe(4);
    expect(summary.csat).toBe(80);
    // 2 promotores y 1 detractor de 4 que contestaron: 50 % − 25 %.
    expect(summary.nps).toBe(25);
    expect(summary.responseRate).toBe(50);
    expect(summary.open).toBe(1);
    expect(summary.publicReviews).toBe(1);
    expect(summary.stars).toEqual([0, 1, 0, 2, 2]);
  });

  it("sin respuestas no inventa cifras", () => {
    const summary = summaryOf([], 0);
    expect(summary.average).toBeNull();
    expect(summary.nps).toBeNull();
    expect(summary.responseRate).toBeNull();
  });

  it("separa el plazo actual del anterior", () => {
    const recent = response({ id: "new", answeredAt: new Date(NOW.getTime() - 5 * DAY_MS).toISOString() });
    const older = response({ id: "old", answeredAt: new Date(NOW.getTime() - 40 * DAY_MS).toISOString() });
    expect(inPeriod([recent, older], 30, NOW).map((item) => item.id)).toEqual(["new"]);
    expect(inPeriod([recent, older], 30, NOW, 1).map((item) => item.id)).toEqual(["old"]);
  });

  it("ordena lo que gusta y lo que molesta por cuántas veces se nombra", () => {
    const items = [
      response({ id: "a", themes: [{ id: "result", tone: "good" }, { id: "wait", tone: "bad" }] }),
      response({ id: "b", themes: [{ id: "result", tone: "good" }] }),
      response({ id: "c", themes: [{ id: "wait", tone: "bad" }, { id: "price", tone: "bad" }] }),
    ];
    const top = topThemes(items);
    expect(top.good.map((row) => [row.id, row.good])).toEqual([["result", 2]]);
    expect(top.bad.map((row) => [row.id, row.bad])).toEqual([
      ["wait", 2],
      ["price", 1],
    ]);
  });

  it("resume a cada barbero, del que más respuestas tiene al que menos", () => {
    const rows = barberRowsOf([response({ id: "a", barberId: "b1", barberName: "Ana" }), response({ id: "b", barberId: "b2", barberName: "Beto", rating: 3 }), response({ id: "c", barberId: "b2", barberName: "Beto" })]);
    expect(rows.map((row) => [row.name, row.count, row.average])).toEqual([
      ["Beto", 2, 4],
      ["Ana", 1, 5],
    ]);
  });

  it("filtra por vista, estrellas, barbero y tema desde la URL", () => {
    const open = response({ id: "a", rating: 2, nps: 2, barberId: "b2", themes: [{ id: "wait", tone: "bad" }], recovery: { status: "open", note: null, by: null, at: null } });
    const happy = response({ id: "b" });
    expect([open, happy].filter((item) => matchesView(item, "attention")).map((item) => item.id)).toEqual(["a"]);
    expect([open, happy].filter((item) => matchesView(item, "promoters")).map((item) => item.id)).toEqual(["b"]);
    const filters = parseFilters(new URLSearchParams("estrellas=2&barbero=b2&tema=wait"));
    expect(filters).toEqual({ rating: 2, barber: "b2", theme: "wait" });
    expect([open, happy].filter((item) => matchesFilters(item, filters)).map((item) => item.id)).toEqual(["a"]);
    expect(parseFilters(new URLSearchParams("estrellas=9&tema=otro"))).toEqual({ rating: null, barber: null, theme: null });
  });

  it("acepta solo los plazos conocidos", () => {
    expect(parsePeriod("30")).toBe(30);
    expect(parsePeriod("45")).toBe(90);
    expect(parsePeriod(null)).toBe(90);
  });
});
