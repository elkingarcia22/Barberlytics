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
  test("todas son botones a la vista, también la apagada, y la descripción sale", () => {
    show();
    expect(screen.getByRole("button", { name: "Copiar semana" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Nuevo horario" })).toBeInTheDocument();
    expect(screen.getByText("Quién trabaja cada día.")).toBeInTheDocument();
    expect(document.querySelector("[data-action-fab]")).toBeNull();
  });
});

describe("PageActions en el teléfono", () => {
  useCompactViewportInTests();

  test("la principal es el botón redondo, el resto va en el «⋯» y lo apagado sin motivo no se ofrece", async () => {
    const user = userEvent.setup();
    show();
    expect(screen.queryByText("Quién trabaja cada día.")).toBeNull();
    expect(screen.queryByRole("button", { name: "Copiar semana" })).toBeNull();
    const fab = await screen.findByRole("button", { name: "Nuevo horario" });
    expect(fab.closest("[data-action-fab]")).not.toBeNull();
    await user.click(fab);
    expect(create).toHaveBeenCalledTimes(1);
    await user.click(await screen.findByTestId("screen-menu"));
    expect(screen.queryByText("Guardar")).toBeNull();
    await user.click(await screen.findByText("Copiar semana"));
    expect(copy).toHaveBeenCalledTimes(1);
  });
});
