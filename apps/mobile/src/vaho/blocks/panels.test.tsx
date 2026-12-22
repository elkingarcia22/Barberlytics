import { fireEvent, screen } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { renderVaho } from "~/test/render";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { footerTiers } from "./ActionFooter";
import { PanelPageScreen, PanelScreen } from "./PanelScreens";
import { useSettingsDrawer, useTaskPanel, type SettingsDrawerProps, type TaskPanelProps } from "./panelStore";

/** La pantalla que abre el panel y, al lado, el panel: comparten la clave que viaja en la URL. */
function Beside({ open, Panel }: { open: () => void; Panel: React.ComponentType }) {
  const [shown, setShown] = React.useState(false);
  const press = () => {
    open();
    const { params } = jest.mocked(router.push).mock.calls[0][0] as unknown as { params: { id: string } };
    jest.mocked(useLocalSearchParams).mockReturnValue({ id: params.id });
    setShown(true);
  };
  return (
    <>
      <Button onPress={press}>Abrir</Button>
      {shown ? <Panel /> : null}
    </>
  );
}
function Settings({ Panel = PanelScreen, ...props }: SettingsDrawerProps & { Panel?: React.ComponentType }) {
  return <Beside open={useSettingsDrawer(props)} Panel={Panel} />;
}
function Task(props: TaskPanelProps) {
  return <Beside open={useTaskPanel(props)} Panel={PanelScreen} />;
}
const base = { title: "Configurar", dirty: false, onSave: jest.fn(), onDiscard: jest.fn() };

describe("paneles", () => {
  beforeEach(() => jest.clearAllMocks());

  test("sin cambios no se puede guardar y la salida dice «Cerrar»", async () => {
    await renderVaho(<Settings {...base} />);
    await fireEvent.press(screen.getByText("Abrir"));
    expect(screen.getByText("Todo guardado")).toBeTruthy();
    expect(screen.getByText("Cerrar")).toBeTruthy();
    await fireEvent.press(screen.getByText("Guardar"));
    expect(base.onSave).not.toHaveBeenCalled();
  });

  test("con cambios guarda y no se cierra", async () => {
    await renderVaho(<Settings {...base} dirty />);
    await fireEvent.press(screen.getByText("Abrir"));
    expect(screen.getByText("Cancelar")).toBeTruthy();
    await fireEvent.press(screen.getByText("Guardar"));
    expect(base.onSave).toHaveBeenCalledTimes(1);
    expect(router.back).not.toHaveBeenCalled();
  });

  test("la página de una regla entra en la pila", async () => {
    await renderVaho(<Settings {...base} page={{ title: "Regla", onBack: jest.fn(), content: <Text>Contenido</Text> }} />);
    await fireEvent.press(screen.getByText("Abrir"));
    expect(router.push).toHaveBeenLastCalledWith(expect.objectContaining({ pathname: "/panel/[id]/pagina" }));
  });

  test("si la pantalla quita la página, vuelve sola", async () => {
    const page = { title: "Regla", onBack: jest.fn(), content: <Text>Contenido</Text> };
    const view = await renderVaho(<Settings {...base} Panel={PanelPageScreen} page={page} />);
    await fireEvent.press(screen.getByText("Abrir"));
    expect(screen.getByText("Contenido")).toBeTruthy();
    await view.rerender(<Settings {...base} Panel={PanelPageScreen} page={null} />);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test("la tarea enseña el total y su único botón", async () => {
    const onPress = jest.fn();
    await renderVaho(<Task title="Cobrar" head={{ eyebrow: "Por cobrar", title: "Carlos Pérez" }} summary={{ label: "Total", value: "$ 45.000" }} action={{ label: "Cobrar $ 45.000", onPress }} />);
    await fireEvent.press(screen.getByText("Abrir"));
    expect(screen.getByLabelText("Total: $ 45.000")).toBeTruthy();
    await fireEvent.press(screen.getByText("Cobrar $ 45.000"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

test("el pie deja dos a la vista y lo destructivo al final del menú", () => {
  const { primary, secondary, rest } = footerTiers([
    { id: "pay", label: "Cobrar" },
    { id: "cancel", label: "Cancelar", tone: "danger" },
    { id: "receipt", label: "Recibo", menuOnly: true },
    { id: "move", label: "Reagendar" },
  ]);
  expect([primary?.id, secondary?.id, rest.map((action) => action.id)]).toEqual(["pay", "move", ["receipt", "cancel"]]);
});
