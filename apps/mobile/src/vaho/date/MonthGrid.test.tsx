import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { MonthGrid } from "./MonthGrid";
import { monthTitle, monthWeeks } from "./monthDays";

const day = (month: number, date: number, year = 2026) => new Date(year, month - 1, date);

beforeEach(() => jest.useFakeTimers({ now: day(12, 22) }));
afterEach(() => jest.useRealTimers());

test("las semanas van de lunes a domingo y cubren el mes", () => {
  const weeks = monthWeeks(day(12, 1));
  expect(weeks[0][0]).toEqual(day(11, 30));
  expect(weeks.at(-1)?.at(-1)).toEqual(day(1, 3, 2027));
  expect(monthWeeks(day(2, 1, 2027))).toHaveLength(4);
  expect(monthTitle(day(12, 1))).toBe("Diciembre de 2026");
});

test("elegir un día lo devuelve, y uno fuera de los límites no", async () => {
  const onPick = jest.fn();
  await renderVaho(<MonthGrid value={null} initial={day(12, 22)} min={day(12, 22)} onPick={onPick} />);
  await fireEvent.press(screen.getByLabelText("lunes, 21 de diciembre"));
  expect(onPick).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText("miércoles, 23 de diciembre"));
  expect(onPick).toHaveBeenCalledWith(day(12, 23));
});

test("pasa de mes y no deja ir a uno sin días para elegir", async () => {
  await renderVaho(<MonthGrid value={day(12, 27)} initial={day(12, 27)} min={day(12, 22)} max={day(1, 8, 2027)} onPick={jest.fn()} />);
  expect(screen.getByLabelText("Mes anterior")).toBeDisabled();
  await fireEvent.press(screen.getByLabelText("Mes siguiente"));
  expect(screen.getByText("Enero de 2027")).toBeTruthy();
  expect(screen.getByLabelText("Mes siguiente")).toBeDisabled();
});

test("si el día cambia desde fuera, enseña su mes", async () => {
  const view = await renderVaho(<MonthGrid stretch value={day(12, 22)} initial={day(12, 22)} onPick={jest.fn()} />);
  expect(screen.getByText("Diciembre de 2026")).toBeOnTheScreen();
  await view.rerender(<MonthGrid stretch value={day(1, 4, 2027)} initial={day(12, 22)} onPick={jest.fn()} />);
  expect(screen.getByText("Enero de 2027")).toBeOnTheScreen();
});
