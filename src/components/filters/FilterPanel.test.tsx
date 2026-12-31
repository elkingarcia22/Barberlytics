import * as React from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppliedFilter, FilterPanel, FilterPanelAction, FilterPanelSwitch } from "./FilterPanel";

describe("FilterPanel", () => {
  test("en solo icono conserva su nombre y dice cuántos hay puestos", async () => {
    render(
      <FilterPanel count={2} onClear={vi.fn()} label="Filtros" iconOnly testId="f">
        <p>campos</p>
      </FilterPanel>
    );
    const button = screen.getByRole("button", { name: "Filtros: 2" });
    expect(button).toHaveTextContent(/^2$/);
    await userEvent.setup().click(button);
    expect(screen.getByText("campos")).toBeInTheDocument();
  });

  test("el botón dice cuántos filtros hay y «Limpiar» solo sale si hay alguno", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const { rerender } = render(
      <FilterPanel count={0} onClear={onClear} testId="f">
        <p>campos</p>
      </FilterPanel>
    );
    expect(screen.queryByTestId("f-count")).not.toBeInTheDocument();
    await user.click(screen.getByTestId("f-button"));
    expect(screen.getByText("campos")).toBeInTheDocument();
    expect(screen.queryByTestId("f-clear")).not.toBeInTheDocument();

    rerender(
      <FilterPanel count={2} onClear={onClear} testId="f">
        <p>campos</p>
      </FilterPanel>
    );
    expect(screen.getByTestId("f-count")).toHaveTextContent("2");
    await user.click(screen.getByTestId("f-clear"));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  test("un botón que lleva a otro sitio cierra el panel", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <FilterPanel count={0} onClear={vi.fn()} testId="f">
        <FilterPanelAction onClick={onClick}>Agregar condiciones</FilterPanelAction>
      </FilterPanel>
    );
    await user.click(screen.getByTestId("f-button"));
    await user.click(screen.getByRole("button", { name: "Agregar condiciones" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Agregar condiciones" })).not.toBeInTheDocument();
  });

  test("el interruptor se marca tocando su etiqueta", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [on, setOn] = React.useState(false);
      return <FilterPanelSwitch label="Solo libres" hint="Con hueco hoy" count="4" checked={on} onCheckedChange={setOn} testId="free" />;
    }
    render(<Demo />);
    await user.click(screen.getByText("Solo libres"));
    expect(screen.getByTestId("free")).toBeChecked();
  });

  test("el filtro aplicado se quita con un botón que dice cuál", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<AppliedFilter label="Etiqueta" value="VIP" onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: "Quitar VIP" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
