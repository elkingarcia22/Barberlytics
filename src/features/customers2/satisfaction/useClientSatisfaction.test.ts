import { describe, expect, test } from "vitest";
import type { SatisfactionResponse } from "./satisfactionTypes";
import { mentionsOf } from "./useClientSatisfaction";

const response = (id: string, themes: SatisfactionResponse["themes"]): SatisfactionResponse => ({
  id,
  clientId: "cli_1",
  clientName: "Andrés",
  avatarUrl: null,
  phone: "",
  visitAt: "2026-12-01T15:00:00Z",
  answeredAt: "2026-12-01T18:00:00Z",
  barberId: "bar_1",
  barberName: "Valeria",
  branchId: "br_1",
  service: "Corte",
  total: 40_000,
  rating: 4,
  nps: null,
  comment: "",
  themes,
  channel: "whatsapp",
  publicReview: false,
  recovery: null,
});

describe("mentionsOf", () => {
  test("cuenta por tema lo que le gusta y le molesta, primero lo que más le molesta y sin los temas que no menciona", () => {
    // Arrange
    const items = [
      response("a", [{ id: "result", tone: "good" }, { id: "wait", tone: "bad" }]),
      response("b", [{ id: "result", tone: "good" }]),
      response("c", [{ id: "wait", tone: "bad" }, { id: "price", tone: "good" }]),
    ];
    // Act
    const rows = mentionsOf(items);
    // Assert
    expect(rows.map((row) => row.id)).toEqual(["wait", "result", "price"]);
    expect(rows[0]).toMatchObject({ good: 0, bad: 2 });
    expect(rows[0]?.responses.map((item) => item.id)).toEqual(["a", "c"]);
    expect(rows[1]).toMatchObject({ good: 2, bad: 0 });
  });
});
