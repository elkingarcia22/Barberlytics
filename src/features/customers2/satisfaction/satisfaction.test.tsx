import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { WALK_IN_CLIENT, type MockAppointment } from "@/mocks/calendar/seed";
import { satisfactionReport } from "@/mocks/customers/satisfaction";
import { AccessProvider, buildAccess } from "@/features/access";
import { DEFAULT_BRANCH_ID } from "@/features/branches/branches";
import type { TeamRole } from "@/features/team/types";
import { SatisfactionPage } from "./SatisfactionPage";

const TOKEN = "mock-acc_admin-satisfaction";
const PAGE_TIMEOUT = 15_000;
const DAY_MS = 86_400_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function renderPage(route = "/fidelizacion/satisfaccion", role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/fidelizacion/satisfaccion" element={<SatisfactionPage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN },
  );
}

/** Una reseña real de 2 estrellas de una cita que ya pasó en la sede de la cabecera. */
function addLowReview() {
  const client = db.calendar.clients.find((item) => item.id !== WALK_IN_CLIENT.id);
  const barber = db.team.members.find((member) => member.role === "barbero-comision" && (member.branchIds ?? []).includes(DEFAULT_BRANCH_ID));
  if (!client || !barber) throw new Error("La demo no tiene cliente o barbero en la sede por defecto.");
  // La cita que calificó: ayer, en la sede de la cabecera.
  const appointment = { id: "apt_real_1", branchId: DEFAULT_BRANCH_ID, clientId: client.id, barberId: barber.id, serviceIds: [], start: new Date(Date.now() - DAY_MS).toISOString() } as unknown as MockAppointment;
  db.calendar.appointments = [...db.calendar.appointments, appointment];
  db.booking.reviews = [
    { id: "rev_real_1", appointmentId: appointment.id, clientId: appointment.clientId, clientName: client.name, barberId: appointment.barberId, rating: 2, comment: "Esperé mucho aunque tenía cita.", createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString() },
  ];
  return client.name;
}

describe("Fidelización › Satisfacción", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("sin respuestas reales, la demo muestra las de ejemplo marcadas; con una real, solo las reales", () => {
    const sample = satisfactionReport();
    expect(sample.sample).toBe(true);
    expect(sample.items.length).toBeGreaterThan(0);
    expect(sample.items.every((item) => item.sample === true)).toBe(true);

    addLowReview();
    const real = satisfactionReport();
    expect(real.sample).toBe(false);
    expect(real.items).toHaveLength(1);
    // La mala real espera a alguien y el servidor reconoce de qué se queja.
    expect(real.items[0].recovery?.status).toBe("open");
    expect(real.items[0].themes).toContainEqual({ id: "wait", tone: "bad" });
  });

  test(
    "solo la lista (las cifras están en el Resumen); la vista «Por atender» lleva a la mala y se marca contactada con su nota",
    async () => {
      // Arrange
      const name = addLowReview();
      const user = userEvent.setup();
      renderPage("/fidelizacion/satisfaccion?vista=attention");

      // Assert: la lista, sin las cifras, los temas ni los barberos (viven en el Resumen)
      const list = await screen.findByTestId("satisfaction-list", {}, { timeout: PAGE_TIMEOUT });
      expect(screen.queryByTestId("satisfaction-cards")).not.toBeInTheDocument();
      expect(screen.queryByTestId("satisfaction-themes")).not.toBeInTheDocument();
      expect(screen.queryByTestId("satisfaction-barbers")).not.toBeInTheDocument();
      expect(screen.queryByTestId("satisfaction-sample")).not.toBeInTheDocument();

      // Act: abrir la mala desde la vista «Por atender»
      await user.click(within(list).getAllByRole("button", { name })[0]);
      const detail = await screen.findByTestId("satisfaction-detail");
      expect(within(detail).getByText("«Esperé mucho aunque tenía cita.»")).toBeInTheDocument();
      // El borrador se disculpa por lo que le molestó.
      expect((within(screen.getByTestId("satisfaction-draft")).getByRole("textbox") as HTMLTextAreaElement).value).toContain("sentimos mucho la espera");

      await user.type(screen.getByLabelText("Nota (opcional)"), "Lo llamé");
      await user.click(screen.getByTestId("satisfaction-advance"));

      // Assert: queda contactada, con quién y la nota, y sale de «Por atender»
      expect(await screen.findByTestId("satisfaction-recovery-log")).toHaveTextContent("Lo llamé");
      expect(db.booking.recoveries?.["sat_rev_real_1"]?.status).toBe("contacted");
      expect(screen.getByTestId("satisfaction-advance")).toHaveTextContent("Dar por resuelto");
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "todo se filtra dentro de la tabla: el tema que trae el Resumen cuenta en «Filtros» y se quita allí",
    async () => {
      const name = addLowReview();
      const user = userEvent.setup();
      renderPage("/fidelizacion/satisfaccion?tema=wait");
      const list = await screen.findByTestId("satisfaction-list", {}, { timeout: PAGE_TIMEOUT });
      // El periodo y el panel van en la cabecera de la tabla, sin aviso de ejemplo ni selector de plazo encima.
      expect(within(list).getByTestId("satisfaction-date-filter")).toBeInTheDocument();
      expect(within(list).getByTestId("satisfaction-filters-count")).toHaveTextContent("1");
      expect(within(list).getAllByRole("button", { name }).length).toBeGreaterThan(0);
      await user.click(within(list).getByTestId("satisfaction-filters-button"));
      await user.click(await screen.findByTestId("satisfaction-filters-clear"));
      expect(within(list).queryByTestId("satisfaction-filters-count")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "el barbero no la ve: es de quien gestiona",
    async () => {
      renderPage("/fidelizacion/satisfaccion", "barbero-comision");
      expect(await screen.findByText("Fidelización la ven el dueño y el administrador.", {}, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(screen.queryByTestId("satisfaction-list")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT,
  );
});
