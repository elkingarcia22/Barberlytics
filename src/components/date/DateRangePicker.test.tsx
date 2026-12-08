import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateRangePicker } from "./DateRangePicker";

const PRESETS = [
  { id: "1", label: "1 mes" },
  { id: "3", label: "Trimestre" },
];

describe("DateRangePicker con atajos", () => {
  it("muestra el atajo puesto y deja elegir otro desde el mismo filtro", async () => {
    // Arrange
    const user = userEvent.setup();
    const onPresetChange = vi.fn();
    render(<DateRangePicker presets={PRESETS} preset="1" onPresetChange={onPresetChange} presetsLabel="Periodo" />);
    // Act
    await user.click(screen.getByRole("button", { name: "1 mes" }));
    await user.click(await screen.findByRole("button", { name: "Trimestre" }));
    // Assert
    expect(onPresetChange).toHaveBeenCalledWith("3");
  });
});
