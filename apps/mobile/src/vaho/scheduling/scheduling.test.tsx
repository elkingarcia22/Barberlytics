import { fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { renderVaho } from "~/test/render";
import { DayStrip } from "./DayStrip";
import { TimeSlotGroups } from "./TimeSlotGroups";
import { TimeSlotPicker } from "./TimeSlotPicker";

const MONDAY = new Date(2026, 11, 21);
const at = (date: number, hours: number) => new Date(2026, 11, date, hours);

test("DayStrip: dice el punto, y un día cerrado no se elige", async () => {
  const onChange = jest.fn();
  await renderVaho(<DayStrip first={MONDAY} count={7} value={MONDAY} onValueChange={onChange} marked={new Set(["2026-12-22"])} isDayDisabled={(day) => day.getDay() === 0} />);
  await fireEvent.press(screen.getByLabelText(/^domingo, 27/));
  await fireEvent.press(screen.getByLabelText(/^lunes, 21/));
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText(/^martes, 22.*, con citas$/));
  expect(onChange).toHaveBeenCalledWith(new Date(2026, 11, 22));
});

test("TimeSlotGroups: esconde la franja vacía y no repite la elegida", async () => {
  const onPick = jest.fn();
  const options = [
    { time: "09:00", label: "9:00", selected: true },
    { time: "09:30", label: "9:30", disabled: true },
    { time: "10:00", label: "10:00" },
  ];
  await renderVaho(<TimeSlotGroups onPick={onPick} groups={[{ id: "m", label: "Mañana", options }, { id: "n", label: "Noche", options: [] }]} />);
  expect(screen.queryByText("Noche")).toBeNull();
  for (const label of ["9:00", "9:30", "10:00"]) await fireEvent.press(screen.getByLabelText(label));
  expect(onPick.mock.calls).toEqual([["10:00"]]);
});

describe("TimeSlotPicker", () => {
  // El lunes hay de 9 a 12; el martes, nada.
  const props = { onValueChange: jest.fn(), startDate: MONDAY, startHour: 9, endHour: 14, slotMinutes: 60, hideUnavailable: true, isSlotDisabled: (date: Date) => date.getDate() === 22 || date.getHours() >= 12 };

  test("al elegir devuelve el día con su hora y anuncia las libres", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    await renderVaho(<TimeSlotPicker {...props} value={null} />);
    expect(screen.getAllByLabelText(/m\.$/)).toHaveLength(3);
    await fireEvent.press(screen.getByLabelText(/^10:00/));
    expect(props.onValueChange).toHaveBeenCalledWith(at(21, 10));
    await fireEvent.press(screen.getByLabelText(/^martes, 22/));
    expect(announce).toHaveBeenLastCalledWith("Sin horas libres");
    expect(screen.getByText("Sin horas libres este día.")).toBeTruthy();
  });

  test("la hora ya elegida sigue a la vista aunque se ocupe", async () => {
    await renderVaho(<TimeSlotPicker {...props} value={at(22, 10)} />);
    expect(screen.getByLabelText(/^10:00/)).toBeTruthy();
  });

  test("cargando no enseña horas ni anuncia", async () => {
    await renderVaho(<TimeSlotPicker {...props} value={null} loading />);
    expect(screen.getByLabelText("Cargando las horas")).toBeTruthy();
    expect(screen.queryByLabelText(/^10:00/)).toBeNull();
  });
});
