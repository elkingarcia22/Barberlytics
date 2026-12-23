import { fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { renderVaho } from "~/test/render";
import { Button } from "~/vaho/primitives";
import { Field } from "./Field";
import { FormFocusScope, useFocusFirstError } from "./FormFocusScope";
import { FormSheet } from "./FormSheet";
import { Input } from "./Input";

function Submit({ onOk }: { onOk: () => void }) {
  const check = useFocusFirstError();
  return <Button onPress={() => !check() && onOk()}>Guardar</Button>;
}

describe("formularios", () => {
  test("al enviar con errores no guarda y anuncia una vez cuántos hay", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const onOk = jest.fn();
    await renderVaho(
      <FormFocusScope>
        <Field label="Nombre" error="Escribe el nombre"><Input /></Field>
        <Field label="Correo" error="Falta la arroba"><Input /></Field>
        <Submit onOk={onOk} />
      </FormFocusScope>,
    );
    await fireEvent.press(screen.getByText("Guardar"));
    expect(onOk).not.toHaveBeenCalled();
    expect(announce.mock.calls).toEqual([["Faltan corregir 2 campos. Nombre: Escribe el nombre"]]);
  });

  test("si guardar falla, la hoja conserva lo escrito", async () => {
    await renderVaho(
      <FormSheet title="Crear cliente" submitLabel="Crear" onSubmit={() => Promise.reject(new Error("sin red"))}>
        <Field label="Nombre"><Input defaultValue="Mateo" /></Field>
      </FormSheet>,
    );
    await fireEvent.press(screen.getByText("Crear"));
    expect(screen.getByDisplayValue("Mateo")).toBeTruthy();
  });
});

test("FormSheet: la tecla de retorno no guarda con el botón apagado, ni si la hoja lo pide", async () => {
  const save = jest.fn();
  const sheet = (props: { disabled?: boolean; submitOnReturn?: boolean }) => (
    <FormSheet title="Cobrar" submitLabel="Cobrar" onSubmit={save} {...props}>
      <Field label="Referencia">
        <Input />
      </Field>
    </FormSheet>
  );
  const { rerender } = await renderVaho(sheet({ disabled: true }));
  await fireEvent(screen.getByLabelText("Referencia"), "submitEditing");
  expect(save).not.toHaveBeenCalled();
  await rerender(sheet({ submitOnReturn: false }));
  await fireEvent(screen.getByLabelText("Referencia"), "submitEditing");
  expect(save).not.toHaveBeenCalled();
  await rerender(sheet({}));
  await fireEvent(screen.getByLabelText("Referencia"), "submitEditing");
  expect(save).toHaveBeenCalledTimes(1);
});
