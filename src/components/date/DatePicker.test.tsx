import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import { Field } from "@/components/forms";

import { DatePicker, type DatePickerProps } from "./DatePicker";

const BIRTH = new Date(1990, 2, 15);

function Harness({ initial = null, onChange, ...props }: Omit<DatePickerProps, "value"> & { initial?: Date | null }) {
  const [value, setValue] = React.useState<Date | null>(initial);
  return (
    <Field label="Nacimiento" error={props.error}>
      <DatePicker
        {...props}
        error={undefined}
        value={value}
        onChange={(date) => {
          setValue(date ?? null);
          onChange?.(date);
        }}
      />
    </Field>
  );
}

describe("DatePicker", () => {
  test("dentro de Field, la etiqueta y el error llegan al botón", () => {
    render(<Harness error="Elige la fecha" />);
    const trigger = screen.getByLabelText("Nacimiento");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Elige la fecha");
  });

  test("abre en el mes de la fecha guardada y deja elegir otro día", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={BIRTH} onChange={onChange} pickYear maxDate={new Date()} />);
    await user.click(screen.getByLabelText("Nacimiento"));
    expect(screen.getAllByRole("combobox").map((item) => item.textContent)).toEqual([expect.stringMatching(/mar/i), "1990"]);
    await user.click(screen.getByRole("button", { name: /20/ }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(1990, 2, 20));
  });

  test("solo con «clearable» se puede quitar, y el foco vuelve al campo", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { unmount } = render(<Harness initial={BIRTH} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    unmount();
    render(<Harness initial={BIRTH} onChange={onChange} clearable />);
    await user.click(screen.getByRole("button", { name: /quitar la fecha|remove the date/i }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(screen.getByLabelText("Nacimiento")).toHaveFocus();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
