import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AdminShell } from "@/components/app-shell";
import { AccessProvider, buildAccess } from "@/features/access";
import { CampaignPage } from "@/features/marketing/CampaignPage";
import { CampaignsPage } from "@/features/marketing/CampaignsPage";
import { LoyaltySummaryPage } from "@/features/loyalty/LoyaltyPages";
import { MetricsPage } from "@/features/metrics/MetricsPage";
import { BookPage } from "./BookPage";
import { BookProfilePage } from "./BookProfilePage";
import { FollowUpsPage } from "./FollowUpsPage";
import { BarbersPage, RetentionPage } from "./retention/RetentionPage";

const TOKEN = "mock-acc_admin-compact";
const PAGE_TIMEOUT = 20_000;
const LOAD = { timeout: 8_000 };
const originalMatchMedia = window.matchMedia;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

/** Con el marco de la app: la cabecera es la que pone el título y «Atrás». */
const show = (route: string) =>
  renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <AdminShell config={{}}>
        <Routes>
          <Route path="/metricas" element={<MetricsPage />} />
          <Route path="/clientes/lista" element={<BookPage />} />
          <Route path="/clientes/metricas" element={<RetentionPage />} />
          <Route path="/clientes/barberos" element={<BarbersPage />} />
          <Route path="/clientes/seguimiento" element={<FollowUpsPage />} />
          <Route path="/clientes/:id" element={<BookProfilePage />} />
          <Route path="/fidelizacion/metricas" element={<LoyaltySummaryPage />} />
          <Route path="/fidelizacion/campanas" element={<CampaignsPage />} />
          <Route path="/fidelizacion/campanas/:campaignId" element={<CampaignPage />} />
        </Routes>
      </AdminShell>
    </AccessProvider>,
    { route, token: TOKEN },
  );

/** Las pantallas de clientes por debajo de 1024 px: primero lo que se viene a hacer, y los filtros en una hoja. */
describe("Pantallas de clientes en el teléfono", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    window.matchMedia = ((query: string) => ({ matches: query.includes("max-width"), media: query, addEventListener: () => undefined, removeEventListener: () => undefined, addListener: () => undefined, removeListener: () => undefined, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  test(
    "Métricas: la sucursal y el barbero van en «Filtros», y el tablero se ve por partes",
    async () => {
      show("/metricas");
      expect(await screen.findByTestId("metrics-parts", {}, LOAD)).toBeInTheDocument();
      expect(screen.queryByTestId("metrics-branches")).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: /Filtros/ }));
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Métricas › Barberos: el detalle son filas con sus cifras, no una tabla que se desliza",
    async () => {
      show("/metricas?tab=barbers");
      const list = await screen.findByTestId("barbers-detail-list", {}, LOAD);
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      const rows = within(list).getAllByRole("listitem");
      expect(rows.length).toBeGreaterThan(1);
      expect(rows[0]).toHaveTextContent(/Ocupación/);
    },
    PAGE_TIMEOUT,
  );

  test(
    "Clientes › Métricas: la vista se elige en un selector y quitar los filtros los quita todos de una vez",
    async () => {
      show("/clientes/metricas?barbero=brb_01&meses=3");
      const row = await screen.findByTestId("retention-filters-row", {}, LOAD);
      expect(within(row).getByTestId("metrics-menu")).toBeInTheDocument();
      expect(screen.getByTestId("retention-filters-summary")).toHaveTextContent("Trimestre");
      const button = within(row).getByTestId("retention-filters-button");
      expect(button).toHaveTextContent("2");
      await userEvent.click(button);
      await userEvent.click(within(await screen.findByRole("dialog")).getByTestId("retention-filters-clear"));
      expect(await screen.findByTestId("retention-filters-summary", {}, LOAD)).toHaveTextContent("6 meses");
      expect(within(screen.getByTestId("retention-filters-row")).getByTestId("retention-filters-button")).not.toHaveTextContent(/\d/);
    },
    PAGE_TIMEOUT,
  );

  test(
    "Clientes › Por barbero: tocar la fila entera abre su cartera",
    async () => {
      show("/clientes/barberos");
      const row = (await screen.findAllByText(/suyos ·/, {}, LOAD))[0].closest("button");
      expect(row).not.toBeNull();
      await userEvent.click(row!);
      expect(await screen.findByRole("dialog", { name: /Cartera de/ }, LOAD)).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Seguimiento: Resultados y Por hacer están a la vista, con su cifra",
    async () => {
      show("/clientes/seguimiento");
      const todo = await screen.findByRole("radio", { name: /Por hacer · \d+/ }, LOAD);
      await userEvent.click(todo);
      expect(await screen.findByRole("radio", { name: /Por hacer/, checked: true })).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Ficha: lo que hay que tener presente va antes que su ritmo",
    async () => {
      show("/clientes/cli_029");
      const chair = await screen.findByText("Para atenderlo", {}, LOAD);
      const moment = await screen.findByText("Su momento y lo que viene", {}, LOAD);
      expect(chair.compareDocumentPosition(moment) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Ficha: «Ver su ritmo» abre Métricas en esa parte",
    async () => {
      show("/clientes/cli_029");
      await userEvent.click(await screen.findByTestId("profile-rhythm-see", {}, LOAD));
      expect(await screen.findByRole("tab", { name: "Su ritmo", selected: true }, LOAD)).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Fidelización › Métricas: un tema a la vez",
    async () => {
      show("/fidelizacion/metricas");
      expect(await screen.findByTestId("loyalty-dash-opinion", {}, LOAD)).toBeInTheDocument();
      expect(screen.queryByTestId("loyalty-dash-campaigns")).not.toBeInTheDocument();
      await userEvent.click(within(screen.getByTestId("loyalty-parts")).getByRole("tab", { name: "Campañas" }));
      expect(await screen.findByTestId("loyalty-dash-campaigns")).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Campañas: la fila entera abre su página, y ahí está el camino de vuelta",
    async () => {
      show("/fidelizacion/campanas");
      await userEvent.click(await screen.findByRole("button", { name: /Te extrañamos/ }, LOAD));
      expect(await screen.findByTestId("campaign-page", {}, LOAD)).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: "Seguimiento" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Atrás|Volver/ })).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );

  test(
    "Clientes › Métricas: las cohortes van con el mes encima de sus celdas y cada una abre a sus clientes",
    async () => {
      show("/clientes/metricas?seccion=nuevos");
      const table = await screen.findByTestId("cohort-cards", {}, LOAD);
      expect(within(table).getAllByRole("columnheader")).toHaveLength(4);
      expect(screen.queryByTestId("heatmap-expand")).not.toBeInTheDocument();
      await userEvent.click(within(table).getAllByRole("button", { name: /siguen viniendo/i })[0]);
      expect(await within(await screen.findByRole("dialog")).findByTestId("retention-people")).toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );
});
