import { describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { AdminShell } from "@/components/app-shell";
import { useCompactViewportInTests } from "@/test/compactViewport";
import { renderWithProviders, screen } from "@/test/render";
import { ModuleShell } from "./ModuleShell";
import { PageActions, type PageAction } from "./PageActions";

const create = vi.fn();
const copy = vi.fn();
const ACTIONS: readonly PageAction[] = [
  { id: "copy", label: "Copiar semana", icon: null, onSelect: copy },
  { id: "save", label: "Guardar", icon: null, disabled: true },
  { id: "new", label: "Nuevo horario", icon: null, primary: true, onSelect: create },
];

const show = () =>
  renderWithProviders(
    <AdminShell config={{ mobileTabs: [{ id: "agenda", label: "Agenda", icon: "calendar", path: "/calendario" }] }}>
      <ModuleShell breadcrumbs={["Horas"]} title="Horas" description="Quién trabaja cada día." phoneDescription={false} actions={<PageActions actions={ACTIONS} />}>
        contenido
      </ModuleShell>
    </AdminShell>
  );

describe("PageActions en escritorio", () => {
  test("la principal y una secundaria a la vista; el resto en «⋮», también la apagada", async () => {
    const user = userEvent.setup();
    show();
    expect(screen.getByRole("button", { name: "Copiar semana" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Nuevo horario" })).toBeInTheDocument();
    expect(screen.getByText("Quién trabaja cada día.")).toBeInTheDocument();
    expect(document.querySelector("[data-action-fab]")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Más acciones" }));
    expect(screen.getByRole("menuitem", { name: "Guardar" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("PageActions en el teléfono", () => {
  useCompactViewportInTests();

  test("la principal y la otra van en una fila sobre el contenido, y lo apagado sin motivo no se ofrece", async () => {
    const user = userEvent.setup();
    show();
    expect(screen.queryByText("Quién trabaja cada día.")).toBeNull();
    const primary = await screen.findByRole("button", { name: "Nuevo horario" });
    expect(primary.closest("[data-slot=module-shell]")).not.toBeNull();
    expect(document.querySelector("[data-action-fab]")).toBeNull();
    await user.click(primary);
    expect(create).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Copiar semana" }));
    expect(copy).toHaveBeenCalledTimes(1);
  });
});
