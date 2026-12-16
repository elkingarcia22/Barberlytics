import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { setActionsPlacement } from "@/components/action-rail";
import { AccessProvider, buildAccess } from "@/features/access";
import { CampaignPage } from "./CampaignPage";
import { CampaignsPage } from "./CampaignsPage";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));

const TOKEN = "mock-acc_admin-campaign-pages";
const PAGE_TIMEOUT = 15_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function renderCampaigns(route: string) {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <Routes>
        <Route path="/fidelizacion/campanas" element={<CampaignsPage />} />
        <Route path="/fidelizacion/campanas/:campaignId" element={<CampaignPage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN },
  );
}

async function firstLaunchedId(): Promise<string> {
  const response = await fetch("http://localhost/api/campaigns", { headers: { authorization: `Bearer ${TOKEN}` } });
  const { items } = (await response.json()) as { items: { id: string; phase: string }[] };
  return items.find((item) => item.phase === "finished")!.id;
}

describe("Fidelización › Campañas", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    setActionsPlacement("inline");
  });

  test(
    "la pestaña tiene tres cifras y la lista; lo de todas juntas ya no está aquí",
    async () => {
      // Arrange + Act
      renderCampaigns("/fidelizacion/campanas");
      // Assert
      const overview = await screen.findByTestId("campaigns-overview", undefined, { timeout: PAGE_TIMEOUT });
      expect(overview.children).toHaveLength(3);
      expect(await screen.findByTestId("campaigns-list")).toBeInTheDocument();
      expect(screen.queryByTestId("campaigns-insights")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "tocar una campaña abre su página con sus cifras y su gente, no un cajón",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderCampaigns("/fidelizacion/campanas");
      const list = await screen.findByTestId("campaigns-list", undefined, { timeout: PAGE_TIMEOUT });
      const [first] = await within(list).findAllByTestId("campaign-open");
      // Act
      await user.click(first);
      // Assert
      expect(await screen.findByTestId("campaign-page", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(screen.getByTestId("campaign-numbers")).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "una campaña que ya salió abre en «Datos y métricas» con su tablero; el enlace viejo ?campana= lleva a su página",
    async () => {
      // Arrange
      const id = await firstLaunchedId();
      // Act
      renderCampaigns(`/fidelizacion/campanas?campana=${id}`);
      // Assert
      expect(await screen.findByTestId("campaign-dashboard", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      for (const card of ["campaign-funnel", "campaign-results", "campaign-stages", "campaign-extra", "campaign-speed", "campaign-message"]) {
        expect(screen.getByTestId(card)).toBeInTheDocument();
      }
      expect(screen.queryByTestId("campaign-people-section")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "tocar un resultado abre su cajón con sus personas, y «Ver en Seguimiento» abre la tabla en esa vista",
    async () => {
      // Arrange
      const user = userEvent.setup();
      const id = await firstLaunchedId();
      renderCampaigns(`/fidelizacion/campanas/${id}`);
      const card = await screen.findByTestId("campaign-results", undefined, { timeout: PAGE_TIMEOUT });
      // Act
      await user.click(within(card).getByTestId("campaign-result-paid"));
      // Assert
      const drawer = await screen.findByTestId("campaign-detail-result");
      const paid = within(drawer).getByTestId("campaign-detail-tab-paid");
      expect(within(paid).getAllByRole("listitem").length).toBeGreaterThan(0);
      // Act
      await user.click(screen.getByTestId("campaign-detail-followup"));
      // Assert
      const section = await screen.findByTestId("campaign-people-section");
      const people = within(section).getAllByTestId("campaign-person");
      expect(people).toHaveLength(within(paid).getAllByRole("listitem").length);
      expect(screen.queryByTestId("campaign-dashboard")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );
});
