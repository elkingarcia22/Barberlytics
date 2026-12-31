import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setActionsPlacement } from "@/components/action-rail";
import { PageActionsSlotProvider, PageHeader } from "@/components/utility";
import { ScreenActions } from "./ScreenActions";

const ACTIONS = [
  { id: "create", label: "Crear cliente", icon: null, scope: ["screen"] as const, primary: true },
  { id: "rules", label: "Reglas", icon: null, scope: ["screen"] as const },
  { id: "merge", label: "Unir duplicados", icon: null, scope: ["screen"] as const },
  { id: "import", label: "Importar", icon: null, scope: ["screen"] as const, overflow: true },
  { id: "export", label: "Exportar", icon: null, scope: ["screen"] as const, overflow: true },
  { id: "note", label: "Nota", icon: null, scope: ["single"] as const },
];

afterEach(() => act(() => setActionsPlacement("rail")));

describe("ScreenActions", () => {
  it("en pantalla lleva a la cabecera las mismas acciones de pantalla que la barra", () => {
    // Arrange
    act(() => setActionsPlacement("inline"));
    // Act
    render(
      <PageActionsSlotProvider>
        <PageHeader title="Clientes" extras={null} data-testid="header" />
        <ScreenActions actions={ACTIONS} selectedCount={0} onClearSelection={() => undefined} />
      </PageActionsSlotProvider>
    );
    // Assert: la principal y la de a diario a la vista, la plegada tras «⋮»; la de un registro no
    const header = screen.getByTestId("header");
    expect(within(header).getByRole("button", { name: "Crear cliente" })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: "Reglas" })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: "Más acciones" })).toBeInTheDocument();
    expect(within(header).queryByRole("button", { name: "Nota" })).not.toBeInTheDocument();
  });

  it("en la cabecera solo cabe una secundaria: las demás van en «⋮»", async () => {
    const user = userEvent.setup();
    act(() => setActionsPlacement("inline"));
    render(
      <PageActionsSlotProvider>
        <PageHeader title="Clientes" extras={null} data-testid="header" />
        <ScreenActions actions={ACTIONS} selectedCount={0} onClearSelection={() => undefined} />
      </PageActionsSlotProvider>
    );
    expect(within(screen.getByTestId("header")).queryByRole("button", { name: "Unir duplicados" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Más acciones" }));

    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Unir duplicados", "Importar", "Exportar"]);
  });

});
