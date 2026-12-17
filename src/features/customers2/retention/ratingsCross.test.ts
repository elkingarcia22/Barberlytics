import { describe, expect, test } from "vitest";
import { barberRatingsOf, clientRatingsOf, keepByBandOf, ratedBadly, ratingBandOf } from "./ratingsCross";

const answer = (clientId: string, rating: number, answeredAt: string, barberId: string | null = "b1") => ({ clientId, rating, answeredAt, barberId });

describe("ratingsCross", () => {
  test("cada cliente lleva su promedio y la última que dio, lleguen como lleguen", () => {
    // Arrange
    const items = [answer("c1", 5, "2026-11-01"), answer("c1", 2, "2026-12-01"), answer("c1", 5, "2026-10-01")];
    // Act
    const rating = clientRatingsOf(items).get("c1");
    // Assert
    expect(rating).toEqual({ average: 4, last: 2, count: 3 });
    expect(ratedBadly(rating)).toBe(true);
    expect(ratingBandOf(rating)).toBe("good");
  });

  test("los tramos: bien desde 4, regular desde 3, mal debajo y sin contestar", () => {
    expect(ratingBandOf({ average: 3.5, last: 3, count: 2 })).toBe("fair");
    expect(ratingBandOf({ average: 2.5, last: 2, count: 2 })).toBe("bad");
    expect(ratingBandOf(undefined)).toBe("none");
    expect(ratedBadly(undefined)).toBe(false);
  });

  test("el barbero promedia solo las visitas que atendió", () => {
    const barbers = barberRatingsOf([answer("c1", 5, "a", "b1"), answer("c2", 3, "a", "b1"), answer("c3", 1, "a", null)]);
    expect(barbers.get("b1")).toEqual({ average: 4, count: 2 });
    expect(barbers.size).toBe(1);
  });

  test("qué parte sigue viniendo en cada tramo", () => {
    // Arrange
    const ratings = clientRatingsOf([answer("c1", 5, "a"), answer("c2", 5, "a"), answer("c3", 1, "a")]);
    // Act
    const bands = keepByBandOf(["c1", "c2", "c3", "c4"], ratings, new Set(["c1", "c4"]));
    // Assert
    expect(bands.find((band) => band.id === "good")).toMatchObject({ ids: ["c1", "c2"], active: ["c1"], share: 50 });
    expect(bands.find((band) => band.id === "bad")).toMatchObject({ share: 0 });
    expect(bands.find((band) => band.id === "fair")?.share).toBeNull();
    expect(bands.find((band) => band.id === "none")).toMatchObject({ ids: ["c4"], share: 100 });
  });
});
