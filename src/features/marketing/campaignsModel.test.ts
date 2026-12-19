import { describe, expect, test } from "vitest";
import { EMPTY_FILTERS } from "@/features/customers/groupFilter";
import type { Campaign, CampaignRecipient } from "./campaigns";
import { funnelOf, liftOf, notBookedOf, overviewOf, parseView, personResultOf, rhythmSplitOf, sortCampaigns } from "./campaignsModel";

const results = (patch: Partial<Campaign["results"]> = {}): Campaign["results"] => ({ sent: 0, scheduled: 0, failed: 0, cancelled: 0, replied: 0, bookedClients: 0, bookings: 0, paidClients: 0, revenue: 0, couponUses: 0, dueClients: 0, extraClients: 0, cost: 0, roi: null, open: false, ...patch });

const campaign = (id: string, phase: Campaign["phase"], sendAt: string, patch: Partial<Campaign["results"]> = {}): Campaign => ({
  id,
  name: id,
  groupId: null,
  filters: { ...EMPTY_FILTERS, stage: null, condition: null, relationship: null, barber: null, reason: null, wonBack: null, restriction: null, branch: null, promo: null, experience: null, moment: null, conditions: null },
  body: "Hola",
  couponCode: null,
  createdAt: sendAt,
  by: "Carolina",
  sendAt,
  recipients: 10,
  excluded: { noConsent: 2, noPhone: 1, promoCap: 0, blocked: 0, complaint: 0, followUp: 0 },
  estimatedCost: 1,
  status: phase === "cancelled" ? "cancelled" : "scheduled",
  phase,
  windowDay: 0,
  results: results(patch),
});

const person = (patch: Partial<CampaignRecipient>): CampaignRecipient => ({ clientId: "c", name: "Ana", avatarUrl: null, message: "sent", failReason: null, sentAt: null, repliedAt: null, reply: null, bookedAt: null, bookings: 0, paid: false, revenue: 0, couponUsed: false, due: false, stage: "repeat", ...patch });

describe("pestaña Campañas", () => {
  test("las cifras de arriba solo cuentan lo que ya salió y nombran la que más reservas trajo por mensaje", () => {
    // Arrange
    const items = [
      campaign("buena", "finished", "2026-11-01", { sent: 10, bookedClients: 4, paidClients: 3, revenue: 120, cost: 1 }),
      campaign("floja", "running", "2026-12-01", { sent: 20, bookedClients: 2, paidClients: 1, revenue: 40, cost: 1 }),
      campaign("programada", "scheduled", "2026-12-20", { scheduled: 30, cost: 1 }),
    ];
    // Act
    const overview = overviewOf(items);
    // Assert
    expect(overview).toMatchObject({ counted: 2, sent: 30, booked: 6, paid: 4, revenue: 160, cost: 2, roi: 80, best: { name: "buena", rate: 40 } });
  });

  test("el embudo empieza por todos los elegidos, también los que no podían recibirla", () => {
    // Act
    const steps = funnelOf(campaign("x", "finished", "2026-11-01", { sent: 9, replied: 4, bookedClients: 3, paidClients: 2 }));
    // Assert
    expect(steps.map((step) => [step.id, step.value, step.of])).toEqual([
      ["chosen", 13, 13],
      ["delivered", 9, 13],
      ["replied", 4, 9],
      ["booked", 3, 9],
      ["paid", 2, 3],
    ]);
  });

  test("a cada persona le toca su mejor resultado y repetir va a los que les llegó y no reservaron", () => {
    // Arrange
    const people = [person({ clientId: "a", bookedAt: "x", paid: true }), person({ clientId: "b", repliedAt: "x" }), person({ clientId: "c" }), person({ clientId: "d", message: "failed" }), person({ clientId: "e", bookedAt: "x" })];
    // Act + Assert
    expect(people.map(personResultOf)).toEqual(["paid", "replied", "noReply", "failed", "booked"]);
    expect(notBookedOf({ people })).toEqual(["b", "c"]);
  });

  test("lo programado va primero y una vista desconocida es «todas»", () => {
    // Act
    const sorted = sortCampaigns([campaign("vieja", "finished", "2026-10-01"), campaign("prog", "scheduled", "2026-12-20"), campaign("midiendo", "running", "2026-12-05")]);
    // Assert
    expect(sorted.map((item) => item.id)).toEqual(["prog", "midiendo", "vieja"]);
    expect(parseView("nada")).toBe("all");
    expect(parseView("running")).toBe("running");
  });

  test("«de más»: separa a quienes les tocaba volver de quienes no, solo entre los que les llegó", () => {
    // Arrange
    const people = [person({ due: true, bookedAt: "x" }), person({ due: true }), person({ due: false, bookedAt: "x" }), person({ due: false, bookedAt: "x" }), person({ due: false }), person({ due: false, message: "failed" })];
    // Act
    const split = rhythmSplitOf(people);
    // Assert
    expect(split).toEqual({ due: { delivered: 2, booked: 1 }, notDue: { delivered: 3, booked: 2 } });
  });

  test("con pocas personas no se compara: la diferencia solo sale con la muestra mínima de cada lado", () => {
    // Act + Assert
    expect(liftOf({ delivered: 10, booked: 5 }, { delivered: 40, booked: 4 })).toBeNull();
    expect(liftOf({ delivered: 20, booked: 6 }, { delivered: 40, booked: 4 })).toBe(20);
  });
});
