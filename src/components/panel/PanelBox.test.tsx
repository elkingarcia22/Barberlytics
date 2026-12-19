import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Stat } from "@/components/layout";
import { SearchField } from "@/components/search";
import { PanelBox, PanelBoxHead } from "./PanelBox";

describe("PanelBox", () => {
  test("es una lista cuando se pide, con sus filas", () => {
    render(
      <PanelBox as="ul" divided>
        <li>Corte</li>
        <li>Barba</li>
      </PanelBox>
    );
    expect(screen.getByRole("list")).toHaveAttribute("data-slot", "panel-box");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  test("como etiqueta, tocar el texto acciona su control", async () => {
    render(
      <PanelBox as="label">
        <PanelBoxHead title="Con su hijo" description="La misma hora" action={<input type="checkbox" />} />
      </PanelBox>
    );
    await userEvent.click(screen.getByText("Con su hijo"));
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});

test("Stat muestra con qué se compara la cifra", () => {
  render(<Stat label="Citas" hint="Suele tener 12" tone="warning">8</Stat>);
  expect(screen.getByText("Suele tener 12")).toBeInTheDocument();
  expect(screen.getByText("8")).toHaveClass("text-warning-text");
});

test("SearchField con onClear: el botón está aunque no haya nada escrito y cierra", async () => {
  const onClear = vi.fn();
  render(<SearchField value="" onChange={() => undefined} placeholder="Buscar cita" onClear={onClear} clearLabel="Cerrar" />);
  await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(onClear).toHaveBeenCalledOnce();
});
