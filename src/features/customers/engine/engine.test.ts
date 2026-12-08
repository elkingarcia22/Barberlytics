import { describe, expect, it } from "vitest";
import { clientStateOf, conditionOf, crossesOn, isNewToBarber, relationshipOf, rhythmOf, stageOf, thresholdsOf } from "./engine";
import { DEFAULT_ESCALATION, escalationOf } from "./rules";
import type { EngineVisit } from "./types";

const NOW = new Date("2026-11-17T12:00:00");
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();

/** Una visita completada hace `days` días; por defecto, pidió a `barber` y la atendió `barber`. */
function visit(days: number, barber = "b1", overrides: Partial<EngineVisit> = {}): EngineVisit {
  return { start: daysAgo(days), status: "completed", preference: "requested", requestedBarberId: barber, barberId: barber, walkIn: false, ...overrides };
}

const noPref = (days: number, barber: string): EngineVisit => visit(days, barber, { preference: "none", requestedBarberId: null });

/** `count` visitas cada `every` días, la última hace `lastDaysAgo`. */
const series = (count: number, every: number, lastDaysAgo: number, barber = "b1") => Array.from({ length: count }, (_, index) => visit(lastDaysAgo + (count - 1 - index) * every, barber));

describe("stageOf", () => {
  it("cuenta solo visitas completadas", () => {
    // Arrange
    const visits = [visit(10), visit(40, "b1", { status: "cancelled" }), visit(70, "b1", { status: "noShow" }), visit(-3, "b1", { status: "booked" })];
    // Act / Assert
    expect(stageOf(visits)).toBe("new");
  });

  it.each([
    [0, "none"],
    [1, "new"],
    [2, "retained"],
    [3, "repeat"],
    [5, "repeat"],
    [6, "vip"],
    [20, "vip"],
  ] as const)("con %i visitas completadas es %s", (count, stage) => {
    expect(stageOf(series(count, 21, 5))).toBe(stage);
  });
});

describe("rhythmOf", () => {
  it("no hay ritmo antes de la tercera visita", () => {
    expect(rhythmOf(series(2, 21, 5))).toBeNull();
  });

  it("es la mediana de los intervalos", () => {
    const visits = [visit(5), visit(25), visit(50), visit(70)];
    expect(rhythmOf(visits)).toBe(20);
  });

  it("quita los intervalos de más del doble de la mediana", () => {
    // Arrange: 21, 21, 21 y uno de 120 días (se fue y volvió).
    const visits = [visit(5), visit(26), visit(47), visit(68), visit(188)];
    // Act / Assert
    expect(rhythmOf(visits)).toBe(21);
  });

  it("solo mira los últimos ocho intervalos", () => {
    // Arrange: diez visitas viejas cada 60 días y nueve recientes cada 14.
    const old = Array.from({ length: 10 }, (_, index) => visit(200 + index * 60));
    const recent = Array.from({ length: 9 }, (_, index) => visit(4 + index * 14));
    // Act / Assert
    expect(rhythmOf([...old, ...recent])).toBe(14);
  });
});

describe("conditionOf", () => {
  it("sin visitas no hay condición", () => {
    expect(conditionOf([], NOW)).toBeNull();
  });

  it.each([
    [10, "learning"],
    [44, "learning"],
    [45, "late"],
    [89, "late"],
    [90, "lost"],
  ] as const)("con una visita hace %i días está %s", (days, kind) => {
    expect(conditionOf([visit(days)], NOW)?.kind).toBe(kind);
  });

  it.each([
    [10, "onRhythm"],
    [20, "onRhythm"],
    [21, "due"],
    [26, "due"],
    [27, "late"],
    [40, "late"],
    [41, "slipping"],
    [56, "slipping"],
    [57, "lost"],
  ] as const)("con ritmo de 21 días y la última hace %i está %s", (days, kind) => {
    expect(conditionOf(series(4, 21, days), NOW)?.kind).toBe(kind);
  });

  it.each([
    // 2 semanas: tarde a 18, se está yendo 14 días después, perdido 30 días después de tarde
    [14, { dueAt: 14, lateAt: 18, slippingAt: 32, lostAt: 48 }],
    // 4 semanas
    [28, { dueAt: 28, lateAt: 36, slippingAt: 50, lostAt: 66 }],
    // 10 semanas: antes se perdía a las 30 semanas; ahora el tope de 90 días lo deja perdido al pasar de 89
    [70, { dueAt: 70, lateAt: 90, slippingAt: 90, lostAt: 90 }],
  ] as const)("con ritmo de %i días los umbrales van por días después de tarde y nunca pasan de 90", (rhythm, expected) => {
    expect(thresholdsOf(rhythm)).toEqual(expected);
  });

  it("con ritmo de 10 semanas pasa de «le toca» a perdido a los 90 días, no a las 30 semanas", () => {
    expect(conditionOf(series(4, 70, 89), NOW)?.kind).toBe("due");
    expect(conditionOf(series(4, 70, 90), NOW)?.kind).toBe("lost");
  });

  it("quien aprende su ritmo sigue con 45 y 90 días, sin «se está yendo»", () => {
    expect(thresholdsOf(null)).toEqual({ dueAt: null, lateAt: 45, slippingAt: null, lostAt: 90 });
  });

  it("con la escalada de la barbería: se está yendo, perdido y el tope van por lo que eligió", () => {
    const rules = escalationOf({ slippingAfterLateDays: 7, lostAfterLateDays: 45, lostCapDays: 60 });
    expect(thresholdsOf(21, rules)).toEqual({ dueAt: 21, lateAt: 27, slippingAt: 34, lostAt: 60 });
    // Ritmo de 50 días a los 66: con la de siempre va tarde; con tope de 60, ya es perdido.
    expect(conditionOf(series(4, 50, 66), NOW, rules)?.kind).toBe("lost");
    expect(conditionOf(series(4, 50, 66), NOW)?.kind).toBe("late");
    // Sin ritmo todavía, el tope también manda.
    expect(thresholdsOf(null, rules)).toEqual({ dueAt: null, lateAt: 45, slippingAt: null, lostAt: 60 });
  });

  it("una escalada fuera de sus márgenes vuelve a la de siempre", () => {
    expect(escalationOf({ slippingAfterLateDays: 0, lostCapDays: 500 })).toEqual(DEFAULT_ESCALATION);
  });

  it("acepta días escritos a mano y «perdido» siempre llega después de «se está yendo»", () => {
    expect(escalationOf({ slippingAfterLateDays: 3, lostAfterLateDays: 40, lostCapDays: 77 })).toMatchObject({ slippingAfterLateDays: 3, lostAfterLateDays: 40, lostCapDays: 77 });
    expect(escalationOf({ slippingAfterLateDays: 50, lostAfterLateDays: 30 })).toMatchObject({ slippingAfterLateDays: 50, lostAfterLateDays: 51 });
  });

  it("dice si hoy cruza un umbral", () => {
    expect(crossesOn(27.4, 21)).toBe(true);
    expect(crossesOn(28, 21)).toBe(false);
    expect(crossesOn(45, null)).toBe(true);
  });

  it("dice cuándo se le esperaba", () => {
    const condition = conditionOf(series(4, 21, 30), NOW);
    expect(condition?.expectedAt).toBe(daysAgo(9));
  });

  it("una cita agendada no cambia la condición", () => {
    // Arrange
    const visits = [...series(4, 21, 30), visit(-2, "b1", { status: "booked" })];
    // Act / Assert
    expect(conditionOf(visits, NOW)?.kind).toBe("late");
  });
});

describe("relationshipOf", () => {
  it("es de la barbería mientras nadie se lo gana", () => {
    expect(relationshipOf([noPref(60, "b1"), noPref(40, "b2"), noPref(20, "b1")])).toEqual({ kind: "shop", barberId: null, since: null });
  });

  it("es del barbero tras tres visitas pidiéndolo", () => {
    // Arrange
    const visits = [visit(60), visit(40), visit(20)];
    // Act
    const relationship = relationshipOf(visits);
    // Assert
    expect(relationship).toEqual({ kind: "barber", barberId: "b1", since: daysAgo(20) });
  });

  it("con dos visitas pidiéndolo todavía es de la barbería", () => {
    expect(relationshipOf([visit(40), visit(20)]).kind).toBe("shop");
  });

  it("una visita sin preferencia con el mismo barbero no suma ni resta", () => {
    expect(relationshipOf([visit(80), visit(60), noPref(40, "b1"), visit(20)]).barberId).toBe("b1");
  });

  it("una visita sin preferencia con otro barbero reinicia la cuenta", () => {
    expect(relationshipOf([visit(80), visit(60), noPref(40, "b2"), visit(20)]).kind).toBe("shop");
  });

  it("si otro barbero lo cubre, el crédito sigue con el suyo", () => {
    // Arrange: pidió a b1 tres veces; la del medio la atendió b2 porque b1 no estaba.
    const visits = [visit(60), visit(40, "b1", { barberId: "b2" }), visit(20), visit(5)];
    // Act / Assert
    expect(relationshipOf(visits).barberId).toBe("b1");
  });

  it("pedir a otro barbero empieza la cuenta con ese otro", () => {
    expect(relationshipOf([visit(100), visit(80), visit(60, "b2"), visit(40, "b2"), visit(20, "b2")]).barberId).toBe("b2");
  });

  it("se pierde con dos cambios pedidos en las últimas cinco visitas", () => {
    // Arrange: ganado por b1 y luego pidió a b2 y a b3.
    const visits = [visit(120), visit(100), visit(80), visit(60), visit(40, "b2"), visit(20), visit(10, "b3")];
    // Act / Assert
    expect(relationshipOf(visits).kind).toBe("shop");
  });

  it("lo importado sin preferencia no cuenta", () => {
    const visits = [visit(60, "b1", { preference: "unknown", requestedBarberId: null }), visit(40), visit(20)];
    expect(relationshipOf(visits).kind).toBe("shop");
  });
});

describe("isNewToBarber", () => {
  it("es nuevo para el barbero si ya vino a la barbería y con él como mucho una vez", () => {
    const visits = [visit(60, "b2"), visit(40, "b2"), visit(20, "b1")];
    expect(isNewToBarber(visits, "b1")).toBe(true);
    expect(isNewToBarber(visits, "b2")).toBe(false);
  });

  it("en su primera visita es nuevo en la barbería, no nuevo para el barbero", () => {
    expect(isNewToBarber([visit(20, "b1")], "b3")).toBe(false);
  });

  it("deja de serlo después de la segunda visita con él", () => {
    expect(isNewToBarber([visit(60, "b2"), visit(40, "b1"), visit(20, "b1")], "b1")).toBe(false);
  });
});

describe("clientStateOf", () => {
  it("junta etapa, relación, ritmo, condición y próxima cita", () => {
    // Arrange
    const visits = [...series(7, 21, 30), visit(-2, "b1", { status: "booked" })];
    // Act
    const state = clientStateOf(visits, NOW);
    // Assert
    expect(state).toMatchObject({ stage: "vip", completedVisits: 7, rhythmDays: 21, relationship: { kind: "barber", barberId: "b1" }, condition: { kind: "late" }, nextAppointment: { start: daysAgo(-2), barberId: "b1" } });
    expect(state.lastVisitAt).toBe(daysAgo(30));
  });

  it("marca recuperado a quien vuelve después de estar perdido", () => {
    // Arrange: cada 21 días, se fue 100 días y volvió hace 5.
    const visits = [visit(168), visit(147), visit(126), visit(105), visit(5)];
    // Act
    const state = clientStateOf(visits, NOW);
    // Assert
    expect(state.wonBackAt).toBe(daysAgo(5));
  });

  it("no marca recuperado a quien viene a su ritmo", () => {
    expect(clientStateOf(series(5, 21, 5), NOW).wonBackAt).toBeNull();
  });

  it("dice si es nuevo para el barbero de su próxima cita", () => {
    const visits = [visit(60, "b2"), visit(40, "b2"), visit(-3, "b1", { status: "booked" })];
    expect(clientStateOf(visits, NOW).nextAppointment).toMatchObject({ barberId: "b1", newToBarber: true });
  });

  it("cuenta cancelaciones e inasistencias", () => {
    const visits = [visit(60), visit(40, "b1", { status: "cancelled" }), visit(20, "b1", { status: "noShow" }), visit(10, "b1", { status: "noShow" })];
    expect(clientStateOf(visits, NOW)).toMatchObject({ cancellations: 1, noShows: 2 });
  });
});
