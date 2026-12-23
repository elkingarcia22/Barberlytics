import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { ActionSheetPanel } from "./ActionSheetPanel";
import { plainLabel } from "./actionSheetTypes";

test("elegir cierra la hoja y ejecuta la opción", async () => {
  const onClose = jest.fn();
  const onPress = jest.fn();
  await renderVaho(<ActionSheetPanel request={{ title: "Cita de Andrés", options: [{ label: "Reagendar", onPress }] }} onClose={onClose} />);
  await fireEvent.press(screen.getByText("Reagendar"));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("la opción que no aplica se ve y no responde", async () => {
  const onPress = jest.fn();
  await renderVaho(<ActionSheetPanel request={{ options: [{ label: "Reagendar", disabled: true, onPress }] }} onClose={jest.fn()} />);
  expect(screen.getByRole("button", { name: "Reagendar" })).toBeDisabled();
  await fireEvent.press(screen.getByText("Reagendar"));
  expect(onPress).not.toHaveBeenCalled();
});

test("en el iPhone la marca y los puntos suspensivos van en el texto", () => {
  const onPress = jest.fn();
  expect(plainLabel({ label: "Nombre", checked: true, onPress })).toBe("Nombre ✓");
  expect(plainLabel({ label: "Avisar", opens: true, onPress })).toBe("Avisar…");
  expect(plainLabel({ label: "Cobrar", onPress })).toBe("Cobrar");
});
