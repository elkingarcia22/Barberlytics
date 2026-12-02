import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

// ECharts dibuja en un canvas que jsdom no tiene: en las pruebas la gráfica es un hueco.
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { renderWithProviders, screen, within } from "@/test/render";
import { db } from "@/mocks/db";
import { buildAppNavigation } from "@/app/navigation";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { MyPortfolioPage } from "./MyPortfolioPage";

const BARBER_TOKEN = "mock-acc_barber-portfolio-page";
const OWNER_TOKEN = "mock-acc_admin-portfolio-page";
const PAGE_TIMEOUT = 15_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function renderPage(route: string, role: TeamRole, token: string) {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/mi-cartera" element={<MyPortfolioPage />} />
      </Routes>
    </AccessProvider>,
    { route, token }
  );
}

describe("Mi cartera", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
    vi.stubGlobal("ResizeObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(BARBER_TOKEN, "acc_barber");
    db.sessions.set(OWNER_TOKEN, "acc_admin");
  });

  test("está en el menú del barbero, no en el del dueño", () => {
    const has = (role: TeamRole) => buildAppNavigation((key) => key, buildAccess({ role })).some((item) => item.kind === "item" && "id" in item && item.id === "micartera");
    expect(has("barbero-comision")).toBe(true);
    expect(has("barbero-renta")).toBe(true);
    expect(has("owner")).toBe(false);
  });

  test(
    "el barbero ve su ciclo y su fidelidad contra la barbería",
    async () => {
      renderPage("/mi-cartera", "barbero-comision", BARBER_TOKEN);
      expect(await screen.findByRole("heading", { name: "Mi cartera" }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(within(screen.getByTestId("portfolio-loop")).getByRole("group", { name: "Tu ciclo" })).toBeInTheDocument();
      expect(screen.getByTestId("portfolio-scorecard")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el dueño la abre para un barbero con ?barbero= y sin él le pide que elija",
    async () => {
      const barber = db.team.members.find((member) => member.role === "barbero-comision")!;
      const first = renderPage(`/mi-cartera?barbero=${barber.id}`, "owner", OWNER_TOKEN);
      expect(await screen.findByRole("button", { name: /Volver a Retención/ }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      first.unmount();
      renderPage("/mi-cartera", "owner", OWNER_TOKEN);
      expect(await screen.findByText("Elige un barbero")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );
});
