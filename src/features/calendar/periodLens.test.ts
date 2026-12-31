import { describe, expect, test } from "vitest";
import { dayFigure, periodLens, periodSummary, type PeriodDay } from "./periodLens";
import type { Appointment, CalendarCatalog } from "./types";

const t = ((key: string, params?: Record<string, unknown>) => `${key}${params ? ` ${JSON.stringify(params)}` : ""}`) as never;
const appt = (id: string, over: Partial<Appointment> = {}) => ({ id, start: "2026-12-23T09:00:00", durationMin: 30, status: "scheduled", barberId: "a", serviceIds: [], ...over }) as unknown as Appointment;
const base = { filters: { stages: [], serviceIds: [] }, now: undefined, catalog: { services: [] } as unknown as CalendarCatalog, appointments: [] };
const day = (date: number, over: Partial<PeriodDay> = {}): PeriodDay => ({ date: new Date(2026, 11, date), load: 0.5, total: 10, matched: 0, timeOff: 0, ...over });

describe("periodLens", () => {
  test("sin filtros cuenta lo reservado; los huecos mandan sobre lo demás", () => {
    expect(periodLens(base).mode).toBe("load");
    expect(periodLens({ ...base, filters: { stages: ["paid"], serviceIds: [] } }).mode).toBe("match");
    expect(periodLens({ ...base, linkedOnly: true, timeOffOnly: true }).mode).toBe("timeOff");
    expect(periodLens({ ...base, timeOffOnly: true, freeOnly: true }).mode).toBe("free");
  });

  test("una cancelada no cumple ningún filtro", () => {
    const { matches } = periodLens(base);
    expect(matches(appt("1"))).toBe(true);
    expect(matches(appt("2", { status: "cancelled" }))).toBe(false);
  });
});

describe("dayFigure", () => {
  const measure = { load: 0.25, matched: 3, total: 12, timeOff: 0 };
  test("sin filtros o sin jornada, el día se cuenta como siempre", () => {
    expect(dayFigure("load", measure, t)).toBeUndefined();
    expect(dayFigure("match", { ...measure, load: null, total: 0 }, t)).toBeUndefined();
  });
  test("con filtro, cuántas de cuántas", () => {
    expect(dayFigure("match", measure, t)).toMatchObject({ value: "3", share: 0.25, empty: false });
    expect(dayFigure("match", { ...measure, matched: 0 }, t)).toMatchObject({ value: "0", empty: true });
  });
  test("lo libre solo vale para lo que queda por delante", () => {
    expect(dayFigure("free", measure, t)).toMatchObject({ value: "75%", empty: false });
    expect(dayFigure("free", { ...measure, past: true }, t)).toMatchObject({ share: null, empty: true });
  });
});

describe("periodSummary", () => {
  test("el día que destaca es el que más tiene de lo que se busca", () => {
    const days = [day(1, { matched: 2 }), day(2, { matched: 5, load: 0.1 }), day(3, { load: 0.9 })];
    expect(periodSummary("match", days, t).top).toEqual(days[1].date);
    expect(periodSummary("load", days, t).top).toEqual(days[2].date);
    expect(periodSummary("free", days.map((item, index) => ({ ...item, past: index === 1 })), t).top).toEqual(days[0].date);
    expect(periodSummary("timeOff", days, t).top).toBeNull();
  });
});
