import { act, fireEvent, screen } from "@testing-library/react-native";

import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes } from "@/components/scheduling/scheduleUtils";
import { renderVaho } from "~/test/render";
import type { MenuItem } from "~/vaho/overlays";

import { canMove, columnsPerPage, dropAt, resizeAt, sideColumnWidth, slotState } from "./dayGridMath";
import { MonthOccupancyGrid, monthWeeks } from "./MonthOccupancyGrid";
import { ResourceDayGrid } from "./ResourceDayGrid";
import { ShiftWeekCompact } from "./ShiftWeekCompact";
import { edgeStep } from "./useDragScroll";

/** Cada plataforma presenta la hoja a su modo: aquí basta con qué ofrece y qué pasa al elegir. */
const mockSheet: { items: readonly MenuItem[]; choose: (id: string) => void } = { items: [], choose: () => undefined };
jest.mock("~/vaho/overlays", () => ({
  ...jest.requireActual("~/vaho/overlays"),
  useMenuSheet: (choose: (id: string) => void) => (items: readonly MenuItem[]) => {
    Object.assign(mockSheet, { items, choose });
  },
}));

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
    // El segundo día de una ausencia que empezó por la tarde también está ocupado por la mañana.
    const next = new Date(EVENT.start.getFullYear(), EVENT.start.getMonth(), EVENT.start.getDate() + 1);
    const absence = { ...EVENT, kind: "block" as const, start: atMinutes(EVENT.start, 16 * 60), end: atMinutes(next, 20 * 60) };
    expect(slotState(TEAM[0], [absence], 9 * 60, 30, next)).toBe("busy");
  });
  it("al mover conserva la duración y no se sale de las horas", () => {
    expect(dropAt(EVENT, 30, 540, 720)).toEqual({ resourceId: "e", start: at(10, 30), end: at(11, 15) });
    expect(dropAt(EVENT, 600, 540, 720).end).toEqual(at(12));
    expect(dropAt(EVENT, -600, 540, 720).start).toEqual(at(9));
  });
  it("al pasar a otro día conserva la hora; al estirar, el otro borde no se mueve y dura al menos un cuarto de hora", () => {
    const friday = new Date(2026, 11, 18);
    expect(dropAt(EVENT, 0, 540, 720, "viernes", friday)).toEqual({ resourceId: "viernes", start: atMinutes(friday, 600), end: atMinutes(friday, 645) });
    expect(resizeAt(EVENT, "end", 30, 540, 720)).toEqual({ resourceId: "e", start: at(10), end: at(11, 15) });
    expect(resizeAt(EVENT, "start", -30, 540, 720)).toEqual({ resourceId: "e", start: at(9, 30), end: at(10, 45) });
    expect(resizeAt(EVENT, "end", -300, 540, 720).end).toEqual(at(10, 15));
    expect(resizeAt(EVENT, "start", 300, 540, 720).start).toEqual(at(10, 30));
  });
  it("la agenda corre sola al arrastrar hasta un borde, más cuanto más cerca", () => {
    expect(edgeStep(300, 100, 700)).toBe(0);
    expect(edgeStep(110, 100, 700)).toBeLessThan(edgeStep(150, 100, 700));
    expect(edgeStep(150, 100, 700)).toBeLessThan(0);
    expect(edgeStep(695, 100, 700)).toBeGreaterThan(0);
  });
  it("lo cobrado, las propuestas y lo anulado no se mueven; un bloqueo, si no llega con candado", () => {
    expect(canMove(EVENT)).toBe(true);
    expect([{ locked: true }, { ghost: true }, { muted: true }, { kind: "block" as const, locked: true }].map((extra) => canMove({ ...EVENT, ...extra }))).toEqual([false, false, false, false]);
    expect(canMove({ ...EVENT, kind: "block" })).toBe(true);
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
  it("con «Trabajando» van todas las columnas; tocar una cabecera deja a esa persona", async () => {
    const onResourceChange = jest.fn();
    const presets = [{ id: "working", label: "Trabajando", icon: "scissors" as const }];
    await renderVaho(<ResourceDayGrid {...props} onSlotPress={jest.fn()} presets={presets} resourceId="working" onResourceChange={onResourceChange} />);
    expect(screen.getByRole("tab", { name: "Trabajando" }).props.accessibilityState).toEqual({ selected: true });
    expect(labelled(/^Libre de 9:00 a\. m\. a 9:30 a\. m\. con Emilio Rojas, agendar$/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Ver solo a Andrés Gómez"));
    expect(onResourceChange).toHaveBeenCalledWith("a");
  });
  it("lado a lado, si caben todas se reparten el ancho; si no, se recorren", () => {
    expect(sideColumnWidth(820, 60, 4)).toBe(190);
    expect(sideColumnWidth(375, 60, 9)).toBe(136);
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
  it("«Cambiar duración» saca los tiradores, y desde el menú se alarga un cuarto de hora", async () => {
    const onEventResize = jest.fn();
    await renderVaho(<ResourceDayGrid {...props} onEventPress={jest.fn()} onEventResize={onEventResize} />);
    await fireEvent(labelled(/^Carlos Pérez/), "accessibilityAction", { nativeEvent: { actionName: "menu" } });
    const duration = mockSheet.items.find(({ label }) => label === "Cambiar duración")?.children ?? [];
    expect(duration.map(({ label }) => label)).toEqual(["Estirar con el dedo", "15 min más", "15 min menos"]);
    mockSheet.choose(duration[1].id);
    expect(onEventResize).toHaveBeenCalledWith(EVENT, { resourceId: "e", start: at(10), end: at(11) });
    await act(async () => mockSheet.choose(duration[0].id));
    expect(screen.getByTestId("tirador-end", { includeHiddenElements: true })).toBeTruthy();
    await fireEvent.press(screen.getByTestId("terminar-duracion"));
    expect(screen.queryByTestId("tirador-end", { includeHiddenElements: true })).toBeNull();
  });
  it("mantener a una persona ofrece sus acciones, y con permiso se agenda fuera de la jornada", async () => {
    const onResourceAction = jest.fn();
    const onSlotPress = jest.fn();
    await renderVaho(<ResourceDayGrid {...props} offHours onSlotPress={onSlotPress} resourceActions={() => [{ id: "block", label: "Bloquear" }]} onResourceAction={onResourceAction} />);
    await fireEvent(screen.getByRole("tab", { name: "Emilio Rojas" }), "longPress");
    expect(mockSheet.items.map(({ label }) => label)).toEqual(["Bloquear"]);
    mockSheet.choose(mockSheet.items[0].id);
    expect(onResourceAction).toHaveBeenCalledWith(TEAM[0], "block");
    await fireEvent.press(screen.getByTestId("fuera-480", { includeHiddenElements: true }));
    expect(onSlotPress).toHaveBeenCalledWith({ resourceId: "e", start: at(8), isWorking: false });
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
