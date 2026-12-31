import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { renderVaho } from "~/test/render";
import { SelectionScreen } from "./SelectionScreen";
import { needsSearch, usesMenu, type SelectOption } from "./selectTypes";

const make = (count: number): SelectOption[] => Array.from({ length: count }, (_, i) => ({ value: String(i), label: `Opción ${i}` }));

describe("qué forma toma un Select", () => {
  test("menú hasta siete opciones de solo texto, pantalla desde ocho", () => {
    expect(usesMenu(make(7))).toBe(true);
    expect(usesMenu(make(8))).toBe(false);
    expect(usesMenu([{ value: "a", label: "Camilo", detail: "Libre a las 3:30 p. m." }])).toBe(false);
  });
  test("buscador desde once", () => {
    expect([needsSearch(10), needsSearch(11)]).toEqual([false, true]);
  });
});

describe("SelectionScreen", () => {
  test("en la simple, elegir guarda y vuelve", async () => {
    const onChange = jest.fn();
    await renderVaho(<SelectionScreen request={{ title: "Barbero", mode: "single", options: make(3), value: null, onValueChange: onChange }} />);
    await fireEvent.press(screen.getByLabelText("Opción 1"));
    expect(onChange).toHaveBeenCalledWith("1");
    expect(router.back).toHaveBeenCalled();
  });

  test("en la múltiple, cada toque guarda y se puede quitar", async () => {
    const onChange = jest.fn();
    await renderVaho(<SelectionScreen request={{ title: "Servicios", mode: "multiple", options: make(3), value: ["0"], onValueChange: onChange }} />);
    await fireEvent.press(screen.getByLabelText("Opción 2"));
    expect(onChange).toHaveBeenLastCalledWith(["0", "2"]);
    expect(screen.getByText("Listo (2)")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Opción 0"));
    expect(onChange).toHaveBeenLastCalledWith(["2"]);
  });

  test("busca sin tildes", async () => {
    const options = [...make(11), { value: "x", label: "Andrés Gómez" }];
    await renderVaho(<SelectionScreen request={{ title: "Barbero", mode: "single", options, value: null, onValueChange: jest.fn() }} />);
    await fireEvent.changeText(screen.getByLabelText("Buscar"), "andres gomez");
    expect(screen.getByLabelText("Andrés Gómez")).toBeTruthy();
    expect(screen.queryByLabelText("Opción 1")).toBeNull();
  });
});
