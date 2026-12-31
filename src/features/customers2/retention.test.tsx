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
import { BarbersPage, RetentionPage } from "./retention/RetentionPage";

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
        <Route path="/clientes/metricas" element={<RetentionPage />} />
        <Route path="/clientes/barberos" element={<BarbersPage />} />
        <Route path="/clientes/seguimiento" element={<FollowUpsPage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

/** Cambia de vista en el selector «Vista» de la tarjeta de filtros. */
async function selectView(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole("combobox", { name: "Vista" }));
  await user.click(await screen.findByRole("option", { name }));
}

const clientsEntries = (role: TeamRole) => buildAppNavigation((key) => key, buildAccess({ role })).filter((item) => item.kind === "item" && "path" in item && String(item.path).startsWith("/clientes"));
const clientsEntry = (role: TeamRole) => buildAppNavigation((key) => key, buildAccess({ role })).find((item) => item.kind === "item" && "id" in item && item.id === "clientes");

describe("Clientes 2 › Retención y Resultados", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("Clientes es una sola entrada del menú, sin submenú ni la versión anterior al lado", () => {
    expect(clientsEntries("owner")).toHaveLength(1);
    const entry = clientsEntry("owner");
    expect(entry && "path" in entry ? entry.path : null).toBe("/clientes");
    expect(entry && "children" in entry ? entry.children : undefined).toBeUndefined();
  });

  test(
    "Lista, Seguimiento y Métricas son pestañas; Métricas solo para quien gestiona",
    async () => {
      // Act
      const owner = renderPage("/clientes/seguimiento", "owner");
      // Assert
      expect(await screen.findByRole("tab", { name: "Seguimiento", selected: true })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: "Lista" })).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: "Métricas" })).toBeInTheDocument();
      expect(screen.queryByRole("tab", { name: "Retención" })).not.toBeInTheDocument();
      owner.unmount();
      renderPage("/clientes/seguimiento", "recepcion");
      expect(await screen.findByRole("tab", { name: "Seguimiento", selected: true })).toBeInTheDocument();
      expect(screen.queryByRole("tab", { name: "Métricas" })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "dice lo que toca, la clientela entera, las cohortes y el camino; cada cifra abre a sus personas",
    async () => {
      // Arrange
      const report = await (await fetch("http://localhost/api/customers-v2/retention", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      const lost: string[] = report.book.conditions.lost;
      expect(lost.length).toBeGreaterThan(0);
      const user = userEvent.setup();
      renderPage("/clientes/metricas?seccion=hoy");
      // Act: «Hoy» abre con lo que toca y la clientela entera; las cohortes y el camino van en sus pestañas
      expect(await screen.findByTestId("retention-advice")).toBeInTheDocument();
      expect(screen.queryByTestId("retention-funnel")).not.toBeInTheDocument();
      await selectView(user, "El camino");
      expect(await screen.findByTestId("retention-funnel")).toBeInTheDocument();
      await selectView(user, "Los nuevos");
      expect(await screen.findByTestId("retention-cohorts")).toBeInTheDocument();
      await selectView(user, "Hoy");
      await user.click(await screen.findByTestId("retention-condition-lost"));
      // Assert
      const people = await screen.findByTestId("retention-people");
      expect(within(people).getByRole("link", { name: report.people[lost[0]].name })).toBeInTheDocument();
      expect(screen.getByTestId("retention-people-follow-up")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "Métricas abre en Clientela y cada cifra abre a sus personas",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderPage("/clientes/metricas");
      // Act
      const kpis = await screen.findByTestId("clientela-kpis", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(screen.getByTestId("retention-scope")).getByRole("combobox", { name: "Vista" })).toHaveTextContent("Clientela");
      expect(screen.getByTestId("clientela-split")).toBeInTheDocument();
      await user.click(within(kpis).getByTestId("clientela-kpi-next"));
      // Assert
      expect(await screen.findByTestId("retention-people")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "la sede limita el informe y queda en la URL",
    async () => {
      // Arrange
      const all = await (await fetch("http://localhost/api/customers-v2/retention", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      const branch: string = all.branches[0];
      // Act
      const one = await (await fetch(`http://localhost/api/customers-v2/retention?sede=${branch}&meses=12`, { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      // Assert
      expect(one.branch).toBe(branch);
      expect(one.cohorts).toHaveLength(12);
      expect(Object.values(one.people).every((person) => (person as { branchId: string }).branchId === branch)).toBe(true);
      expect(Object.keys(one.people).length).toBeLessThan(Object.keys(all.people).length);
    },
    PAGE_TIMEOUT
  );

  test(
    "la cartera por barbero filtra por columna desde la URL",
    async () => {
      // Arrange
      const report = await (await fetch("http://localhost/api/customers-v2/retention", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      const drifting = report.barbers.filter((barber: { atRisk: string[] }) => barber.atRisk.length > 0);
      const steady = report.barbers.find((barber: { atRisk: string[] }) => barber.atRisk.length === 0);
      expect(drifting.length).toBeGreaterThan(0);
      // Act
      renderPage("/clientes/metricas?seccion=barberos&carteraAlejan=yes"); // el enlace viejo lleva a la pestaña
      // Assert
      const table = await screen.findByTestId("retention-barbers");
      expect(await within(table).findByRole("button", { name: `Ver la cartera de ${drifting[0].name}` })).toBeInTheDocument();
      expect(within(table).queryByRole("button", { name: `Ver la cartera de ${steady.name}` })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "las cohortes se ven como mapa de calor o como tendencia, y las cifras se comparan con el cierre que se elija",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderPage("/clientes/metricas?seccion=hoy&comparar=quarter");
      // Assert: la comparación viene de la URL
      expect(await screen.findByTestId("retention-compare", undefined, { timeout: PAGE_TIMEOUT })).toHaveTextContent("Contra hace 3 meses");
      // Act
      await selectView(user, "Los nuevos");
      await user.click(await screen.findByRole("radio", { name: "Tendencia" }));
      // Assert
      expect(await screen.findByRole("heading", { name: "¿Vuelven los nuevos?, mes a mes" })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "recepción no ve Métricas",
    async () => {
      renderPage("/clientes/metricas", "recepcion");
      expect(await screen.findByText("Métricas la ven el dueño y el administrador.")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "Resultados muestra a cada contactado con su estado y, en la cabecera de la tabla, las pestañas y las cifras frente a los apartados",
    async () => {
      // Arrange
      const queue = await (await fetch("http://localhost/api/customers-v2/follow-ups", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
      await fetch("http://localhost/api/customers-v2/follow-ups/batch", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ items: queue.items.map((item: { clientId: string }) => ({ clientId: item.clientId, body: "Hola" })) }) });
      // Act
      renderPage("/clientes/seguimiento");
      // Assert
      const results = await screen.findByTestId("follow-up-results", undefined, { timeout: 5000 });
      // Las pestañas y las cifras van en la cabecera de la tabla.
      expect(within(results).getByRole("tab", { name: /Resultados/ })).toHaveAttribute("aria-selected", "true");
      expect(within(results).getByText(/\d+ de \d+ volvieron .* · sin mensaje, \d+ de \d+/)).toBeInTheDocument();
      expect(within(results).getAllByText("Esperando").length).toBeGreaterThan(0);
    },
    PAGE_TIMEOUT
  );
});
