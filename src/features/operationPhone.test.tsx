import { describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { useCompactViewportInTests } from "@/test/compactViewport";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { SettingsSectionPage } from "@/features/settings/SettingsSectionPage";
import { TeamHomePage } from "@/features/team/TeamHomePage";
import { WorkHoursPage } from "@/features/team/WorkHoursPage";
import { RegisterCloseDrawer } from "@/features/transactions/RegisterCloseDrawer";
import { TransactionsPage } from "@/features/transactions/TransactionsPage";

const TOKEN = "mock-acc_admin-test";

function show(route: string) {
  db.sessions.set(TOKEN, "acc_admin");
  return renderWithProviders(
    <Routes>
      <Route path="/transacciones" element={<TransactionsPage />} />
      <Route path="/usuarios/horarios" element={<WorkHoursPage />} />
      <Route path="/usuarios" element={<TeamHomePage />} />
      <Route path="/usuarios/miembros/:id" element={<p>ficha abierta</p>} />
      <Route path="/configuracion/:seccion" element={<SettingsSectionPage />} />
    </Routes>,
    { route, token: TOKEN }
  );
}

/** Las pantallas de operación por debajo de 1024 px: lo que cambia de forma, no de tamaño. */
describe("operación en el teléfono", () => {
  useCompactViewportInTests();

  test("Transacciones: los filtros no están a la vista, van dentro de «Filtros»", async () => {
    show("/transacciones?fecha=2026-09-22");
    const open = await screen.findByRole("button", { name: /^Filtros/ }, { timeout: 5000 });
    expect(screen.queryByRole("combobox", { name: /barbero/i })).toBeNull();
    await userEvent.setup().click(open);
    expect((await screen.findAllByRole("combobox")).length).toBeGreaterThanOrEqual(3);
  });

  test("Horas de trabajo: un día a la vez, y tocar a alguien abre su turno", async () => {
    show("/usuarios/horarios");
    const list = await screen.findByTestId("hours-by-day", undefined, { timeout: 5000 });
    expect(screen.queryByRole("table")).toBeNull();
    const rows = await within(list).findAllByTestId(/^hours-row-/);
    const trigger = rows[0].matches("button") ? rows[0] : within(rows[0]).getAllByRole("button")[0];
    await userEvent.setup().click(trigger);
    expect(await screen.findByRole("dialog")).toHaveAccessibleName(/^Turno de/);
  });

  test("Equipo: tocar a una persona abre su ficha", async () => {
    show("/usuarios");
    await userEvent.setup().click((await screen.findAllByText("Andrés Beltrán", undefined, { timeout: 5000 })).at(-1)!);
    expect(await screen.findByText("ficha abierta")).toBeInTheDocument();
  });

  test("Configuración: tocar una fila de la lista la abre para editar", async () => {
    show("/configuracion/impuestos");
    const list = await screen.findByTestId(/-list$/, undefined, { timeout: 5000 });
    await userEvent.setup().click(within(list).getAllByRole("button")[0]);
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
  });

  test("Una cuenta es una pantalla con «Volver», no una hoja", async () => {
    show("/transacciones?fecha=2026-09-22");
    // Un día pasado y cerrado: sus cuentas no cambian con la hora a la que corre la prueba.
    const row = await waitFor(
      () => {
        const first = document.querySelector<HTMLElement>("[data-slot=list-item]");
        expect(first).toHaveTextContent(/US\$/);
        return first!;
      },
      { timeout: 5000 }
    );
    await userEvent.setup().click(row.matches("button") ? row : (within(row).queryAllByRole("button")[0] ?? row));
    expect(await screen.findByRole("dialog")).toHaveAttribute("data-compact-sheet", "page");
  });

  test("Cierre de caja: sin contar se cierra; con un conteo a medias pregunta antes", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    db.sessions.set(TOKEN, "acc_admin");
    renderWithProviders(<RegisterCloseDrawer open onOpenChange={onOpenChange} branchId="br_massachusetts" date="2026-09-22" formatMoney={String} />, { route: "/", token: TOKEN });
    await screen.findByTestId("register-close", undefined, { timeout: 5000 });
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Escribir el total" }));
    await user.type(screen.getByTestId("register-counted"), "120");
    await user.tab();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});
