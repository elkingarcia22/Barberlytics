import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import { Alert, PixelRatio, type AlertButton } from "react-native";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";

import { ActionsSheetPanel } from "./ActionsSheet";
import { actionGroups } from "./actionGroups";
import { DataListActionRail } from "./DataListActionRail";
import { ScreenActionsRow } from "./ScreenActionsRow";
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

  test("sin nada marcado no pinta nada: las de la pantalla van en su fila", async () => {
    await show(0);
    expect(screen.queryByLabelText("Nueva cita")).toBeNull();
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

describe("la hoja de «Más acciones»", () => {
  const refresh = jest.fn();
  const SCREEN: readonly RailAction[] = [
    ACTIONS[0],
    { id: "wipe", label: "Borrar todo", icon: "close", scope: ["screen"], tone: "danger", onSelect: jest.fn() },
    { id: "rules", label: "Reglas", icon: "settings", scope: ["screen"], group: "settings", onSelect: jest.fn() },
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: refresh },
    { id: "block", label: "Bloquear un rato", icon: "lock", scope: ["screen"], blockedReason: "Sin conexión", onSelect: jest.fn() },
    { id: "late", label: "Van tarde", icon: "clock", scope: ["screen"], filter: true, active: true, onSelect: jest.fn() },
  ];

  test("ordena por grupos: ver, acciones, ajustes y lo peligroso al final", () => {
    expect(actionGroups(SCREEN).map(({ title, actions }) => [title, actions.map(({ id }) => id)])).toEqual([
      ["Ver", ["late"]],
      ["Acciones", ["refresh", "block"]],
      ["Ajustes", ["rules"]],
      [undefined, ["wipe"]],
    ]);
  });

  test("con un solo grupo no hay título que repetir", () => {
    expect(actionGroups([SCREEN[3]])).toEqual([{ id: "do", actions: [SCREEN[3]] }]);
  });

  test("tocar una acción cierra la hoja y la hace", async () => {
    const close = jest.fn();
    await renderVaho(<ActionsSheetPanel title="Citas" actions={SCREEN} onBeforeAction={close} />);
    await fireEvent.press(screen.getByLabelText("Actualizar"));
    expect(close).toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
  });

  test("lo que no se puede dice por qué en la fila y no cierra la hoja", async () => {
    const close = jest.fn();
    await renderVaho(<ActionsSheetPanel title="Citas" actions={SCREEN} onBeforeAction={close} />);
    expect(screen.getByText("Sin conexión")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Bloquear un rato"));
    expect(close).not.toHaveBeenCalled();
  });

  test("«⋮» abre la hoja y dice cuántas filas lleva", async () => {
    await renderVaho(<ScreenActionsRow title="Citas" actions={SCREEN} />);
    await fireEvent.press(screen.getByLabelText("Más acciones"));
    // Cinco filas con la letra al doble, que es la escala del simulador de Jest.
    expect(router.push).toHaveBeenCalledWith({ pathname: "/acciones/[id]", params: { id: expect.any(String), rows: String(5 * PixelRatio.getFontScale()) } });
  });
});

describe("ScreenActionsRow", () => {
  const action = (id: string, over: Partial<RailAction> = {}): RailAction => ({ id, label: id, icon: "refresh", scope: ["screen"], onSelect: jest.fn(), ...over });

  test("la principal lleva su nombre para el lector y se hace al tocarla", async () => {
    await renderVaho(<ScreenActionsRow actions={ACTIONS} />);
    await fireEvent.press(screen.getByLabelText("Nueva cita"));
    expect(ACTIONS[0].onSelect).toHaveBeenCalled();
    expect(screen.queryByLabelText("Más acciones")).toBeNull();
  });

  test("con una sola más, va directa; con dos, en «Más acciones»", async () => {
    const refresh = action("Actualizar");
    const view = await renderVaho(<ScreenActionsRow actions={[ACTIONS[0], refresh]} />);
    await fireEvent.press(screen.getByLabelText("Actualizar"));
    expect(refresh.onSelect).toHaveBeenCalled();
    await view.rerender(<ScreenActionsRow actions={[ACTIONS[0], refresh, action("Cargar")]} />);
    expect(screen.getByLabelText("Más acciones")).toBeTruthy();
    expect(screen.queryByLabelText("Actualizar")).toBeNull();
  });

  test("los filtros tienen su botón, no van en el menú", async () => {
    const filters = action("filters", { label: "Filtros", icon: "filter", value: "2 puestos" });
    await renderVaho(<ScreenActionsRow actions={[ACTIONS[0], filters]} />);
    await fireEvent.press(screen.getByLabelText("Filtros, 2 puestos"));
    expect(filters.onSelect).toHaveBeenCalled();
    expect(screen.queryByLabelText("Más acciones")).toBeNull();
  });

  test("si la principal no se puede, tocarla dice por qué", async () => {
    const blocked = action("Vender", { primary: true, blockedReason: "Sin conexión" });
    await renderVaho(<ScreenActionsRow actions={[blocked]} />);
    await fireEvent.press(screen.getByLabelText("Vender"));
    expect(toast.info).toHaveBeenCalledWith("Sin conexión", expect.anything());
    expect(blocked.onSelect).not.toHaveBeenCalled();
  });

  test("sin acciones no ocupa sitio", async () => {
    await renderVaho(<ScreenActionsRow actions={[]} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
