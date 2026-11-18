import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { buildAppNavigation } from "@/app/navigation";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { FollowUpsPage } from "./FollowUpsPage";
import { RetentionPage } from "./RetentionPage";

const TOKEN = "mock-acc_admin-ret-page";
const PAGE_TIMEOUT = 15_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function renderPage(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes-2/retencion" element={<RetentionPage />} />
        <Route path="/clientes-2/seguimiento" element={<FollowUpsPage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

const childIds = (role: TeamRole) => {
  const entry = buildAppNavigation((key) => key, buildAccess({ role })).find((item) => item.kind === "item" && "id" in item && item.id === "clientes2");
  return entry && "children" in entry && entry.children ? entry.children.map((child) => child.id) : [];
};

describe("Clientes 2 › Retención y Resultados", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("Retención sale en el menú solo para quien gestiona", () => {
    expect(childIds("owner")).toContain("clientes2-retencion");
    expect(childIds("recepcion")).not.toContain("clientes2-retencion");
    expect(childIds("barbero-comision")).not.toContain("clientes2-retencion");
    expect(childIds("recepcion")).toContain("clientes2-seguimiento");
  });

  test(
    "la cohorte dice cuántos volvieron y cada cifra abre a sus personas",
    async () => {
      // Arrange
      const report = await (await fetch("http://localhost/api/customers-v2/retention", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      const lost: string[] = report.cohort.buckets.none;
      expect(lost.length).toBeGreaterThan(0);
      const user = userEvent.setup();
      renderPage("/clientes-2/retencion");
      // Act
      const cohort = await screen.findByTestId("retention-cohort");
      expect(within(cohort).getByText("Volvieron")).toBeInTheDocument();
      await user.click(screen.getAllByRole("button", { name: /No volvieron en 90 días/ })[0]);
      // Assert
      const people = await screen.findByTestId("retention-people");
      expect(within(people).getByRole("link", { name: report.people[lost[0]].name })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "recepción no ve Retención",
    async () => {
      renderPage("/clientes-2/retencion", "recepcion");
      expect(await screen.findByText("Retención la ven el dueño y el administrador.")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "Resultados muestra cada tanda con los que recibieron el mensaje y los apartados",
    async () => {
      // Arrange
      const queue = await (await fetch("http://localhost/api/customers-v2/follow-ups", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      await fetch("http://localhost/api/customers-v2/follow-ups/batch", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ items: queue.items.map((item: { clientId: string }) => ({ clientId: item.clientId, body: "Hola" })) }) });
      // Act
      renderPage("/clientes-2/seguimiento?vista=resultados");
      // Assert
      const results = await screen.findByTestId("follow-up-results");
      expect(within(results).getByText(/^Tanda del /)).toBeInTheDocument();
      expect(within(results).getByText("Recibieron el mensaje")).toBeInTheDocument();
      expect(within(results).getByText(/La ventana sigue abierta/)).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );
});
