import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";
import { SettingsSwitch } from "~/vaho/forms";
import { DrawerSection, RecordScreen } from "~/vaho/overlays";
import { Text } from "~/vaho/typography";

import { PanelField } from "./PanelField";
import { openInlineList } from "./inlineList";

describe("piezas de panel", () => {
  beforeEach(() => jest.clearAllMocks());

  test("el campo bloqueado dice por qué", async () => {
    const onOpen = jest.fn();
    await renderVaho(<PanelField eyebrow="Cliente" value="Carlos" locked lockedHint="Ya se cobró" onOpen={onOpen} testID="field" />);
    await fireEvent.press(screen.getByTestId("field"));
    expect(toast.info).toHaveBeenCalledWith("Ya se cobró", expect.anything());
    expect(onOpen).not.toHaveBeenCalled();
  });

  test("la lista es pantalla o, dentro de un modal, hoja", () => {
    const request = { title: "Barbero", options: [], value: null, onValueChange: jest.fn() };
    openInlineList(request);
    expect(router.push).toHaveBeenLastCalledWith(expect.objectContaining({ pathname: "/seleccion/[id]" }));
    openInlineList({ ...request, inSheet: true });
    expect(router.push).toHaveBeenLastCalledWith(expect.objectContaining({ pathname: "/seleccion-hoja/[id]" }));
  });

  test("tocar la fila cambia el ajuste, salvo mientras se guarda", async () => {
    const onChange = jest.fn();
    const view = await renderVaho(<SettingsSwitch label="Recordatorios" checked={false} onCheckedChange={onChange} />);
    await fireEvent.press(screen.getByText("Recordatorios"));
    expect(onChange).toHaveBeenCalledWith(true);
    await view.rerender(<SettingsSwitch label="Recordatorios" checked={false} onCheckedChange={onChange} pending />);
    await fireEvent.press(screen.getByText("Recordatorios"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test("la sección plegable guarda su contenido hasta abrirla", async () => {
    await renderVaho(
      <DrawerSection icon="settings" title="Más opciones" hint="Casi nunca se cambian" collapsible>
        <Text>Color</Text>
      </DrawerSection>,
    );
    expect(screen.queryByText("Color")).toBeNull();
    await fireEvent.press(screen.getByText("Más opciones"));
    expect(screen.getByText("Color")).toBeTruthy();
  });

  test("la ficha pasa al siguiente y se detiene en el último", async () => {
    const onOpenChange = jest.fn();
    const view = await renderVaho(<RecordScreen ids={["1", "2"]} openId="1" onOpenChange={onOpenChange} title="Carlos">{null}</RecordScreen>);
    await fireEvent.press(screen.getByLabelText("Siguiente"));
    expect(onOpenChange).toHaveBeenCalledWith("2");
    await view.rerender(<RecordScreen ids={["1", "2"]} openId="2" onOpenChange={onOpenChange} title="Mateo">{null}</RecordScreen>);
    await fireEvent.press(screen.getByLabelText("Siguiente"));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});
