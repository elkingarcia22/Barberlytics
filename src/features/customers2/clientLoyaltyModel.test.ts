import { describe, expect, test } from "vitest";
import type { CustomerRelationship } from "@/features/customers/relationship";
import { hasHoldings, holdingsOf, loyaltyInsightOf, loyaltyRowsOf } from "./clientLoyaltyModel";
import type { Touch, TouchLogRow, TouchOutcome } from "./touches";

const NOW = new Date(2026, 11, 15, 12);

function row(id: string, kind: Touch["kind"], outcome: TouchOutcome, patch: Partial<Touch> = {}): TouchLogRow {
  const touch: Touch = { id, kind, reason: kind === "campaign" ? null : "birthday", at: "2026-10-01T10:00:00.000Z", action: null, campaignId: null, campaignName: null, couponCode: null, auto: false, channel: "message", ...patch };
  return { touch, outcome, visitId: outcome === "brought" ? `v_${id}` : null };
}

const relationship = (patch: Partial<CustomerRelationship> = {}): CustomerRelationship =>
  ({ membership: null, packages: [], credit: 0, coupons: [], giftCards: [], cards: [], reviews: [], waitlist: [], messages: [], consent: { marketing: null }, ...patch }) as CustomerRelationship;

describe("lo de Fidelización de un cliente", () => {
  test("solo cuenta momentos y campañas: los seguimientos por su ritmo son de Clientes", () => {
    // Arrange
    const rows = [row("a", "followUp", "brought"), row("b", "moment", "none"), row("c", "campaign", "brought")];
    // Act + Assert
    expect(loyaltyRowsOf(rows).map((item) => item.touch.id)).toEqual(["b", "c"]);
  });

  test("lo que mejor le funciona es lo que más lo trajo; lo que aún está en plazo no cuenta", () => {
    // Arrange
    const rows = [
      row("a", "moment", "brought", { action: "gift" }),
      row("b", "moment", "brought", { action: "gift" }),
      row("c", "moment", "none", { action: "discount" }),
      row("d", "campaign", "none"),
      row("e", "campaign", "pending"),
      row("f", "followUp", "brought", { action: "discount" }),
    ];
    // Act
    const insight = loyaltyInsightOf(rows);
    // Assert
    expect(insight).toMatchObject({ verdict: "works", total: 5, decided: 4, brought: 2 });
    expect(insight.best).toMatchObject({ action: "gift", tries: 2, brought: 2 });
    expect(insight.ways.map((way) => [way.key, way.brought, way.tries])).toEqual([
      ["action:gift", 2, 2],
      ["action:discount", 0, 1],
      ["campaign", 0, 1],
    ]);
  });

  test("con menos de dos cerrados todavía no se dice; si nada lo trajo, se dice", () => {
    expect(loyaltyInsightOf([]).verdict).toBe("none");
    expect(loyaltyInsightOf([row("a", "moment", "brought")]).verdict).toBe("early");
    expect(loyaltyInsightOf([row("a", "moment", "none"), row("b", "campaign", "none")]).verdict).toBe("nothing");
  });

  test("lo que tiene deja fuera los paquetes sin sesiones, lo vencido y las tarjetas sin saldo", () => {
    // Arrange
    const data = relationship({
      packages: [
        { id: "p1", name: "4 cortes", service: "Corte", remaining: 2, total: 4, expiresAt: "2027-01-31T00:00:00.000Z" },
        { id: "p2", name: "Viejo", service: "Corte", remaining: 1, total: 4, expiresAt: "2026-01-31T00:00:00.000Z" },
        { id: "p3", name: "Gastado", service: "Corte", remaining: 0, total: 4, expiresAt: "2027-01-31T00:00:00.000Z" },
      ],
      coupons: [
        { code: "VUELVE10", pct: 10, validTo: "2027-01-10T00:00:00.000Z" },
        { code: "VIEJO", pct: 10, validTo: "2026-10-10T00:00:00.000Z" },
      ],
      giftCards: [
        { code: "G1", recipientName: "", initial: 50, balance: 0, createdAt: "2026-01-01T00:00:00.000Z" },
        { code: "G2", recipientName: "", initial: 50, balance: 20, createdAt: "2026-01-01T00:00:00.000Z" },
      ],
    });
    // Act
    const holdings = holdingsOf(data, NOW);
    // Assert
    expect(holdings.packages.map((item) => item.id)).toEqual(["p1"]);
    expect(holdings.coupons.map((item) => item.code)).toEqual(["VUELVE10"]);
    expect(holdings.giftCards.map((item) => item.code)).toEqual(["G2"]);
    expect(hasHoldings(holdings)).toBe(true);
    expect(hasHoldings(holdingsOf(relationship(), NOW))).toBe(false);
  });
});
