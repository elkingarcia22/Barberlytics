import { describe, expect, test } from "vitest";
import type { MomentImpact } from "@/features/customers2/touches";
import { liftOfMoment, loyaltyMomentsOf, verdictOf } from "./momentsModel";

const impact = (patch: Partial<MomentImpact> = {}): MomentImpact => ({ reason: "birthday", days: 30, sent: 20, measuring: 0, met: 12, measured: 20, heldOut: 10, heldOutMeasured: 10, heldOutMet: 3, revenue: 300, actions: [], ...patch });

describe("Fidelización › Momentos", () => {
  test("ayuda si los que recibieron el mensaje cumplen 5 puntos más que los apartados", () => {
    // Act + Assert
    expect(liftOfMoment(impact())).toBe(30);
    expect(verdictOf(impact())).toBe("helps");
    expect(verdictOf(impact({ heldOutMet: 6 }))).toBe("same");
    expect(verdictOf(impact({ heldOutMet: 8 }))).toBe("worse");
  });

  test("sin envíos, midiendo o con pocos apartados no se compara", () => {
    // Act + Assert
    expect(verdictOf(impact({ sent: 0, measured: 0, met: 0 }))).toBe("none");
    expect(verdictOf(impact({ measured: 0, met: 0, measuring: 20 }))).toBe("measuring");
    expect(verdictOf(impact({ heldOutMeasured: 3, heldOutMet: 1 }))).toBe("fewHeld");
    expect(liftOfMoment(impact({ heldOutMeasured: 3 }))).toBeNull();
  });

  test("los momentos de fidelidad van en su orden y sin «Falla seguido», que es del seguimiento", () => {
    // Act
    const shown = loyaltyMomentsOf([impact({ reason: "expiring" }), impact({ reason: "unreliable" }), impact({ reason: "birthday" }), impact({ reason: "firstThanks" })]);
    // Assert
    expect(shown.map((item) => item.reason)).toEqual(["birthday", "firstThanks", "expiring"]);
  });
});
