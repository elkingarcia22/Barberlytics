import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { server } from "@/mocks/server";
import { db } from "@/mocks/db";
import { setActionsPlacement } from "@/components/action-rail";
import { AccessProvider, buildAccess } from "@/features/access";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchSummary } from "@/features/customers2/touches";
import { LoyaltySummaryPage } from "../LoyaltyPages";
import { broughtByKindOf, broughtTotalsOf, lastMonths, opinionMonthsOf, recoveryOf, clientPointsOf } from "./summaryModel";
import { NO_SUMMARY_FILTERS, monthsOfWindow, parseSummaryFilters, previousWindowOf, scopeResponses, windowOf, writeSummaryFilters } from "./summaryFilters";
import { clientRowsOf } from "@/features/customers2/satisfaction/clientSatisfaction";
import { parseFilters } from "@/features/customers2/satisfaction/satisfactionModel";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));

const TOKEN = "mock-acc_admin-loyalty-summary";
const PAGE_TIMEOUT = 15_000;
const NOW = new Date(2026, 11, 15, 12);

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function response(id: string, answeredAt: Date, rating: number, nps: number | null, recovery: SatisfactionResponse["recovery"] = null): SatisfactionResponse {
  return { id, clientId: `c_${id}`, clientName: id, avatarUrl: null, phone: "", visitAt: answeredAt.toISOString(), answeredAt: answeredAt.toISOString(), barberId: null, barberName: "", branchId: "b", service: "", total: 0, rating, nps, comment: "", themes: [], channel: "whatsapp", publicReview: false, recovery };
}

const month = (key: string, moment: number, campaign: number) => ({ month: key, moment, campaign, revenue: (moment + campaign) * 10 });

describe("el modelo del Resumen", () => {
  test("los meses van del más viejo al de ahora y cruzan el año", () => {
    expect(lastMonths(new Date(2026, 1, 10), 4)).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
  });

  test("la encuesta se reparte por el mes en que contestaron, con los meses vacíos en cero", () => {
    const items = [response("a", new Date(2026, 11, 2), 5, 10), response("b", new Date(2026, 11, 3), 3, 6), response("c", new Date(2026, 9, 20), 4, null)];
    const months = opinionMonthsOf(items, NOW, 3);
    expect(months.map((row) => row.month)).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(months.map((row) => row.summary.count)).toEqual([1, 0, 2]);
    expect(months[1].summary.average).toBeNull();
    expect(months[2].summary.average).toBe(4);
  });

  test("las malas se cuentan por lo que se hizo con ellas", () => {
    const at = new Date(2026, 11, 1);
    const items = [
      response("a", at, 2, 3, { status: "open", note: null, by: null, at: null }),
      response("b", at, 3, 5, { status: "resolved", note: null, by: null, at: null }),
      response("c", at, 5, 10),
    ];
    expect(recoveryOf(items)).toEqual({ open: 1, contacted: 0, resolved: 1, total: 2 });
  });

  test("el mapa junta a los clientes que caen en el mismo sitio y deja fuera a quien calificó una vez", () => {
    const twice = (id: string, before: number, after: number) => [response(`${id}1`, new Date(2026, 10, 1), before, null), response(`${id}2`, new Date(2026, 11, 1), after, null)].map((item) => ({ ...item, clientId: id, clientName: id }));
    const points = clientPointsOf(clientRowsOf([...twice("ana", 5, 3), ...twice("leo", 5, 3), ...twice("max", 3, 5), response("solo", NOW, 5, null)], NOW));
    expect(points.map((point) => [point.trend, point.delta, point.clients.map((client) => client.id)])).toEqual([
      ["down", -2, ["ana", "leo"]],
      ["up", 2, ["max"]],
    ]);
  });

  test("lo que trajimos compara los últimos tres meses con los tres de antes, solo con momentos y campañas", () => {
    const summary = {
      kinds: [
        { kind: "moment", touches: 10, clients: 10, brought: 5, revenue: 200 },
        { kind: "campaign", touches: 20, clients: 20, brought: 3, revenue: 100 },
      ],
      monthly: [month("2026-07", 1, 0), month("2026-08", 1, 1), month("2026-09", 0, 1), month("2026-10", 3, 1), month("2026-11", 2, 1), month("2026-12", 4, 0)],
    } as unknown as TouchSummary;
    expect(broughtTotalsOf(summary)).toEqual({ brought: 8, revenue: 300, touches: 30, delta: 11 - 4 });
    expect(broughtByKindOf(summary, "2026-11")).toEqual([
      { kind: "moment", brought: 2, touches: null, revenue: null },
      { kind: "campaign", brought: 1, touches: null, revenue: null },
    ]);
    expect(broughtTotalsOf({ ...summary, monthly: summary.monthly.slice(-4) }).delta).toBeNull();
  });
});

describe("los filtros del Resumen", () => {
  test("viven en la URL y no tocan lo demás; un periodo al revés se ignora", () => {
    const params = writeSummaryFilters(new URLSearchParams("vista=attention"), { from: "2026-09-01", to: "2026-11-30", barberId: "team-04", services: ["Fade", "Barba"], sentiment: "negative" });
    expect(params.get("vista")).toBe("attention");
    expect(parseSummaryFilters(params)).toEqual({ from: "2026-09-01", to: "2026-11-30", barberId: "team-04", services: ["Fade", "Barba"], sentiment: "negative" });
    expect(parseSummaryFilters(writeSummaryFilters(params, NO_SUMMARY_FILTERS)).barberId).toBeNull();
    expect(parseSummaryFilters(new URLSearchParams("desde=2026-12-01&hasta=2026-11-01"))).toMatchObject({ from: null, to: null });
    expect(parseSummaryFilters(new URLSearchParams("desde=ayer")).from).toBeNull();
  });

  test("el periodo da sus meses y se compara con el de igual largo justo antes", () => {
    const window = windowOf({ ...NO_SUMMARY_FILTERS, from: "2026-09-01", to: "2026-11-30" }, NOW, new Date(2026, 0, 1))!;
    expect(monthsOfWindow(window)).toEqual(["2026-09", "2026-10", "2026-11"]);
    const before = previousWindowOf(window);
    expect(before.to.getTime()).toBeLessThan(window.from.getTime());
    expect(Math.round((before.to.getTime() - before.from.getTime()) / 86_400_000)).toBe(Math.round((window.to.getTime() - window.from.getTime()) / 86_400_000));
    // Sin periodo no hay ventana; un final en el futuro se corta en hoy.
    expect(windowOf(NO_SUMMARY_FILTERS, NOW, NOW)).toBeNull();
    expect(windowOf({ ...NO_SUMMARY_FILTERS, from: "2026-12-01", to: "2027-01-31" }, NOW, NOW)!.to).toEqual(NOW);
  });

  test("el sentimiento deja solo los comentarios que suenan así y viaja a Satisfacción con el mismo nombre", () => {
    const at = new Date(2026, 11, 1);
    const items: SatisfactionResponse[] = [
      { ...response("queja", at, 5, 10), comment: "Esperé mucho.", themes: [{ id: "wait", tone: "bad" }] },
      { ...response("gusto", at, 5, 10), comment: "Gran corte.", themes: [{ id: "result", tone: "good" }] },
      response("callado", at, 1, 2),
    ];
    expect(scopeResponses(items, { ...NO_SUMMARY_FILTERS, sentiment: "negative" }).map((item) => item.id)).toEqual(["queja"]);
    const params = writeSummaryFilters(new URLSearchParams(), { ...NO_SUMMARY_FILTERS, sentiment: "negative" });
    expect(parseFilters(params).sentiment).toBe("negative");
    expect(parseSummaryFilters(new URLSearchParams("sentimiento=otro")).sentiment).toBeNull();
  });

  test("el barbero y los servicios acotan las respuestas", () => {
    const at = new Date(2026, 11, 1);
    const items = [{ ...response("a", at, 5, 10), barberId: "b1", service: "Fade" }, { ...response("b", at, 4, 9), barberId: "b2", service: "Fade" }, { ...response("c", at, 3, 6), barberId: "b1", service: "Barba" }];
    expect(scopeResponses(items, { ...NO_SUMMARY_FILTERS, barberId: "b1" }).map((item) => item.id)).toEqual(["a", "c"]);
    expect(scopeResponses(items, { ...NO_SUMMARY_FILTERS, barberId: "b1", services: ["Fade"] }).map((item) => item.id)).toEqual(["a"]);
  });
});

describe("Fidelización › Métricas", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    setActionsPlacement("inline");
  });

  afterEach(() => setActionsPlacement("rail"));

  function renderSummary() {
    return renderWithProviders(
      <AccessProvider value={buildAccess({ role: "owner" })}>
        <Routes>
          <Route path="/fidelizacion/metricas" element={<LoyaltySummaryPage />} />
        </Routes>
      </AccessProvider>,
      { route: "/fidelizacion/metricas", token: TOKEN },
    );
  }

  test(
    "si las respuestas no llegan, lo dice y deja reintentar en vez de quedarse cargando",
    async () => {
      // Arrange: la encuesta falla.
      server.use(http.get("*/api/customers-v2/satisfaction", () => HttpResponse.json({ code: "server_error", message: "boom" }, { status: 500 })));
      // Act
      renderSummary();
      // Assert
      const alert = await screen.findByRole("alert", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(alert).getByRole("button")).toBeInTheDocument();
      expect(screen.queryByTestId("loyalty-summary-loading")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "la barra de filtros acota todo el tablero a un barbero y se puede quitar",
    async () => {
      const user = userEvent.setup();
      const barberId = db.booking.reviews?.[0]?.barberId ?? db.team.members.find((member) => member.role === "barbero-comision")!.id;
      renderWithProviders(
        <AccessProvider value={buildAccess({ role: "owner" })}>
          <Routes>
            <Route path="/fidelizacion/metricas" element={<LoyaltySummaryPage />} />
          </Routes>
        </AccessProvider>,
        { route: `/fidelizacion/metricas?barbero=${barberId}`, token: TOKEN },
      );
      expect(await screen.findByTestId("loyalty-filters", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(await screen.findByTestId("loyalty-scoped")).toHaveTextContent(/Con estos filtros|no hay respuestas/);
      await user.click(screen.getByTestId("loyalty-filters-clear"));
      expect(screen.queryByTestId("loyalty-scoped")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "es un tablero: el pulso, qué opinan y qué los trae de vuelta, y cada gráfica abre su detalle",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      const pulse = await screen.findByTestId("loyalty-pulse", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(pulse).getByText("Calificación promedio")).toBeInTheDocument();
      expect(within(pulse).getByText("Visitas que trajimos")).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Qué opinan" })).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Qué los trae de vuelta" })).toBeInTheDocument();

      await user.click(screen.getByTestId("loyalty-stars-detail"));
      expect(await screen.findByTestId("loyalty-detail-stars")).toBeInTheDocument();
      // Cada lista en su pestaña, no una debajo de otra: los barberos primero.
      expect(screen.getByTestId("loyalty-detail-tab-barbers")).toBeInTheDocument();
      await user.click(screen.getByRole("tab", { name: /Servicios/ }));
      expect(screen.getByTestId("loyalty-detail-tab-services")).toBeInTheDocument();
      expect(screen.queryByTestId("loyalty-detail-tab-barbers")).not.toBeInTheDocument();
      await user.keyboard("{Escape}");

      await user.click(screen.getByTestId("loyalty-brought-detail"));
      const brought = await screen.findByTestId("loyalty-detail-brought");
      await user.click(within(brought).getByRole("tab", { name: /Campañas/ }));
      expect(within(brought).getAllByTestId("loyalty-detail-visit").length).toBeGreaterThan(0);
      // El pie sí lleva a otra pantalla: la de lo que se está viendo.
      expect(screen.getByTestId("loyalty-detail-more")).toHaveTextContent("Ir a Campañas");
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "ninguna gráfica saca de Métricas: cada parte abre el cajón en su pestaña",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      const pulse = await screen.findByTestId("loyalty-pulse", undefined, { timeout: PAGE_TIMEOUT });
      const opens = async (trigger: HTMLElement, detail: string, tab?: string) => {
        await user.click(trigger);
        expect(await screen.findByTestId(`loyalty-detail-${detail}`)).toBeInTheDocument();
        if (tab) expect(screen.getByTestId(`loyalty-detail-tab-${tab}`)).toBeInTheDocument();
        await user.keyboard("{Escape}");
        expect(screen.getByTestId("loyalty-summary")).toBeInTheDocument();
      };
      await opens(within(pulse).getByTestId("loyalty-pulse-attention"), "recovery");
      await opens(screen.getByTestId("loyalty-recovery-resolved"), "recovery", "resolved");
      await opens(screen.getByTestId("loyalty-health-down"), "clients", "down");
      await opens(within(screen.getByTestId("satisfaction-themes")).getAllByRole("button")[0], "theme");
      await opens(within(screen.getByTestId("loyalty-dash-brought")).getByRole("button", { name: /^VIP: / }), "stages", "vip");
      await opens(screen.getByTestId("loyalty-promo-ignores"), "promo", "ignores");
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "los detalles navegan por dentro: de la clientela a un cliente y de vuelta, y de un comentario a su respuesta",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      await user.click(await screen.findByTestId("loyalty-health-detail", undefined, { timeout: PAGE_TIMEOUT }));
      const clients = await screen.findByTestId("loyalty-detail-clients");
      await user.click(within(clients).getByRole("tab", { name: /Mejora/ }));
      await user.click(within(within(clients).getAllByTestId("loyalty-detail-client")[0]).getByRole("button"));
      expect(await screen.findByTestId("satisfaction-client")).toBeInTheDocument();
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      await user.click(within(screen.getByTestId("panel-subpage")).getByRole("button", { name: "Volver" }));
      // Se vuelve a la pestaña donde se estaba.
      expect(await screen.findByTestId("loyalty-detail-tab-up")).toBeInTheDocument();
      await user.keyboard("{Escape}");

      await user.click(screen.getByTestId("loyalty-sentiment-detail"));
      const comments = await screen.findByTestId("loyalty-detail-sentiment");
      await user.click(within(within(comments).getAllByTestId("loyalty-detail-response")[0]).getByRole("button"));
      expect(await screen.findByTestId("satisfaction-detail")).toBeInTheDocument();
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "tocar un sentimiento en su tarjeta filtra el tablero, y tocarlo otra vez lo quita",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      await user.click(await screen.findByTestId("loyalty-sentiment-negative", undefined, { timeout: PAGE_TIMEOUT }));
      expect(await screen.findByTestId("loyalty-scoped")).toHaveTextContent("El sentimiento acota lo que opinan");
      expect(screen.queryByTestId("loyalty-sentiment-positive")).not.toBeInTheDocument();
      await user.click(screen.getByTestId("loyalty-sentiment-negative"));
      expect(screen.queryByTestId("loyalty-scoped")).not.toBeInTheDocument();
      expect(screen.getByTestId("loyalty-sentiment-positive")).toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );
  test(
    "«Qué momento funciona» abre el momento tocado en su pestaña y lleva a sus casos en Momentos",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      const card = await screen.findByTestId("loyalty-moments", undefined, { timeout: PAGE_TIMEOUT });
      const row = (await within(card).findAllByRole("button", { name: /con mensaje cumplió/ }, { timeout: PAGE_TIMEOUT }))[0];
      const reason = row.getAttribute("data-testid")!.replace("loyalty-moment-", "");
      await user.click(row);
      const detail = await screen.findByTestId("loyalty-detail-moment");
      expect(within(detail).getByTestId(`loyalty-moment-detail-${reason}`)).toBeInTheDocument();
      expect(screen.getByTestId("loyalty-detail-more")).toHaveTextContent("Ver sus casos");
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "las cifras de las campañas viven en Métricas: «Qué campaña funcionó» abre la tocada y lleva a su página",
    async () => {
      const user = userEvent.setup();
      renderSummary();
      const section = await screen.findByTestId("loyalty-dash-campaigns", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(section).getByTestId("campaigns-insights")).toBeInTheDocument();
      const card = within(section).getByTestId("loyalty-campaigns");
      const row = (await within(card).findAllByRole("button", { name: /reservó el/ }, { timeout: PAGE_TIMEOUT }))[0];
      const id = row.getAttribute("data-testid")!.replace("loyalty-campaign-", "");
      await user.click(row);
      const detail = await screen.findByTestId("loyalty-detail-campaign");
      expect(within(detail).getByTestId(`loyalty-campaign-detail-${id}`)).toBeInTheDocument();
      expect(screen.getByTestId("loyalty-detail-more")).toHaveTextContent("Ver la campaña");
    },
    PAGE_TIMEOUT * 2,
  );
});
