import { describe, expect, test } from "vitest";
import { broughtByOf, momentImpactOf, momentOutcomeOf, promoAnswerOf, touchLogOf, type AttributableVisit, type Touch } from "./touches";

const touch = (id: string, at: string, patch: Partial<Touch> = {}): Touch => ({ id, kind: "followUp", reason: "late", at, action: "reminder", campaignId: null, campaignName: null, couponCode: null, auto: false, channel: "message", ...patch });
const visit = (id: string, bookedAt: string, patch: Partial<AttributableVisit> = {}): AttributableVisit => ({ id, start: bookedAt, status: "completed", walkIn: false, bookedAt, ...patch });

describe("qué trajo cada visita", () => {
  test("la reservada en los 14 días es del último toque antes de reservar; fuera de la ventana no es de nadie", () => {
    // Arrange
    const touches = [touch("a", "2026-03-01T10:00:00Z"), touch("b", "2026-03-05T10:00:00Z", { kind: "campaign", campaignId: "c1", campaignName: "Te extrañamos" })];
    const visits = [visit("v1", "2026-03-06T10:00:00Z"), visit("v2", "2026-04-30T10:00:00Z")];
    // Act
    const brought = broughtByOf(visits, touches);
    // Assert
    expect(brought.get("v1")?.id).toBe("b");
    expect(brought.has("v2")).toBe(false);
  });

  test("un toque trae solo la primera visita; las canceladas no cuentan; sin cita vale la hora de llegada", () => {
    // Arrange
    const touches = [touch("a", "2026-03-01T10:00:00Z")];
    const visits = [visit("cancelled", "2026-03-02T10:00:00Z", { status: "cancelled" }), visit("walk", "2026-02-20T10:00:00Z", { walkIn: true, start: "2026-03-03T10:00:00Z" }), visit("later", "2026-03-04T10:00:00Z")];
    // Act
    const brought = broughtByOf(visits, touches);
    // Assert
    expect([...brought.keys()]).toEqual(["walk"]);
  });
});

describe("la meta de cada momento", () => {
  const now = new Date("2026-06-01T12:00:00Z");

  test("cumpleaños: cumple si viene en 30 días; mientras no pasen, se está midiendo", () => {
    // Arrange
    const came = [{ start: "2026-05-10T10:00:00Z", status: "completed" as const, total: 30 }];
    // Act + Assert
    expect(momentOutcomeOf("birthday", "2026-05-01T10:00:00Z", came, now)).toEqual({ outcome: "met", revenue: 30 });
    expect(momentOutcomeOf("birthday", "2026-05-20T10:00:00Z", [], now).outcome).toBe("measuring");
    expect(momentOutcomeOf("birthday", "2026-03-01T10:00:00Z", came, now).outcome).toBe("missed");
  });

  test("incumplido: una falta en los 90 días lo tumba; sin faltas y con una visita, cumple", () => {
    // Arrange
    const visits = [{ start: "2026-01-20T10:00:00Z", status: "completed" as const, total: 30 }, { start: "2026-02-10T10:00:00Z", status: "noShow" as const, total: 0 }];
    // Act + Assert
    expect(momentOutcomeOf("unreliable", "2026-01-10T10:00:00Z", visits, now).outcome).toBe("missed");
    expect(momentOutcomeOf("unreliable", "2026-01-10T10:00:00Z", visits.slice(0, 1), now).outcome).toBe("met");
  });

  test("lo que dejó un momento separa a los que se les escribió de los apartados y cuenta por acción", () => {
    // Arrange
    const visitsOf = (clientId: string) => (clientId === "c1" || clientId === "c3" ? [{ start: "2026-03-10T10:00:00Z", status: "completed" as const, total: 40 }] : []);
    const touches = [
      { clientId: "c1", reason: "birthday" as const, at: "2026-03-01T10:00:00Z", heldOut: false, action: "gift" as const },
      { clientId: "c2", reason: "birthday" as const, at: "2026-03-01T10:00:00Z", heldOut: false, action: "discount" as const },
      { clientId: "c3", reason: "birthday" as const, at: "2026-03-01T10:00:00Z", heldOut: true, action: null },
    ];
    // Act
    const birthday = momentImpactOf(touches, visitsOf, now).find((item) => item.reason === "birthday")!;
    // Assert
    expect(birthday).toMatchObject({ sent: 2, measured: 2, met: 1, heldOut: 1, heldOutMeasured: 1, heldOutMet: 1, revenue: 40 });
    expect(birthday.actions).toEqual(expect.arrayContaining([{ action: "gift", measured: 1, met: 1 }, { action: "discount", measured: 1, met: 0 }]));
  });
});

describe("lo que le mandamos y lo que hizo", () => {
  const now = new Date("2026-06-30T12:00:00Z");
  const promo = (id: string, at: string, kind: Touch["kind"] = "campaign") => touch(id, at, { kind, reason: null, action: null });

  test("cada toque dice si lo trajo, si aún está en plazo o si no vino", () => {
    // Arrange
    const touches = [promo("a", "2026-05-01T10:00:00Z"), promo("b", "2026-06-01T10:00:00Z", "moment"), promo("c", "2026-06-25T10:00:00Z")];
    // Act
    const log = touchLogOf([visit("v1", "2026-05-05T10:00:00Z")], touches, now);
    // Assert
    expect(log.rows.map((row) => [row.touch.id, row.outcome, row.visitId])).toEqual([
      ["c", "pending", null],
      ["b", "none", null],
      ["a", "brought", "v1"],
    ]);
    expect(log).toMatchObject({ decided: 2, brought: 1, byKind: { campaign: { sent: 2, brought: 1 }, moment: { sent: 1, brought: 0 } } });
  });

  test("responde si alguna promoción lo trajo; no responde con dos o más sin respuesta", () => {
    // Act + Assert
    expect(promoAnswerOf(null)).toBeNull();
    expect(promoAnswerOf({ sent: 1, brought: 0 })).toBeNull();
    expect(promoAnswerOf({ sent: 2, brought: 0 })).toBe("ignores");
    expect(promoAnswerOf({ sent: 3, brought: 1 })).toBe("responds");
  });
});
