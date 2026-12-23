import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { ActionFab } from "@/components/action-rail";
import { Breadcrumbs } from "@/components/navigation";
import { PageHeader } from "@/components/utility";
import { renderWithProviders, screen, waitFor, within } from "@/test/render";
import { AdminShell } from "./AdminShell";
import type { ShellConfig } from "./shellConfig";
import { ShellHeaderSlot } from "./shellHeaderSlot";
import { ShellRailSlot } from "./shellRailSlot";

const TABS: ShellConfig["mobileTabs"] = [
  { id: "agenda", label: "Agenda", icon: "calendar", path: "/calendario" },
  { id: "clipper", label: "Clipper", icon: "sparkles", onSelect: vi.fn(), dot: true },
  { id: "mas", label: "Más", icon: "more" },
];
const originalMatchMedia = window.matchMedia;

/** El marco por debajo de 1024 px: cabecera con el título, el avatar y un solo «⋯». */
describe("AdminShell en pantalla chica", () => {
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined, addListener: () => undefined, removeListener: () => undefined, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  const show = (children: React.ReactNode, config: Partial<ShellConfig> = {}) => renderWithProviders(<AdminShell config={{ mobileTabs: TABS, ...config }}>{children}</AdminShell>);

  test("el título de la página sube a la cabecera y no se repite", async () => {
    show(<PageHeader title="Caja y movimientos del día" description="Lo cobrado hoy." />);
    const title = await screen.findByRole("heading", { level: 1, name: "Caja y movimientos del día" });
    expect(title.closest("header")).not.toBeNull();
    expect(title.className).not.toMatch(/truncate/);
    expect(screen.getAllByText("Caja y movimientos del día")).toHaveLength(1);
    expect(screen.getByText("Lo cobrado hoy.")).toBeInTheDocument();
  });

  test("con pestañas no hay botón de menú, ni campana, ni búsqueda sueltos", () => {
    show("contenido");
    expect(screen.queryByRole("button", { name: "Menú" })).toBeNull();
    expect(screen.queryByLabelText("Notificaciones")).toBeNull();
    expect(screen.getByTestId("shell-avatar")).toBeInTheDocument();
  });

  test("sin pestañas queda el botón de menú, que es la única puerta", () => {
    show("contenido", { mobileTabs: undefined });
    expect(screen.getByRole("button", { name: "Menú" })).toBeInTheDocument();
  });

  test("dentro de un detalle hay «Atrás» en vez de migas", async () => {
    show(
      <ShellHeaderSlot>
        <Breadcrumbs back items={[{ label: "Clientes", onClick: vi.fn() }, { label: "Mateo Vargas" }]} />
      </ShellHeaderSlot>
    );
    const back = await screen.findByRole("button", { name: "Volver: Clientes" });
    // Solo la cabecera: el menú de demostración también tiene un «Clientes».
    const header = within(back.closest("header")!);
    expect(header.getByText("Mateo Vargas")).toBeInTheDocument();
    expect(header.queryByText("Clientes")).toBeNull();
  });

  test("la pantalla publica sus acciones: una redonda abajo y el resto en el «⋯»", async () => {
    show(
      <ShellRailSlot><ActionFab
        selectedCount={0}
        onClearSelection={() => undefined}
        actions={[
          { id: "new", label: "Nueva cita", icon: null, scope: ["screen"], primary: true },
          { id: "print", label: "Imprimir", icon: null, scope: ["screen"] },
        ]}
      /></ShellRailSlot>
    );
    expect(screen.getByRole("button", { name: "Nueva cita" })).toBeInTheDocument();
    await userEvent.click(await screen.findByTestId("screen-menu"));
    expect(within(await screen.findByRole("dialog")).getByText("Imprimir")).toBeInTheDocument();
  });

  test("la cuenta abre una sola hoja: el segundo paso reemplaza al primero y vuelve con «Atrás»", async () => {
    const user = userEvent.setup();
    show("contenido");
    await user.click(screen.getByTestId("shell-avatar"));
    const sheet = within(await screen.findByRole("dialog"));
    await user.click(sheet.getByRole("button", { name: /^Notificaciones/ }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(sheet.getByRole("heading", { name: "Notificaciones" })).toBeInTheDocument();
    await user.click(sheet.getByRole("button", { name: "Volver" }));
    await waitFor(() => expect(sheet.getByRole("heading", { name: "Tu cuenta" })).toBeInTheDocument());
  });

  test("la pestaña de Clipper hace lo suyo en vez de navegar", async () => {
    show("contenido");
    await userEvent.click(screen.getByRole("button", { name: /^Clipper/ }));
    expect(TABS?.[1].onSelect).toHaveBeenCalled();
  });
});
