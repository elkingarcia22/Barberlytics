import { describe, expect, test } from "vitest";
import { complaintOf } from "./useSatisfactionLine";
import type { SatisfactionResponse } from "./satisfactionTypes";

function response(overrides: Partial<SatisfactionResponse>): SatisfactionResponse {
  return {
    id: "r1",
    clientId: "cli_1",
    clientName: "Andrés Mora",
    avatarUrl: null,
    phone: "3001234567",
    visitAt: "2026-12-01T15:00:00.000Z",
    answeredAt: "2026-12-02T15:00:00.000Z",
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

const recovery = (status: "open" | "contacted" | "resolved") => ({ status, note: null, by: null, at: null });

describe("la queja sin resolver de un cliente", () => {
  test("es la mala más reciente que nadie cerró, sin contactar o ya contactada", () => {
    // Arrange
    const old = response({ id: "old", rating: 1, answeredAt: "2026-10-01T15:00:00.000Z", recovery: recovery("open") });
    const recent = response({ id: "recent", rating: 2, answeredAt: "2026-11-20T15:00:00.000Z", comment: "Me hicieron esperar", themes: [{ id: "wait", tone: "bad" }], recovery: recovery("contacted") });
    const good = response({ id: "good", answeredAt: "2026-12-05T15:00:00.000Z" });
    // Act
    const complaint = complaintOf([old, good, recent]);
    // Assert
    expect(complaint).toMatchObject({ responseId: "recent", rating: 2, status: "contacted", theme: "wait", comment: "Me hicieron esperar" });
  });

  test("sin malas abiertas, o con todas resueltas, no hay queja", () => {
    expect(complaintOf([response({ id: "good" })])).toBeNull();
    expect(complaintOf([response({ id: "done", rating: 2, recovery: recovery("resolved") })])).toBeNull();
    expect(complaintOf([])).toBeNull();
  });
});
