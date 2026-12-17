import { describe, expect, it } from "vitest";
import { NO_SATISFACTION_FILTERS, barberRowsOf, inPeriod, isLow, matchesFilters, matchesView, nextSort, npsGroupOf, parseFilters, parseSort, sortResponses, summaryOf, topThemes, writeFilters } from "./satisfactionModel";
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

describe("cruce con Clientes: etapa y ritmo del cliente", () => {
  it("filtra por la etapa y el ritmo de hoy, y los lleva en la URL", () => {
    const vip = response({ id: "a", client: { stage: "vip", condition: "slipping" } });
    const fresh = response({ id: "b", client: { stage: "new", condition: null } });
    const unknown = response({ id: "c" });
    const filters = parseFilters(new URLSearchParams("etapa=vip&ritmo=slipping"));
    expect(filters).toMatchObject({ stage: "vip", condition: "slipping" });
    expect([vip, fresh, unknown].filter((item) => matchesFilters(item, filters)).map((item) => item.id)).toEqual(["a"]);
    expect(writeFilters(new URLSearchParams(), { ...NO_SATISFACTION_FILTERS, stage: "new" }).get("etapa")).toBe("new");
  });
});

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
    expect(filters).toEqual({ ...NO_SATISFACTION_FILTERS, rating: 2, barber: "b2", theme: "wait" });
    expect([open, happy].filter((item) => matchesFilters(item, filters)).map((item) => item.id)).toEqual(["a"]);
    expect(parseFilters(new URLSearchParams("estrellas=9&tema=otro"))).toEqual(NO_SATISFACTION_FILTERS);
  });

  it("los filtros van y vuelven de la URL sin tocar la vista; un periodo al revés se ignora", () => {
    const params = writeFilters(new URLSearchParams("vista=attention"), { ...NO_SATISFACTION_FILTERS, from: "2026-11-01", to: "2026-11-30", services: ["Fade", "Barba"], google: true, comment: "with", status: "overdue" });
    expect(params.get("vista")).toBe("attention");
    expect(parseFilters(params)).toEqual({ ...NO_SATISFACTION_FILTERS, from: "2026-11-01", to: "2026-11-30", services: ["Fade", "Barba"], google: true, comment: "with", status: "overdue" });
    expect(parseFilters(new URLSearchParams("desde=2026-12-01&hasta=2026-11-01"))).toMatchObject({ from: null, to: null });
  });

  it("filtra por periodo, servicio, comentario y seguimiento", () => {
    const now = new Date(2026, 11, 15, 12);
    const overdue = response({ id: "a", rating: 2, nps: 2, service: "Fade", comment: "", answeredAt: new Date(2026, 11, 1, 10).toISOString(), recovery: { status: "open", note: null, by: null, at: null } });
    const happy = response({ id: "b", service: "Barba", comment: "Muy bien", answeredAt: new Date(2026, 10, 20, 10).toISOString() });
    const ids = (filters: Partial<typeof NO_SATISFACTION_FILTERS>) => [overdue, happy].filter((item) => matchesFilters(item, { ...NO_SATISFACTION_FILTERS, ...filters }, 24, now)).map((item) => item.id);
    expect(ids({ from: "2026-12-01" })).toEqual(["a"]);
    expect(ids({ to: "2026-11-30" })).toEqual(["b"]);
    expect(ids({ services: ["Barba"] })).toEqual(["b"]);
    expect(ids({ comment: "without" })).toEqual(["a"]);
    expect(ids({ status: "overdue" })).toEqual(["a"]);
    expect(ids({ status: "none" })).toEqual(["b"]);
  });

  it("cada columna ordena; por defecto, de las peores a las mejores, y lo vacío siempre al final", () => {
    const now = new Date(2026, 11, 15, 12);
    const at = (day: number) => new Date(2026, 11, day, 10).toISOString();
    const items = [response({ id: "a", clientName: "Bruno", rating: 3, nps: null, comment: "", answeredAt: at(1) }), response({ id: "b", clientName: "Andrés", rating: 5, nps: 10, comment: "Excelente corte", answeredAt: at(10) }), response({ id: "c", clientName: "Carlos", rating: 4, nps: 7, comment: "Bien", answeredAt: at(5) })];
    const ids = (sort: Parameters<typeof sortResponses>[1]) => sortResponses(items, sort, 24, now).map((item) => item.id);
    expect(ids(parseSort(new URLSearchParams()))).toEqual(["a", "c", "b"]);
    expect(ids(undefined)).toEqual(["a", "c", "b"]);
    expect(ids(nextSort(null, "client"))).toEqual(["b", "a", "c"]);
    // Desde el orden por defecto (estrellas de menos a más), un clic en Estrellas lo invierte.
    expect(ids(nextSort(parseSort(new URLSearchParams()), "rating"))).toEqual(["b", "c", "a"]);
    expect(ids({ key: "nps", dir: "asc" })).toEqual(["c", "b", "a"]);
    expect(ids(nextSort(null, "comment"))).toEqual(["b", "c", "a"]);
    expect(parseSort(new URLSearchParams("orden=rating"))).toEqual({ key: "rating", dir: "desc" });
    expect(parseSort(new URLSearchParams("orden=otra"))).toEqual({ key: "rating", dir: "asc" });
  });

  it("entre las mismas estrellas, primero la que menos recomienda", () => {
    const now = new Date(2026, 11, 15, 12);
    const items = [response({ id: "a", rating: 2, nps: 6 }), response({ id: "b", rating: 2, nps: 0 }), response({ id: "c", rating: 1, nps: 8 })];
    expect(sortResponses(items, undefined, 24, now).map((item) => item.id)).toEqual(["c", "b", "a"]);
  });
});
