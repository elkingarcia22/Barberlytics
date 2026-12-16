import { describe, expect, test } from "vitest";
import type { Campaign, CampaignInsights } from "@/features/marketing/campaigns";
import { rankedCampaignsOf, stagesWithPeopleOf } from "./campaignsSummaryModel";

const campaign = (id: string, phase: Campaign["phase"], sent: number, booked: number, sendAt = "2026-11-01T10:00:00.000Z") => ({ id, phase, sendAt, results: { sent, bookedClients: booked } }) as unknown as Campaign;

describe("las campañas en Métricas", () => {
  test("ordena las que ya salieron por reservas por mensaje y deja fuera las programadas y las que no llegaron", () => {
    // Arrange
    const items = [campaign("a", "finished", 100, 10), campaign("b", "running", 50, 10), campaign("c", "scheduled", 0, 0), campaign("d", "finished", 0, 0), campaign("e", "cancelled", 30, 9)];
    // Act + Assert
    expect(rankedCampaignsOf(items).map((item) => item.id)).toEqual(["b", "a"]);
  });

  test("a igual tasa va primero la más reciente", () => {
    const items = [campaign("old", "finished", 10, 2, "2026-09-01T10:00:00.000Z"), campaign("new", "finished", 10, 2, "2026-11-01T10:00:00.000Z")];
    expect(rankedCampaignsOf(items).map((item) => item.id)).toEqual(["new", "old"]);
  });

  test("solo cuenta las etapas a las que les llegó algo", () => {
    const insights = { byStage: [{ stage: "new", delivered: 0, booked: 0, extra: 0 }, { stage: "vip", delivered: 8, booked: 2, extra: 1 }] } as CampaignInsights;
    expect(stagesWithPeopleOf(insights).map((row) => row.stage)).toEqual(["vip"]);
  });
});
