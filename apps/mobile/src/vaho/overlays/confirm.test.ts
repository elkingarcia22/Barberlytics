import { Alert } from "react-native";

import { confirm } from "./confirm";

test.each([["Borrar", true], ["Cancelar", false]])("al tocar «%s» responde %s", async (label, expected) => {
  jest.spyOn(Alert, "alert").mockImplementation((_t, _m, buttons) => buttons?.find((b) => b.text === label)?.onPress?.());
  await expect(confirm({ title: "¿Borrar el servicio?", confirmLabel: "Borrar", destructive: true })).resolves.toBe(expected);
});
