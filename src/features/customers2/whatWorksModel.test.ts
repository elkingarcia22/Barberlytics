import { describe, expect, test } from "vitest";
import type { ResultCase } from "./followUpTypes";
import { followUpMetricsOf, whatWorksOf } from "./whatWorksModel";

let counter = 0;
function result(overrides: Partial<ResultCase>): ResultCase {
  counter += 1;
  return {
    id: `case_${counter}`,
    clientId: `c${counter}`,
    name: `Cliente ${counter}`,
    avatarUrl: null,
    branchId: "ma",
    stage: "repeat",
    assignee: { kind: "desk", barberId: null },
    reason: "late",
    startedAt: "2026-10-01T15:00:00.000Z",
    windowEndsAt: "2026-10-15T15:00:00.000Z",
    againAt: "2026-10-31T15:00:00.000Z",
    heldOut: false,
    channel: "message",
    by: "Barbería",
    response: null,
    attempts: 1,
    status: "notReturned",
    returnedAt: null,
    revenue: 0,
    action: "reminder",
    auto: false,
    ...overrides,
  };
}

const many = (count: number, overrides: Partial<ResultCase>) => Array.from({ length: count }, () => result(overrides));

describe("whatWorksOf", () => {
  test("compara las acciones de un motivo con casos cerrados y recomienda la que trae más de vuelta", () => {
    // Arrange: recordatorio 3 de 5; descuento 1 de 4
    const cases = [
      ...many(3, { action: "reminder", status: "returned", revenue: 40 }),
      ...many(2, { action: "reminder" }),
      ...many(1, { action: "discount", status: "returned", revenue: 30 }),
      ...many(3, { action: "discount" }),
      // Los que esperan no cuentan
      ...many(5, { action: "discount", status: "waiting" }),
    ];
    // Act
    const [late] = whatWorksOf(cases);
    // Assert
    expect(late.reason).toBe("late");
    expect(late.rows.map((row) => [row.action, row.closed, row.rate])).toEqual([
      ["reminder", 5, 60],
      ["discount", 4, 25],
    ]);
    expect(late.rows[0].revenue).toBe(120);
    expect(late.advice).toMatchObject({ best: { action: "reminder" }, against: { label: "action", row: { action: "discount" } } });
  });

  test("con una sola acción se compara contra los apartados; con pocos casos no recomienda", () => {
    const lost = [...many(4, { reason: "lost", action: "gift", status: "returned" }), ...many(4, { reason: "lost", heldOut: true, action: null }), ...many(1, { reason: "lost", heldOut: true, action: null, status: "returned" })];
    const [group] = whatWorksOf(lost);
    expect(group.baseline).toEqual({ closed: 5, rate: 20 });
    expect(group.advice).toMatchObject({ best: { action: "gift", rate: 100 }, against: { label: "baseline", rate: 20 } });
    expect(whatWorksOf(many(2, { action: "reminder", status: "returned" }))[0].advice).toBeNull();
  });

  test("sin acción registrada (contactos de antes de las reglas) no hay nada que comparar", () => {
    expect(whatWorksOf(many(6, { action: null }))).toEqual([]);
  });
});

describe("followUpMetricsOf", () => {
  test("cuenta contactados, cerrados y cuántos volvieron, contra los apartados", () => {
    // Arrange
    const cases = [...many(3, { status: "returned", revenue: 50 }), ...many(1, { status: "notReturned" }), ...many(2, { status: "waiting" }), ...many(4, { heldOut: true, status: "returned" }), ...many(4, { heldOut: true, status: "notReturned" })];
    // Act
    const metrics = followUpMetricsOf(cases);
    // Assert
    expect(metrics).toMatchObject({ contacted: 6, waiting: 2, closed: 4, returned: 3, rate: 75, baseline: { closed: 8, rate: 50 }, revenue: 150 });
  });

  test("separa por canal y por responsable, y sin dinero no suma lo que dejaron", () => {
    // Arrange
    const cases = [result({ status: "returned", channel: "call", assignee: { kind: "barber", barberId: "b1" }, revenue: null }), result({ status: "notReturned", channel: "message", revenue: null })];
    // Act
    const metrics = followUpMetricsOf(cases);
    // Assert
    expect(metrics.revenue).toBeNull();
    expect(metrics.byChannel).toEqual(expect.arrayContaining([{ id: "call", closed: 1, returned: 1, rate: 100 }, { id: "message", closed: 1, returned: 0, rate: 0 }]));
    expect(metrics.byOwner).toEqual(expect.arrayContaining([{ id: "b1", closed: 1, returned: 1, rate: 100 }, { id: "desk", closed: 1, returned: 0, rate: 0 }]));
  });
});
