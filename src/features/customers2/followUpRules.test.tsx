import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { FollowUpRulesPage } from "./FollowUpRulesPage";
import { Customers2Header } from "./Customers2Header";

const TOKEN = "mock-acc_admin-rules-page";
const PAGE_TIMEOUT = 15_000;

function render(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes/seguimiento/reglas" element={<FollowUpRulesPage />} />
        <Route path="/clientes" element={<Customers2Header tab="list" description="" />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

describe("Reglas del seguimiento en pantalla completa", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("el botón está en la cabecera de Clientes para quien gestiona, no para recepción", () => {
    const owner = render("/clientes", "owner");
    expect(screen.getByTestId("follow-up-rules-open")).toBeInTheDocument();
    owner.unmount();
    render("/clientes", "recepcion");
    expect(screen.queryByTestId("follow-up-rules-open")).not.toBeInTheDocument();
  });

  test(
    "una fila por motivo; cambiar algo pide guardar y al guardar queda en el servidor",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes/seguimiento/reglas");
      const table = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(table).getAllByRole("region")).toHaveLength(4);
      expect(screen.getByTestId("follow-up-rules-save")).toBeDisabled();
      // Act
      await user.click(screen.getByRole("switch", { name: "Automático · Van tarde" }));
      // Assert
      expect(await screen.findByTestId("follow-up-rules-dirty")).toBeInTheDocument();
      await user.click(screen.getAllByTestId("follow-up-rules-save")[0]);
      await waitFor(() => expect(db.customers.followUps?.rules?.plays.late.auto).toBe(true));
    },
    PAGE_TIMEOUT
  );

  test(
    "la vista previa arma el mensaje con lo que lleva el motivo",
    async () => {
      render("/clientes/seguimiento/reglas");
      const preview = await screen.findByTestId("follow-up-rules-preview-text", undefined, { timeout: PAGE_TIMEOUT });
      // «Van tarde» pregunta por el pelo o un viaje por defecto
      expect(preview.textContent).toMatch(/dejando crecer el pelo/);
    },
    PAGE_TIMEOUT
  );
});
