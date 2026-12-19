import * as React from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field } from "@/components/forms/Field";
import { TimePicker, type TimePickerProps } from "./TimePicker";
import { isTimeAllowed, parseTimeText, timeOptions } from "./timeUtils";

const optionOf = (pattern: RegExp) => screen.getByRole("option", { name: pattern });

function Harness({ initial = "09:00", onChange, ...props }: Omit<TimePickerProps, "value" | "onChange"> & { initial?: string; onChange?: (value: string) => void }) {
  const [value, setValue] = React.useState(initial);
  return (
    <>
      <Field label="Abre">
        <TimePicker {...props} value={value} onChange={(next) => (setValue(next), onChange?.(next))} />
      </Field>
      <output>{value}</output>
      <button type="button">Otro</button>
    </>
  );
}
const field = () => screen.getByRole("combobox", { name: "Abre" });
const stored = () => screen.getByRole("status", { hidden: true }).textContent;

describe("lo escrito como hora", () => {
  test.each([
    ["9", "09:00"],
    ["930", "09:30"],
    ["0930", "09:30"],
    ["2115", "21:15"],
    ["9:05", "09:05"],
    ["9.30", "09:30"],
    ["21h15", "21:15"],
    ["9 pm", "21:00"],
    ["9:30 p. m.", "21:30"],
    ["9:30\u00a0a.\u00a0m.", "09:30"],
    ["930p", "21:30"],
    ["12 am", "00:00"],
    ["12 pm", "12:00"],
    ["21:15 pm", "21:15"],
  ])("«%s» es %s", (text, expected) => expect(parseTimeText(text)).toBe(expected));

  test.each(["", "hola", "25", "9:75", "0 pm", "13 am", "9:3", "99999"])("«%s» no se entiende", (text) => expect(parseTimeText(text)).toBeNull());

  test("la lista va de la primera a la última, las dos incluidas", () => {
    expect(timeOptions(30, "08:00", "09:30")).toEqual(["08:00", "08:30", "09:00", "09:30"]);
    expect(timeOptions(60)).toHaveLength(24);
    expect(timeOptions(30, "10:00", "09:00")).toEqual([]);
    expect(isTimeAllowed("07:59", { min: "08:00" })).toBe(false);
  });
});

describe("TimePicker", () => {
  test("se escribe y al salir queda guardada, aunque no caiga en un paso", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.clear(field());
    await user.type(field(), "915");
    await user.click(screen.getByRole("button", { name: "Otro" }));
    expect(stored()).toBe("09:15");
    expect((field() as HTMLInputElement).value).toMatch(/9:15/);
  });

  test("se elige de la lista con el ratón y con el teclado", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness min="08:00" max="11:00" onChange={onChange} />);
    await user.click(field());
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(7);
    await user.click(optionOf(/^10:30/));
    expect(stored()).toBe("10:30");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(stored()).toBe("11:00");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test("lo que no se entiende o no se puede elegir no se guarda: vuelve la de antes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness min="08:00" max="18:00" isTimeDisabled={(value) => value === "10:00"} onChange={onChange} />);
    for (const text of ["hola", "7", "10"]) {
      await user.clear(field());
      await user.type(field(), `${text}{Enter}`);
      expect((field() as HTMLInputElement).value).toMatch(/9:00/);
    }
    await user.click(field());
    expect(optionOf(/^10:00/)).toHaveAttribute("aria-disabled", "true");
    await user.click(optionOf(/^10:00/));
    expect(onChange).not.toHaveBeenCalled();
  });

  test("borrarla solo vale con «clearable»; Escape deshace lo escrito", async () => {
    const user = userEvent.setup();
    const view = render(<Harness />);
    await user.clear(field());
    await user.keyboard("{Enter}");
    expect(stored()).toBe("09:00");
    await user.type(field(), "11{Escape}");
    expect((field() as HTMLInputElement).value).toMatch(/9:00/);
    view.unmount();
    render(<Harness clearable />);
    await user.clear(field());
    await user.keyboard("{Enter}");
    expect(stored()).toBe("");
  });

  test("Enter con la lista abierta confirma la hora y no envía el formulario", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Harness />
      </form>
    );
    await user.clear(field());
    await user.type(field(), "10{Enter}");
    expect(stored()).toBe("10:00");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
