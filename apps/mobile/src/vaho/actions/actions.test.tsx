import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Alert, type AlertButton } from "react-native";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";

import { DataListActionRail } from "./DataListActionRail";
import type { RailAction } from "./actionTypes";

const confirmAction = jest.fn();
const cancel = jest.fn();
const ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true, onSelect: jest.fn() },
  { id: "confirm", label: "Confirmar", icon: "check", scope: ["single", "bulk"], onSelect: confirmAction },
  { id: "move", label: "Reagendar", icon: "calendar", scope: ["single"], blockedReason: "La cita ya se cobró" },
  { id: "cancel", label: "Cancelar", icon: "close", scope: ["single", "bulk"], tone: "danger", confirm: { title: "¿Cancelar las citas?" }, onSelect: cancel },
];
const show = async (selectedCount: number, locked = false) => {
  const onClearSelection = jest.fn();
  await renderVaho(<DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={selectedCount} onClearSelection={onClearSelection} locked={locked} />);
  return onClearSelection;
};
const answer = (style: AlertButton["style"]) =>
  jest.spyOn(Alert, "alert").mockImplementation((_title, _message, buttons) => buttons?.find((button) => button.style === style)?.onPress?.());

describe("DataListActionRail", () => {
  beforeEach(() => jest.clearAllMocks());

  test("sin nada marcado las acciones de pantalla van en la cabecera", async () => {
    await show(0);
    expect(screen.getByText("Nueva cita")).toBeTruthy();
    expect(screen.queryByText("Confirmar")).toBeNull();
  });

  test("con varias marcadas quedan las de lote y hacer una sale de la selección", async () => {
    const clear = await show(3);
    expect(screen.getByText("3 seleccionadas")).toBeTruthy();
    expect(screen.queryByText("Reagendar")).toBeNull();
    await fireEvent.press(screen.getByText("Confirmar"));
    await waitFor(() => expect(clear).toHaveBeenCalled());
    expect(confirmAction).toHaveBeenCalled();
  });

  test("lo que no se puede dice por qué y conserva la selección", async () => {
    const clear = await show(1);
    await fireEvent.press(screen.getByText("Reagendar"));
    expect(toast.info).toHaveBeenCalledWith("La cita ya se cobró", expect.anything());
    expect(clear).not.toHaveBeenCalled();
  });

  test("lo destructivo pregunta: si se arrepiente no pasa nada", async () => {
    const clear = await show(1);
    answer("cancel");
    await fireEvent.press(screen.getByText("Cancelar"));
    expect(cancel).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    answer("destructive");
    await fireEvent.press(screen.getByText("Cancelar"));
    await waitFor(() => expect(cancel).toHaveBeenCalledTimes(1));
  });

  test("mientras se edita una fila la barra se quita", async () => {
    await show(1, true);
    expect(screen.queryByText("Confirmar")).toBeNull();
  });
});
