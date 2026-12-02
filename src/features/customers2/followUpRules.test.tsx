import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { Customers2Header } from "./Customers2Header";
import { setActionsPlacement } from "@/components/action-rail";

// ECharts no tiene canvas en jsdom (no se usa aquí, pero la cabecera arrastra el sistema de gráficas).
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));

const TOKEN = "mock-acc_admin-rules-modal";
const PAGE_TIMEOUT = 15_000;

function render(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes" element={<Customers2Header tab="list" description="" />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

describe("Reglas del seguimiento en el modal a pantalla completa", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    // Sin el marco de la app no hay barra flotante: las acciones se prueban en la cabecera.
    setActionsPlacement("inline");
  });

  afterEach(() => setActionsPlacement("rail"));

  test("la acción está en las acciones de Clientes para quien gestiona, no para recepción", () => {
    const owner = render("/clientes", "owner");
    expect(screen.getByRole("button", { name: "Reglas del seguimiento" })).toBeInTheDocument();
    owner.unmount();
    render("/clientes", "recepcion");
    expect(screen.queryByRole("button", { name: "Reglas del seguimiento" })).not.toBeInTheDocument();
  });

  test(
    "la acción abre el modal; elegir un motivo lo deja editar y guardar queda en el servidor",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes");
      // Act
      await user.click(screen.getByRole("button", { name: "Reglas del seguimiento" }));
      // El modal abre con un esqueleto y se rehace al llegar las reglas: se busca después de cargar.
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      expect(within(reasons).getAllByRole("radio")).toHaveLength(4);
      await user.click(within(reasons).getByRole("radio", { name: "Para recuperar" }));
      await user.click(within(modal).getByTestId("follow-up-play-auto"));
      await user.click(within(modal).getByRole("radio", { name: "La barbería" }));
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      // Assert
      await waitFor(() => expect(db.customers.followUps?.rules?.plays.lost).toMatchObject({ auto: true, sender: "shop" }));
    },
    PAGE_TIMEOUT
  );

  test(
    "en «Cuándo cambia de motivo» se eligen los días y el ejemplo cambia con ellos",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      // Act
      await user.click(within(modal).getByRole("tab", { name: "Cuándo cambia de motivo" }));
      expect(within(modal).getByTestId("follow-up-esc-21-lost")).toHaveTextContent("día 57");
      await user.click(within(within(modal).getByRole("radiogroup", { name: "Perdido sin importar su ritmo, a los" })).getByRole("radio", { name: "60 días" }));
      // Assert: con tope de 60, el de cada 60 días queda perdido al día 60 y ya no se ve «se está yendo»
      expect(within(modal).getByTestId("follow-up-esc-60-lost")).toHaveTextContent("día 60");
      expect(within(modal).queryByTestId("follow-up-esc-60-slipping")).not.toBeInTheDocument();
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      await waitFor(() => expect(db.customers.followUps?.rules?.escalation).toEqual({ slippingAfterLateDays: 14, lostAfterLateDays: 30, lostCapDays: 60 }));
    },
    PAGE_TIMEOUT
  );

  test(
    "se abre también con ?reglas=1 y la vista previa arma el mensaje con lo que lleva el motivo",
    async () => {
      render("/clientes?reglas=1");
      const preview = await screen.findByTestId("follow-up-rules-preview-text", undefined, { timeout: PAGE_TIMEOUT });
      expect(preview.textContent).toMatch(/dejando crecer el pelo/);
    },
    PAGE_TIMEOUT
  );
});
