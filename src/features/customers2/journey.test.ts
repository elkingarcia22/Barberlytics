import { describe, expect, it } from "vitest";
import type { EngineVisit } from "@/features/customers/engine";
import { forecastOf, gapsOf, journeyOf, lastBarberVisits, predictabilityOf, requestStreakOf, spendByMonth } from "./journey";

const NOW = new Date("2026-11-17T12:00:00");
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();

function visit(days: number, barber = "b1", overrides: Partial<EngineVisit> = {}): EngineVisit {
  return { start: daysAgo(days), status: "completed", preference: "requested", requestedBarberId: barber, barberId: barber, walkIn: false, ...overrides };
}

const kinds = (visits: readonly EngineVisit[]) => journeyOf(visits, NOW).map((event) => event.kind);

describe("journeyOf", () => {
  it("cuenta la historia en orden: primera vez, etapas, ritmo y el barbero que se lo ganó", () => {
    // Arrange: cada 21 días con el mismo barbero, la última hace 10
    const visits = [visit(94), visit(73), visit(52), visit(31), visit(10)];
    // Act
    const events = journeyOf(visits, NOW);
    // Assert
    expect(events.map((event) => event.kind)).toEqual(["firstVisit", "stage", "stage", "rhythm", "earned", "today"]);
    expect(events.find((event) => event.kind === "rhythm")?.days).toBe(21);
    expect(events.find((event) => event.kind === "earned")).toMatchObject({ barberId: "b1", visit: 3 });
    expect(events.at(-1)).toMatchObject({ kind: "today", condition: "onRhythm", days: 10 });
  });

  it("marca cuándo se perdió y cuándo volvió", () => {
    // Arrange: ritmo de 20 días y luego 100 sin venir
    const visits = [visit(200), visit(180), visit(160), visit(140), visit(40)];
    // Act
    const events = journeyOf(visits, NOW);
    // Assert
    const lost = events.find((event) => event.kind === "lost");
    expect(lost?.days).toBe(100);
    expect(events.find((event) => event.kind === "cameBack")).toMatchObject({ visit: 5, days: 100 });
    expect(events.findIndex((event) => event.kind === "lost")).toBeLessThan(events.findIndex((event) => event.kind === "cameBack"));
  });

  it("incluye cancelaciones, inasistencias y la próxima cita al final", () => {
    // Arrange
    const visits = [visit(60), visit(45, "b1", { status: "noShow" }), visit(30, "b1", { status: "cancelled" }), visit(20), visit(-4, "b2", { status: "booked" })];
    // Act / Assert
    expect(kinds(visits)).toEqual(["firstVisit", "noShow", "cancelled", "stage", "today", "booked"]);
  });

  it("sin visitas no hay recorrido", () => {
    expect(journeyOf([], NOW)).toEqual([]);
  });
});

describe("gapsOf y predictabilityOf", () => {
  it("mide los días entre visitas y es regular si casi no varían", () => {
    // Arrange
    const visits = [visit(90), visit(69), visit(47), visit(27), visit(5)];
    // Act / Assert
    expect(gapsOf(visits).map((gap) => gap.days)).toEqual([21, 22, 20, 22]);
    expect(predictabilityOf(visits)).toBe("steady");
  });

  it("es variable si los intervalos saltan, y no se sabe con pocos", () => {
    expect(predictabilityOf([visit(200), visit(190), visit(100), visit(80), visit(5)])).toBe("variable");
    expect(predictabilityOf([visit(40), visit(20)])).toBe("unknown");
  });
});

describe("forecastOf", () => {
  it("con ritmo, dice cuándo se le espera, cuándo se atrasa o se pierde y cuándo llegaría a VIP", () => {
    // Arrange: ritmo de 21, última hace 10, 5 visitas (le falta 1 para VIP)
    const visits = [visit(94), visit(73), visit(52), visit(31), visit(10)];
    // Act
    const forecast = forecastOf(visits, NOW);
    // Assert
    expect(forecast.expectedAt).toBe(daysAgo(10 - 21));
    expect(forecast.marks.map((mark) => mark.kind)).toEqual(["due", "late", "slipping", "lost"]);
    expect(forecast.nextStage).toMatchObject({ stage: "vip", visitsLeft: 1, at: daysAgo(10 - 21) });
    expect(forecast.visitsPerYear).toBe(17);
  });

  it("solo deja las marcas que aún no pasaron", () => {
    // Arrange: ritmo de 20, última hace 30 (ya pasó «le toca» y «tarde»)
    const visits = [visit(90), visit(70), visit(50), visit(30)];
    // Act / Assert
    expect(forecastOf(visits, NOW).marks.map((mark) => mark.kind)).toEqual(["slipping", "lost"]);
  });

  it("sin ritmo usa los días de aprendizaje y no promete fechas de etapa", () => {
    // Arrange
    const forecast = forecastOf([visit(10)], NOW);
    // Assert
    expect(forecast.marks.map((mark) => mark.kind)).toEqual(["late", "lost"]);
    expect(forecast.nextStage).toMatchObject({ stage: "retained", visitsLeft: 1, at: null });
    expect(forecast.visitsPerYear).toBeNull();
  });

  it("un VIP no tiene etapa siguiente", () => {
    const visits = Array.from({ length: 7 }, (_, index) => visit(10 + index * 20));
    expect(forecastOf(visits, NOW).nextStage).toBeNull();
  });
});

describe("spendByMonth", () => {
  it("suma lo cobrado por mes en la ventana, sin contar lo que no se cobró", () => {
    // Arrange
    const visits = [
      { ...visit(2), total: 40 },
      { ...visit(3), total: 10 },
      { ...visit(4, "b1", { status: "cancelled" }), total: 99 },
      { ...visit(400), total: 77 },
    ];
    // Act
    const months = spendByMonth(visits, NOW, 3);
    // Assert
    expect(months).toHaveLength(3);
    expect(months.at(-1)).toEqual({ month: "2026-11", total: 50, visits: 2 });
    expect(months.reduce((sum, item) => sum + item.total, 0)).toBe(50);
  });
});

describe("lastBarberVisits y requestStreakOf", () => {
  const free = { preference: "none", requestedBarberId: null } as const;

  it("da las últimas visitas cobradas de la más vieja a la más nueva, marcando las pedidas por nombre", () => {
    // Arrange
    const visits = [visit(90, "b2", free), visit(60, "b1"), visit(40, "b1", { status: "cancelled" }), visit(30, "b1")];
    // Act
    const strip = lastBarberVisits(visits, 6);
    // Assert: la cancelada no cuenta
    expect(strip.map((item) => [item.barberId, item.requested])).toEqual([["b2", false], ["b1", true], ["b1", true]]);
    expect(lastBarberVisits(visits, 2)).toHaveLength(2);
  });

  it("cuenta las veces seguidas que pidió al mismo barbero desde la última", () => {
    expect(requestStreakOf([visit(90, "b2"), visit(60, "b1"), visit(30, "b1")])).toEqual({ barberId: "b1", count: 2 });
    // Una visita sin pedir a nadie corta la racha.
    expect(requestStreakOf([visit(60, "b1"), visit(30, "b1", free)])).toEqual({ barberId: null, count: 0 });
    // Si lo pidió pero lo atendió otro, tampoco cuenta.
    expect(requestStreakOf([visit(30, "b2", { requestedBarberId: "b1" })])).toEqual({ barberId: null, count: 0 });
  });
});
