import { describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, screen } from "@/test/render";
import { iconComponent } from "@/icons";
import { AppSidebar } from "./AppSidebar";
import type { NavEntry } from "./appShellData";
import { ShellConfigContext, resolveShellConfig } from "./shellConfig";

const icon = iconComponent("users");
const FULL: readonly NavEntry[] = [
  { kind: "item", id: "guias", label: "Guías", icon, children: [{ id: "temas", label: "Temas" }] },
  { kind: "item", id: "piezas", label: "Piezas", icon, children: [{ id: "boton", label: "Botón" }, { id: "hoja", label: "Hoja" }] },
];
const FILTERED: readonly NavEntry[] = [FULL[0], { kind: "item", id: "piezas", label: "Piezas", icon, children: [{ id: "boton", label: "Botón" }] }];

const sidebar = (navigation: readonly NavEntry[], activeNavId: string) => (
  <ShellConfigContext.Provider value={resolveShellConfig({ navigation, activeNavId })}>
    <AppSidebar collapsed={false} mobileOpen mode="workspace" onModeChange={vi.fn()} onToggleCollapse={vi.fn()} onOpenFeedback={vi.fn()} />
  </ShellConfigContext.Provider>
);
const section = (name: string) => screen.getByRole("button", { name, expanded: undefined });

describe("secciones del menú lateral", () => {
  test("cambiar el árbol en la misma pantalla no reabre la sección que se cerró", async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(sidebar(FULL, "temas"));
    expect(section("Guías")).toHaveAttribute("aria-expanded", "true");
    await user.click(section("Guías"));
    rerender(sidebar(FILTERED, "temas"));
    expect(section("Guías")).toHaveAttribute("aria-expanded", "false");
  });

  test("ir a otra pantalla abre su sección, también si llega al árbol después", () => {
    const { rerender } = renderWithProviders(sidebar(FILTERED, "temas"));
    rerender(sidebar(FILTERED, "hoja"));
    expect(section("Piezas")).toHaveAttribute("aria-expanded", "false");
    rerender(sidebar(FULL, "hoja"));
    expect(section("Piezas")).toHaveAttribute("aria-expanded", "true");
  });
});
