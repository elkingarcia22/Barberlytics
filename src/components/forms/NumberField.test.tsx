import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import { NumberField } from "./NumberField";

describe("NumberField", () => {
  test("un precio con punto de miles no pierde los ceros", () => {
    const onValueChange = vi.fn();
    render(<NumberField aria-label="Precio" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("Precio");
    fireEvent.change(input, { target: { value: "25.000" } });
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(25000);
  });

  test("salir sin tocar un valor con decimales no lo convierte en miles", () => {
    const onValueChange = vi.fn();
    render(<NumberField aria-label="Precio" value={1.125} onValueChange={onValueChange} />);
    fireEvent.blur(screen.getByLabelText("Precio"));
    expect(onValueChange).not.toHaveBeenCalledWith(1125);
  });
});
