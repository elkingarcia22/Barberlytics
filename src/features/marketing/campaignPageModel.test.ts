import { describe, expect, test } from "vitest";
import type { CampaignRecipient } from "./campaigns";
import { bookingDayOf, couponUseOf, cumulativeOf, parseCampaignTab, peopleInStep, replySpeedOf, stagesOf, tabSlugOf, withAlpha } from "./campaignPageModel";

const SEND = "2026-12-01T10:00:00.000Z";

const person = (over: Partial<CampaignRecipient>): CampaignRecipient => ({
  clientId: "c",
  name: "Andrés",
  avatarUrl: null,
  message: "sent",
  failReason: null,
  sentAt: SEND,
  repliedAt: null,
  reply: null,
  bookedAt: null,
  bookings: 0,
  paid: false,
  revenue: 0,
  couponUsed: false,
  due: false,
  stage: "repeat",
  ...over,
});

describe("la página de una campaña", () => {
  test("la pestaña vive en ?vista=: sin nada o con otra cosa son los datos", () => {
    // Assert
    expect(parseCampaignTab(null)).toBe("data");
    expect(parseCampaignTab("otra")).toBe("data");
    expect(parseCampaignTab(tabSlugOf("followUp"))).toBe("followUp");
  });

  test("el día de la reserva cuenta desde el del envío, que es el día 1", () => {
    // Assert
    expect(bookingDayOf({ bookedAt: "2026-12-01T18:00:00.000Z" }, SEND)).toBe(1);
    expect(bookingDayOf({ bookedAt: "2026-12-04T11:00:00.000Z" }, SEND)).toBe(4);
    expect(bookingDayOf({ bookedAt: null }, SEND)).toBeNull();
  });

  test("el acumulado suma día tras día", () => {
    expect(cumulativeOf([{ booked: 1 }, { booked: 0 }, { booked: 2 }])).toEqual([1, 1, 3]);
  });

  test("por etapa solo cuentan a los que les llegó, y las etapas sin nadie no salen", () => {
    // Arrange
    const people = [person({ stage: "vip", bookedAt: SEND }), person({ stage: "vip" }), person({ stage: "new", message: "failed" })];
    // Act
    const rows = stagesOf(people);
    // Assert
    expect(rows).toEqual([{ stage: "vip", delivered: 2, booked: 1, rate: 50 }]);
  });

  test("la rapidez va por tramos desde que le llegó", () => {
    expect(replySpeedOf({ sentAt: SEND, repliedAt: "2026-12-01T10:30:00.000Z" })).toBe("hour");
    expect(replySpeedOf({ sentAt: SEND, repliedAt: "2026-12-01T15:00:00.000Z" })).toBe("sixHours");
    expect(replySpeedOf({ sentAt: SEND, repliedAt: "2026-12-02T08:00:00.000Z" })).toBe("day");
    expect(replySpeedOf({ sentAt: SEND, repliedAt: "2026-12-03T08:00:00.000Z" })).toBe("later");
    expect(replySpeedOf({ sentAt: SEND, repliedAt: null })).toBeNull();
  });

  test("el cupón: de los que reservaron, cuántos lo usaron y lo que dejó cada lado", () => {
    // Arrange
    const people = [
      person({ bookedAt: SEND, couponUsed: true, paid: true, revenue: 40 }),
      person({ bookedAt: SEND, couponUsed: true, paid: true, revenue: 60 }),
      person({ bookedAt: SEND, paid: true, revenue: 70 }),
      person({}),
    ];
    // Act
    const use = couponUseOf(people);
    // Assert
    expect(use).toEqual({ booked: 3, used: 2, rate: 67, ticketWith: 50, ticketWithout: 70 });
  });

  test("detrás de cada paso del embudo están sus personas", () => {
    // Arrange
    const people = [person({ repliedAt: SEND, bookedAt: SEND, paid: true }), person({ repliedAt: SEND }), person({ message: "failed" })];
    // Assert
    expect(peopleInStep(people, "chosen")).toHaveLength(3);
    expect(peopleInStep(people, "delivered")).toHaveLength(2);
    expect(peopleInStep(people, "replied")).toHaveLength(2);
    expect(peopleInStep(people, "paid")).toHaveLength(1);
  });

  test("el dorado se apaga con transparencia y no cambia lo que no es HEX", () => {
    expect(withAlpha("#c9a24a", 0.5)).toBe("#c9a24a80");
    expect(withAlpha("var(--color-brand)", 0.5)).toBe("var(--color-brand)");
  });
});
