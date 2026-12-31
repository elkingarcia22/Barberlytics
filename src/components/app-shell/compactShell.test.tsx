import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { Bell } from "@/icons/glyphs/Bell";
import { DataListActionRail } from "@/components/action-rail";
import { Breadcrumbs } from "@/components/navigation";
import { PageHeader } from "@/components/utility";
import { fireEvent, renderWithProviders, screen, waitFor, within } from "@/test/render";
import { AdminShell } from "./AdminShell";
import { ShellMenuRow } from "./ShellMenuRows";
import type { ShellConfig } from "./shellConfig";
import { ShellHeaderSlot } from "./shellHeaderSlot";
import { ShellRailSlot } from "./shellRailSlot";

const TABS: ShellConfig["mobileTabs"] = [
  { id: "agenda", label: "Agenda", icon: "calendar", path: "/calendario" },
  { id: "clipper", label: "Clipper", icon: "sparkles", onSelect: vi.fn(), dot: true },
  { id: "mas", label: "Más", icon: "more" },
];
const CONTEXT: Partial<ShellConfig> = {
  companies: [
    { id: "ma", name: "Massachusetts", initial: "M" },
    { id: "ut", name: "Utah", initial: "U" },
  ] as ShellConfig["companies"],
  activeCompanyId: "ma",
  workspaceLabels: { entity: "Sucursal", change: "Cambiar de sucursal", list: "Tus sucursales" },
  roles: [
    { id: "owner", label: "Owner", description: "Todo" },
    { id: "front", label: "Recepción", description: "La agenda" },
  ] as ShellConfig["roles"],
  activeRoleId: "owner",
};
const originalMatchMedia = window.matchMedia;

/** El marco por debajo de 1024 px: cabecera con el título y el avatar. */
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

  test("con pestañas no hay botón de menú: van la campana y el chip de la cuenta", () => {
    show("contenido");
    expect(screen.queryByRole("button", { name: "Menú" })).toBeNull();
    expect(screen.getByRole("button", { name: "Notificaciones" })).toBeInTheDocument();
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

  test("la pantalla publica sus acciones: van en una fila dentro de ella, no en la cabecera", async () => {
    show(
      <ShellRailSlot><DataListActionRail
        selectedCount={0}
        onClearSelection={() => undefined}
        actions={[
          { id: "new", label: "Nueva cita", icon: null, scope: ["screen"], primary: true },
          { id: "print", label: "Imprimir", icon: null, scope: ["screen"] },
        ]}
      /></ShellRailSlot>
    );
    const primary = await screen.findByRole("button", { name: "Nueva cita" });
    expect(primary.closest("header")).toBeNull();
    expect(primary.closest("[data-shell-scroll]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Imprimir" })).toBeInTheDocument();
    expect(screen.queryByTestId("screen-menu")).toBeNull();
  });

  test("la campana abre los avisos en su hoja", async () => {
    show("contenido", { notifications: [{ id: "n1", title: "Cita cancelada", description: "Mateo, 5 p. m.", date: "Hoy", unread: true }] });
    const bell = screen.getByRole("button", { name: "Notificaciones" });
    expect(bell).toHaveAccessibleDescription(/1/);
    await userEvent.click(bell);
    expect(within(await screen.findByRole("dialog", { name: "Notificaciones" })).getByText("Cita cancelada")).toBeInTheDocument();
  });

  test("la campana separa lo que falta por leer de lo ya leído", async () => {
    const user = userEvent.setup();
    const notice = (id: string, title: string, unread: boolean) => ({ id, title, description: "Mateo, 5 p. m.", date: "Hoy", unread });
    show("contenido", { notifications: [notice("n1", "Cita cancelada", true), notice("n2", "Reserva nueva", false)], onMarkAllNotificationsRead: vi.fn() });
    await user.click(screen.getByRole("button", { name: "Notificaciones" }));
    const sheet = within(await screen.findByRole("dialog", { name: "Notificaciones" }));
    expect(sheet.getByText("Cita cancelada")).toBeInTheDocument();
    expect(sheet.queryByText("Reserva nueva")).toBeNull();
    await user.click(sheet.getByRole("tab", { name: /^Leídas/ }));
    expect(sheet.getByText("Reserva nueva")).toBeInTheDocument();
    expect(sheet.queryByText("Cita cancelada")).toBeNull();
    expect(sheet.queryByTestId("notifications-read-all")).toBeNull();
  });

  test("el menú se cierra al empujarlo hacia la izquierda, no al bajar por él", async () => {
    show("contenido");
    const panel = document.querySelector("aside")!;
    const drag = (to: { clientX: number; clientY: number }) => {
      fireEvent.touchStart(panel, { touches: [{ clientX: 200, clientY: 300 }] });
      fireEvent.touchMove(panel, { touches: [to] });
      fireEvent.touchEnd(panel, { touches: [] });
    };
    await userEvent.click(screen.getAllByRole("button", { name: "Más" }).at(-1)!);
    expect(panel).not.toHaveAttribute("inert");
    drag({ clientX: 190, clientY: 100 });
    expect(panel).not.toHaveAttribute("inert");
    drag({ clientX: 60, clientY: 310 });
    await waitFor(() => expect(panel).toHaveAttribute("inert"));
    expect(panel.style.transform).toBe("");
  });

  test("lo demás de la cabecera ancha va en el menú: ayuda, procesos, lo propio y «Enviar comentarios»", async () => {
    const user = userEvent.setup();
    const onNews = vi.fn();
    show("contenido", { menuRows: <ShellMenuRow icon={null} label="Marcar entrada" onSelect={onNews} />, helpActions: [{ id: "guides", label: "Guías", icon: Bell, onSelect: vi.fn() }] });
    await user.click(screen.getAllByRole("button", { name: "Más" }).at(-1)!);
    const names = screen.getAllByRole("button").map((button) => button.textContent ?? "");
    const at = (label: string) => names.findIndex((name) => name.startsWith(label));
    const order = ["Ayuda", "Centro de procesos", "Marcar entrada", "Enviar comentarios"].map(at);
    expect(order[0]).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    await user.click(screen.getByRole("button", { name: "Ayuda" }));
    expect(within(await screen.findByRole("dialog", { name: "Ayuda" })).getByRole("button", { name: "Guías" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click(screen.getByRole("button", { name: "Marcar entrada" }));
    await waitFor(() => expect(onNews).toHaveBeenCalled());
  });

  test("el avatar dice la sucursal y el rol, y desde ahí se cambian", async () => {
    const user = userEvent.setup();
    const onSelectCompany = vi.fn();
    const onSelectRole = vi.fn();
    show("contenido", { ...CONTEXT, onSelectCompany, onSelectRole });
    const openPage = async (row: RegExp) => {
      await user.click(screen.getByRole("button", { name: /Sucursal: Massachusetts\. Rol: Owner$/ }));
      const sheet = within(await screen.findByRole("dialog"));
      await user.click(sheet.getByRole("button", { name: row }));
      expect(sheet.getByRole("button", { name: "Volver" })).toBeInTheDocument();
      return sheet;
    };
    expect(screen.getByTestId("shell-avatar")).toHaveTextContent("MassachusettsOwner");
    const branches = await openPage(/^Massachusetts/);
    // La sucursal y el rol van por separado: cada lista trae solo lo suyo.
    expect(branches.queryByRole("button", { name: /^Recepción/ })).toBeNull();
    await user.click(branches.getByRole("button", { name: /^Utah/ }));
    await waitFor(() => expect(onSelectCompany).toHaveBeenCalledWith("ut"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click((await openPage(/^Owner/)).getByRole("button", { name: /^Recepción/ }));
    await waitFor(() => expect(onSelectRole).toHaveBeenCalledWith("front"));
  });

  test("con una sola sucursal y un solo rol se leen, pero no hay nada que cambiar", async () => {
    show("contenido", { ...CONTEXT, companies: CONTEXT.companies?.slice(0, 1), roles: CONTEXT.roles?.slice(0, 1) });
    expect(screen.getByTestId("shell-avatar")).toHaveTextContent("MassachusettsOwner");
    await userEvent.click(screen.getByTestId("shell-avatar"));
    const sheet = within(await screen.findByRole("dialog"));
    for (const name of [/^Massachusetts/, /^Owner/]) expect(sheet.getByRole("button", { name })).toBeDisabled();
  });

  test("la pestaña de Clipper hace lo suyo en vez de navegar", async () => {
    show("contenido");
    // El conmutador del menú también se llama Clipper: es el que lleva `aria-pressed`.
    const tab = screen.getAllByRole("button", { name: /^Clipper/ }).find((button) => !button.hasAttribute("aria-pressed"));
    await userEvent.click(tab!);
    expect(TABS?.[1].onSelect).toHaveBeenCalled();
  });
});
