import { expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl } from "./SegmentedControl";

const OPTIONS = [
  { value: "appointment", label: "Cita" },
  { value: "block", label: "Bloqueo" },
];

test("el elegido se distingue aunque el panel sea de vidrio: lleva el tinte de marca, no una superficie", () => {
  render(<SegmentedControl options={OPTIONS} value="appointment" ariaLabel="Qué crear" />);

  const chosen = screen.getByRole("radio", { name: "Cita" });
  expect(chosen).toBeChecked();
  expect(chosen).toHaveClass("bg-primary/[0.12]");
  // El vidrio vuelve transparente una superficie dentro de otra.
  expect(chosen).not.toHaveClass("bg-surface");
  expect(screen.getByRole("radio", { name: "Bloqueo" })).not.toHaveClass("bg-primary/[0.12]");
});

test("al tocar otro avisa con su valor", async () => {
  const onChange = vi.fn();
  render(<SegmentedControl options={OPTIONS} value="appointment" onChange={onChange} ariaLabel="Qué crear" />);

  await userEvent.click(screen.getByRole("radio", { name: "Bloqueo" }));

  expect(onChange).toHaveBeenCalledWith("block");
});
