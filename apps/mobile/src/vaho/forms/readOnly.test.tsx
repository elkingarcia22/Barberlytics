import { screen, userEvent } from "@testing-library/react-native";
import { router } from "expo-router";

import { TimePicker } from "~/vaho/date/TimePicker";
import { Checkbox } from "~/vaho/selection/Checkbox";
import { MultiSelect } from "~/vaho/selection/MultiSelect";
import { RadioGroup } from "~/vaho/selection/RadioGroup";
import { Select } from "~/vaho/selection/Select";
import { Switch } from "~/vaho/selection/Switch";
import { renderVaho } from "~/test/render";
import { Field } from "./Field";
import { Input } from "./Input";
import { PhoneInput } from "./PhoneInput";

const OPTIONS = ["Centro", "Norte"].map((label) => ({ value: label.toLowerCase(), label }));
const HINT = "Solo lectura. La cita ya se cobró";
// `fireEvent` llama al `onPress` de quien envuelve el botón aunque el botón no lo tenga: aquí se toca de verdad.

beforeEach(() => jest.clearAllMocks());

describe("solo lectura", () => {
  test("el control la hereda del Field: se lee, dice por qué y no abre nada", async () => {
    await renderVaho(
      <>
        <Field label="Sede" description="La cita ya se cobró" readOnly>
          <Select options={OPTIONS} value="norte" onValueChange={jest.fn()} presentation="screen" />
        </Field>
        <Field label="Servicios" description="La cita ya se cobró" readOnly>
          <MultiSelect options={OPTIONS} value={["centro"]} onValueChange={jest.fn()} />
        </Field>
        <TimePicker label="Hora" description="La cita ya se cobró" value="09:00" onValueChange={jest.fn()} readOnly />
      </>,
    );
    for (const name of ["Sede", "Servicios", "Hora"]) {
      const control = screen.getByLabelText(name);
      expect(control.props.accessibilityHint).toBe(HINT);
      expect(control).toBeEnabled();
      await userEvent.press(control);
    }
    expect(router.push).not.toHaveBeenCalled();
  });

  test("casilla, opciones e interruptor no cambian", async () => {
    const onChange = jest.fn();
    await renderVaho(
      <>
        <Checkbox label="Avisar" checked onCheckedChange={onChange} readOnly />
        <RadioGroup aria-label="Sede" options={OPTIONS} value="centro" onValueChange={onChange} readOnly />
        <Switch label="Recordatorio" checked onCheckedChange={onChange} readOnly />
      </>,
    );
    for (const name of ["Avisar", "Norte", "Recordatorio"]) {
      const control = screen.getAllByLabelText(name)[0]!;
      expect(control.props.accessibilityHint).toBe("Solo lectura");
      await userEvent.press(control);
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  test("los de texto también la heredan, y el teléfono no ofrece cambiar de país", async () => {
    await renderVaho(
      <>
        <Field label="Nombre" readOnly>
          <Input value="Camilo" />
        </Field>
        <Field label="Celular" readOnly>
          <PhoneInput value="+573001234567" />
        </Field>
      </>,
    );
    expect(screen.getByLabelText("Nombre").props.editable).toBe(false);
    expect(screen.getByLabelText("Celular").props.editable).toBe(false);
    expect(screen.queryByLabelText(/Cambiar$/)).toBeNull();
  });
});
