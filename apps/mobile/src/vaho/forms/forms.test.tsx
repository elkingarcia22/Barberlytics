import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { AccessibilityInfo, Platform } from "react-native";

import { renderVaho } from "~/test/render";
import { Button } from "~/vaho/primitives";
import { Checkbox, RadioGroup, Select } from "~/vaho/selection";
import { Field } from "./Field";
import { FormFocusScope, useFocusFirstError } from "./FormFocusScope";
import { FormSheet } from "./FormSheet";
import { Input } from "./Input";

function Submit({ onOk }: { onOk: () => void }) {
  const check = useFocusFirstError();
  return <Button onPress={() => !check() && onOk()}>Guardar</Button>;
}

const spyAnnounce = () => {
  const announce = Platform.OS === "ios" ? jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions") : jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  announce.mockClear();
  return announce.mockImplementation(() => undefined) as jest.SpyInstance<void, [string, ...unknown[]]>;
};

describe("formularios", () => {
  test("al enviar con errores no guarda y anuncia una vez cuántos hay", async () => {
    const announce = spyAnnounce();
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
    expect(announce.mock.calls.map(([message]) => message)).toEqual(["Faltan corregir 2 campos. Nombre: Escribe el nombre"]);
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

describe("FormSheet: al fallar el envío va al primer error", () => {
  const OPTIONS = [{ value: "a", label: "Uno" }, { value: "b", label: "Dos" }];
  function Sheet({ children }: { children: (error?: string) => React.ReactNode }) {
    const [error, setError] = React.useState<string>();
    const save = async () => {
      setError("Falta elegir");
      throw new Error("validación");
    };
    return <FormSheet title="Crear" submitLabel="Crear" onSubmit={save}>{children(error)}</FormSheet>;
  }

  test.each([
    ["Select", <Select key="c" value={null} onValueChange={jest.fn()} options={Array.from({ length: 30 }, (_, i) => ({ value: `${i}`, label: `Opción ${i}` }))} />, /^Origen/],
    ["Checkbox", <Checkbox key="c" description="Lo pide la ley" />, /^Origen/],
    ["RadioGroup", <RadioGroup key="c" options={OPTIONS} aria-label="Origen" />, "Uno"],
  ])("un %s: el lector llega al control y oye el error", async (_name, control, label) => {
    const announce = spyAnnounce();
    const send = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent").mockImplementation(() => undefined);
    send.mockClear();
    await renderVaho(<Sheet>{(error) => <><Field label="Nombre"><Input /></Field><Field label="Origen" error={error}>{control}</Field></>}</Sheet>);
    await fireEvent.press(screen.getByRole("button", { name: "Crear" }));
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(expect.anything(), "focus");
    expect(screen.getByLabelText(label).props.accessibilityHint).toMatch(/^Falta elegir/);
    expect(announce.mock.calls.map(([message]) => message)).toEqual(["Falta corregir un campo. Origen: Falta elegir"]);
  });

  test("sin campos con error, un fallo al guardar no mueve nada ni anuncia", async () => {
    const announce = spyAnnounce();
    await renderVaho(<Sheet>{() => <Field label="Nombre"><Input /></Field>}</Sheet>);
    await fireEvent.press(screen.getByRole("button", { name: "Crear" }));
    expect(announce).not.toHaveBeenCalled();
  });
});
