import { fireEvent, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import { renderVaho } from "~/test/render";
import { SwipeRow } from "./SwipeRow";

// El gesto se prueba con el dedo en e2e/swipe-row.spec.ts; aquí, la vía del lector de pantalla.
describe("SwipeRow", () => {
  test("el lector alcanza la fila y todas sus acciones sin deslizar", async () => {
    const onPress = jest.fn();
    const confirm = jest.fn();
    const cancel = jest.fn();
    await renderVaho(
      <SwipeRow
        rowLabel="Mateo Vargas, 11:15"
        onPress={onPress}
        leading={[{ id: "confirm", label: "Confirmar", icon: "check", onPress: confirm }]}
        trailing={[{ id: "cancel", label: "Cancelar", icon: "close", tone: "danger", onPress: cancel }]}
      >
        <Text>Mateo Vargas</Text>
      </SwipeRow>,
    );
    const row = screen.getByLabelText("Mateo Vargas, 11:15");
    const act = (actionName: string) => fireEvent(row, "accessibilityAction", { nativeEvent: { actionName } });
    await act("activate");
    await act("confirm");
    await act("cancel");
    expect([onPress, confirm, cancel].map((fn) => fn.mock.calls.length)).toEqual([1, 1, 1]);
  });
});
