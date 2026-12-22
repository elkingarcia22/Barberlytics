import { fireEvent, screen } from "@testing-library/react-native";

import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes } from "@/components/scheduling/scheduleUtils";
import { renderVaho } from "~/test/render";

import { canMove, columnsPerPage, dropAt, slotState } from "./dayGridMath";
import { MonthOccupancyGrid, monthWeeks } from "./MonthOccupancyGrid";
import { ResourceDayGrid } from "./ResourceDayGrid";
import { ShiftWeekCompact } from "./ShiftWeekCompact";

const DAY = new Date(2026, 11, 16);
const at = (hour: number, minute = 0) => atMinutes(DAY, hour * 60 + minute);
/** `Intl` separa «a. m.» con espacios finos: aquí cualquier espacio vale. */
const labelled = (pattern: RegExp) => screen.getByLabelText(new RegExp(pattern.source.replace(/ /g, "\\s")));
const TEAM: readonly ScheduleResource[] = [
  { id: "e", name: "Emilio Rojas", workingHours: [{ start: "09:00", end: "12:00" }] },
  { id: "a", name: "Andrés Gómez", workingHours: [] },
];
const EVENT: ScheduleEvent = { id: "1", resourceId: "e", start: at(10), end: at(10, 45), title: "Carlos Pérez", subtitle: "Corte" };

describe("las cuentas de la agenda", () => {
  it("una persona por página en el teléfono y hasta cuatro en la tableta", () => {
    expect(columnsPerPage(375, 6)).toBe(1);
    expect(columnsPerPage(820, 6)).toBe(3);
    expect(columnsPerPage(1366, 6)).toBe(4);
    expect(columnsPerPage(1366, 2)).toBe(2);
  });
  it("un hueco es libre solo dentro de la jornada y sin nada encima", () => {
    expect(slotState(TEAM[0], [EVENT], 9 * 60, 30)).toBe("free");
    expect(slotState(TEAM[0], [EVENT], 10 * 60 + 30, 30)).toBe("busy");
    expect(slotState(TEAM[0], [EVENT], 12 * 60, 30)).toBe("off");
  });
  it("al mover conserva la duración y no se sale de las horas", () => {
    expect(dropAt(EVENT, 30, 540, 720)).toEqual({ resourceId: "e", start: at(10, 30), end: at(11, 15) });
    expect(dropAt(EVENT, 600, 540, 720).end).toEqual(at(12));
    expect(dropAt(EVENT, -600, 540, 720).start).toEqual(at(9));
  });
  it("lo cobrado, las propuestas y los bloqueos no se mueven", () => {
    expect(canMove(EVENT)).toBe(true);
    expect([{ locked: true }, { ghost: true }, { muted: true }, { kind: "block" as const }].map((extra) => canMove({ ...EVENT, ...extra }))).toEqual([false, false, false, false]);
  });
});

describe("ResourceDayGrid", () => {
  const props = { date: DAY, now: at(9), resources: TEAM, events: [EVENT], startHour: 8, endHour: 13 };

  it("lee cada hueco libre con su hora y su barbero, y agenda ahí", async () => {
    const onSlotPress = jest.fn();
    await renderVaho(<ResourceDayGrid {...props} onSlotPress={onSlotPress} />);
    await fireEvent.press(labelled(/^Libre de 9:00 a\. m\. a 9:30 a\. m\. con Emilio Rojas, agendar$/));
    expect(onSlotPress).toHaveBeenCalledWith({ resourceId: "e", start: at(9), isWorking: true });
    expect(screen.queryAllByLabelText(/^Libre de 8:00/)).toHaveLength(0);
  });
  it("abre la cita y pasa a otro barbero desde la tira", async () => {
    const onEventPress = jest.fn();
    await renderVaho(<ResourceDayGrid {...props} onEventPress={onEventPress} />);
    await fireEvent.press(labelled(/^Carlos Pérez, 10:00/));
    expect(onEventPress).toHaveBeenCalledWith(EVENT);
    await fireEvent.press(screen.getByLabelText("Andrés Gómez, no trabaja"));
    expect(screen.getByText("No trabaja este día")).toBeTruthy();
    expect(screen.queryByText("Carlos Pérez")).toBeNull();
  });
  it("sin nada que hacer, la cita se lee pero no sale apagada ni como botón", async () => {
    await renderVaho(<ResourceDayGrid {...props} />);
    const card = labelled(/^Carlos Pérez, 10:00/);
    expect(card.props.accessibilityRole).toBeUndefined();
    expect(card.props.accessibilityState?.disabled).toBeFalsy();
  });
  it("sin conexión solo se lee: ni huecos ni acciones", async () => {
    await renderVaho(<ResourceDayGrid {...props} offline onSlotPress={jest.fn()} onEventMove={jest.fn()} onEventPress={jest.fn()} />);
    expect(screen.getByText("Sin conexión")).toBeTruthy();
    expect(screen.queryAllByLabelText(/^Libre de/)).toHaveLength(0);
    expect(labelled(/^Carlos Pérez/).props.accessibilityActions).toBeUndefined();
  });
  it("con permiso para mover, el lector tiene «Más acciones»", async () => {
    await renderVaho(<ResourceDayGrid {...props} onEventPress={jest.fn()} onEventMove={jest.fn()} />);
    expect(labelled(/^Carlos Pérez/).props.accessibilityActions).toEqual([{ name: "menu", label: "Más acciones" }]);
  });
});

describe("MonthOccupancyGrid", () => {
  it("arma las semanas de lunes a domingo", () => {
    const weeks = monthWeeks(DAY);
    expect(weeks).toHaveLength(5);
    expect(weeks[0][0].getDay()).toBe(1);
  });
  it("dice lo lleno con palabras y abre el día desde la franja", async () => {
    const onOpenDay = jest.fn();
    await renderVaho(<MonthOccupancyGrid month={DAY} today={DAY} selected={DAY} onSelectDay={jest.fn()} onOpenDay={onOpenDay} days={[{ date: DAY, occupancy: 1, count: 12, marker: "Día pesado" }]} />);
    expect(labelled(/^Hoy, miércoles, 16 de diciembre, 100 % ocupado, lleno, 12 citas, Día pesado$/)).toBeTruthy();
    await fireEvent.press(screen.getByText("Ver el día"));
    expect(onOpenDay).toHaveBeenCalledWith(DAY);
  });
});

describe("ShiftWeekCompact", () => {
  const days = Array.from({ length: 7 }, (_, index) => new Date(2026, 11, 14 + index));
  const rows = [{ id: "e", name: "Emilio Rojas", days: [{ date: days[2], range: { start: "09:00", end: "18:00" }, overridden: true }] }];

  it("abre en hoy, dice el turno y lo cambiado, y abre el de la persona", async () => {
    const onSelect = jest.fn();
    await renderVaho(<ShiftWeekCompact days={days} rows={rows} today={DAY} onSelect={onSelect} />);
    await fireEvent.press(labelled(/^Emilio Rojas, miércoles, 16 de diciembre, 9:00 a\. m\. a 6:00 p\. m\., cambiado solo este día$/));
    expect(onSelect).toHaveBeenCalledWith(rows[0], rows[0].days[0]);
  });
  it("cuenta el cierre del día y quién no trabaja", async () => {
    await renderVaho(<ShiftWeekCompact days={days} rows={rows} today={DAY} onSelect={jest.fn()} dayNote={(date) => (date.getDate() === 17 ? { name: "Inventario", closed: true } : undefined)} />);
    await fireEvent.press(screen.getByLabelText(/jueves, 17 de diciembre, cierre o festivo/));
    expect(screen.getByText("Inventario")).toBeTruthy();
    expect(screen.getByText("No trabaja")).toBeTruthy();
  });
});
