import { describe, expect, test } from "vitest";
import {
  atMinutes,
  clampColumnWidth,
  columnTrack,
  SCHEDULE_COLUMN_MAX_PX,
  SCHEDULE_COLUMN_MIN_PX,
  earliestWorkingMinute,
  eventsForResource,
  findConflicts,
  hoursWithBlocks,
  rangesOverlap,
  isWorkingAt,
  layoutEvents,
  nowPercent,
  occupancyRate,
  parseClock,
  slotMinutes,
  snapMinutes,
  workingMinutes,
} from "./scheduleUtils";
import type { ScheduleEvent } from "./scheduleTypes";

const DAY = new Date(2026, 8, 25);
const event = (id: string, start: number, end: number, extra: Partial<ScheduleEvent> = {}): ScheduleEvent => ({
  id,
  resourceId: "b1",
  start: atMinutes(DAY, start),
  end: atMinutes(DAY, end),
  title: id,
  ...extra,
});

describe("scheduleUtils", () => {
  test("lee horas «HH:mm» y redondea a la franja", () => {
    expect(parseClock("09:30")).toBe(570);
    expect(parseClock("mal")).toBe(0);
    expect(snapMinutes(583, 15)).toBe(585);
    expect(snapMinutes(583, 30)).toBe(570);
  });

  test("las franjas cubren la jornada visible sin pasarse", () => {
    const slots = slotMinutes(6, 24, 30);
    expect(slots).toHaveLength(36);
    expect(slots[0]).toBe(360);
    expect(slots.at(-1)).toBe(1410);
  });

  test("el horario decide si se trabaja a una hora", () => {
    const hours = [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "18:00" }];
    expect(isWorkingAt(hours, 600)).toBe(true);
    expect(isWorkingAt(hours, 800)).toBe(false);
    expect(isWorkingAt(undefined, 600)).toBe(false);
    expect(workingMinutes(hours)).toBe(480);
    expect(earliestWorkingMinute([{ id: "a", name: "A", workingHours: hours }, { id: "b", name: "B" }])).toBe(540);
    expect(earliestWorkingMinute([{ id: "b", name: "B" }])).toBeNull();
  });

  test("dos citas que se pisan se reparten la columna y un bloqueo libre va a todo el ancho", () => {
    const placed = layoutEvents([event("a", 600, 660), event("b", 630, 690), event("c", 720, 750), event("blk", 780, 840, { kind: "block" })], 360, 1440);
    const byId = Object.fromEntries(placed.map((item) => [item.event.id, item]));
    expect(byId.a.columns).toBe(2);
    expect(byId.b.column).toBe(1);
    expect(byId.c.columns).toBe(1);
    expect(byId.blk).toMatchObject({ column: 0, columns: 1 });
    expect(byId.a.top).toBeCloseTo(((600 - 360) / 1080) * 100);
  });

  test("un bloqueo encima de citas toma la mitad izquierda y ellas la derecha, sin montarse", () => {
    const placed = layoutEvents(
      [event("a", 600, 660), event("b", 630, 690), event("c", 720, 750), event("blk", 600, 720, { kind: "block" })],
      360,
      1440
    );
    const byId = Object.fromEntries(placed.map((item) => [item.event.id, item]));
    expect(byId.blk).toMatchObject({ column: 0, columns: 2 });
    expect(byId.a).toMatchObject({ column: 2, columns: 4 });
    expect(byId.b).toMatchObject({ column: 3, columns: 4 });
    // La que queda fuera del bloqueo vuelve a todo el ancho.
    expect(byId.c).toMatchObject({ column: 0, columns: 1 });
  });

  test("la ocupación es minutos de cita sobre minutos de jornada", () => {
    const hours = [{ start: "09:00", end: "17:00" }];
    expect(occupancyRate([event("a", 600, 660), event("b", 660, 780), event("x", 780, 840, { muted: true })], hours)).toBeCloseTo(180 / 480);
    expect(occupancyRate([event("a", 600, 660)], undefined)).toBeNull();
  });

  test("la línea de ahora solo se dibuja dentro del día y de la franja", () => {
    expect(nowPercent(atMinutes(DAY, 720), DAY, 360, 1440)).toBeCloseTo((360 / 1080) * 100);
    expect(nowPercent(atMinutes(DAY, 100), DAY, 360, 1440)).toBeNull();
    expect(nowPercent(atMinutes(new Date(2026, 8, 26), 720), DAY, 360, 1440)).toBeNull();
  });

  test("un choque es otra cita viva de la misma columna en el mismo tramo", () => {
    const events = [event("a", 600, 660), event("x", 600, 660, { muted: true }), event("g", 600, 660, { ghost: true }), event("blk", 720, 780, { kind: "block" })];
    expect(rangesOverlap(600, 660, 660, 690)).toBe(false);
    expect(rangesOverlap(600, 660, 630, 690)).toBe(true);
    expect(findConflicts(events, "b1", atMinutes(DAY, 630), atMinutes(DAY, 690)).map((item) => item.id)).toEqual(["a"]);
    expect(findConflicts(events, "b1", atMinutes(DAY, 630), atMinutes(DAY, 690), "a")).toEqual([]);
    expect(findConflicts(events, "b1", atMinutes(DAY, 750), atMinutes(DAY, 800)).map((item) => item.id)).toEqual(["blk"]);
    expect(findConflicts(events, "otra", atMinutes(DAY, 630), atMinutes(DAY, 690))).toEqual([]);
  });

  test("una ausencia de varios días tapa cada uno de sus días y ninguno más", () => {
    const at = (day: number, hour: number) => new Date(2026, 8, day, hour);
    const off: ScheduleEvent = { id: "off", resourceId: "b1", start: at(25, 14), end: at(28, 0), title: "Vacaciones", kind: "block" };
    const seen = (day: number) => eventsForResource([off], at(day, 0), "b1").flatMap((item) => layoutEvents([item], 540, 1080, at(day, 0))).map(({ visible }) => visible);
    expect(seen(24)).toEqual([]);
    expect(seen(25)).toEqual([{ start: 840, end: 1080 }]);
    expect(seen(26)).toEqual([{ start: 540, end: 1080 }]);
    expect(seen(27)).toEqual([{ start: 540, end: 1080 }]);
    // Termina a medianoche: el 28 ya no.
    expect(seen(28)).toEqual([]);
    expect(findConflicts([off], "b1", at(26, 10), at(26, 11)).map(({ id }) => id)).toEqual(["off"]);
  });

  test("un bloqueo que cruza el borde se corta; no se corre de hora", () => {
    const [early] = layoutEvents([event("blk", 330, 390, { kind: "block" })], 360, 1440);
    expect(early).toMatchObject({ top: 0, visible: { start: 360, end: 390 } });
    expect(early.height).toBeCloseTo((30 / 1080) * 100);
    const [late] = layoutEvents([event("blk", 1020, 1140, { kind: "block" })], 540, 1080);
    expect(late.visible).toEqual({ start: 1020, end: 1080 });
    expect(late.top + late.height).toBeCloseTo(100);
    expect(layoutEvents([event("blk", 300, 360, { kind: "block" })], 360, 1440)).toEqual([]);
  });

  test("las horas crecen por un bloqueo de fuera, no por uno que las cruza ni por una cita", () => {
    expect(hoursWithBlocks(9, 18, [event("blk", 330, 390, { kind: "block" })])).toEqual({ startHour: 5, endHour: 18 });
    expect(hoursWithBlocks(9, 18, [event("blk", 1140, 1210, { kind: "block" })])).toEqual({ startHour: 9, endHour: 21 });
    expect(hoursWithBlocks(9, 18, [event("blk", 0, 1439, { kind: "block" }), event("a", 330, 390)])).toEqual({ startHour: 9, endHour: 18 });
  });

  test("una propuesta no reparte sitio con las citas ni cuenta como ocupación", () => {
    const placed = layoutEvents([event("a", 600, 660), event("g", 600, 660, { ghost: true })], 360, 1440);
    expect(placed.every((item) => item.columns === 1)).toBe(true);
    expect(occupancyRate([event("a", 600, 660), event("g", 660, 720, { ghost: true })], [{ start: "09:00", end: "17:00" }])).toBeCloseTo(60 / 480);
  });
});

describe("column widths", () => {
  test("clamps a width between the limits and rounds it to the pixel", () => {
    expect(clampColumnWidth(10)).toBe(SCHEDULE_COLUMN_MIN_PX);
    expect(clampColumnWidth(5000)).toBe(SCHEDULE_COLUMN_MAX_PX);
    expect(clampColumnWidth(240.6)).toBe(241);
    expect(clampColumnWidth(Number.NaN)).toBe(SCHEDULE_COLUMN_MIN_PX);
  });

  test("a column without a width shares the leftover space; one with a width is fixed", () => {
    expect(columnTrack(undefined)).toBe("minmax(11rem, 1fr)");
    expect(columnTrack(300)).toBe("300px");
    expect(columnTrack(20)).toBe(`${SCHEDULE_COLUMN_MIN_PX}px`);
  });
});
