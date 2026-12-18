import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { WALK_IN_CLIENT, type MockAppointment } from "@/mocks/calendar/seed";
import { satisfactionReport } from "@/mocks/customers/satisfaction";
import { buildAppNavigation } from "@/app/navigation";
import { setActionsPlacement } from "@/components/action-rail";
import { AccessProvider, buildAccess } from "@/features/access";
import { DEFAULT_BRANCH_ID } from "@/features/branches/branches";
import { DEFAULT_SURVEY_SETTINGS } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TeamRole } from "@/features/team/types";
import { LoyaltyMomentsPage } from "./LoyaltyPages";
import { legacyLoyaltyPath } from "./loyaltyRoutes";
import { surveyIssuesOf, surveyPreviewOf } from "./surveySettingsModel";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));

const TOKEN = "mock-acc_admin-loyalty";
const PAGE_TIMEOUT = 15_000;
const DAY_MS = 86_400_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const menuIds = (role: TeamRole) => buildAppNavigation((key) => key, buildAccess({ role })).flatMap((entry) => (entry.kind === "item" ? [entry.id] : []));

function renderMoments(route: string) {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <Routes>
        <Route path="/fidelizacion/momentos" element={<LoyaltyMomentsPage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN },
  );
}

/** Una reseña real de 3 estrellas de ayer, en la sede de la cabecera. */
function addReview(rating: number) {
  const client = db.calendar.clients.find((item) => item.id !== WALK_IN_CLIENT.id)!;
  const barber = db.team.members.find((member) => member.role === "barbero-comision" && (member.branchIds ?? []).includes(DEFAULT_BRANCH_ID))!;
  const appointment = { id: "apt_loyal_1", branchId: DEFAULT_BRANCH_ID, clientId: client.id, barberId: barber.id, serviceIds: [], start: new Date(Date.now() - DAY_MS).toISOString() } as unknown as MockAppointment;
  db.calendar.appointments = [...db.calendar.appointments, appointment];
  db.booking.reviews = [{ id: "rev_loyal_1", appointmentId: appointment.id, clientId: client.id, clientName: client.name, barberId: barber.id, rating, comment: "Bien.", createdAt: new Date().toISOString() }];
}

describe("Fidelización como módulo", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    setActionsPlacement("inline");
  });

  afterEach(() => setActionsPlacement("rail"));

  test("es su propio ítem del menú, después de Clientes, solo para quien gestiona", () => {
    const owner = menuIds("owner");
    expect(owner.indexOf("fidelizacion")).toBe(owner.indexOf("clientes") + 1);
    expect(menuIds("admin")).toContain("fidelizacion");
    expect(menuIds("recepcion")).not.toContain("fidelizacion");
    expect(menuIds("barbero-comision")).not.toContain("fidelizacion");
  });

  test("los enlaces de cuando era una pestaña de Clientes llevan a su sitio", () => {
    expect(legacyLoyaltyPath("/clientes/satisfaccion", "?vista=attention")).toBe("/fidelizacion/satisfaccion?vista=attention");
    expect(legacyLoyaltyPath("/clientes/fidelizacion", "?seccion=momentos")).toBe("/fidelizacion/momentos");
    expect(legacyLoyaltyPath("/clientes/fidelizacion", "?seccion=todo")).toBe("/fidelizacion/metricas");
    expect(legacyLoyaltyPath("/clientes/fidelizacion", "?campana=cmp_1")).toBe("/fidelizacion/campanas?campana=cmp_1");
    expect(legacyLoyaltyPath("/clientes/campanas", "")).toBe("/fidelizacion/campanas");
  });

  test("el mensaje de la encuesta necesita {enlace} y la vista previa lo llena con un cliente de ejemplo", () => {
    expect(surveyIssuesOf(DEFAULT_SURVEY_SETTINGS)).toEqual({});
    expect(surveyIssuesOf({ ...DEFAULT_SURVEY_SETTINGS, message: "Hola {nombre}" }).message).toBe("loyalty.survey.error.messageLink");
    expect(surveyIssuesOf({ ...DEFAULT_SURVEY_SETTINGS, googleUrl: "no es un enlace" }).googleUrl).toBe("loyalty.survey.error.googleUrl");
    expect(surveyPreviewOf("Hola {nombre}, ¿cómo te fue con {barbero}? {enlace}", { name: "Andrés", barber: "Samuel", shop: "", link: "x.co/1" })).toBe("Hola Andrés, ¿cómo te fue con Samuel? x.co/1");
  });

  test("qué cuenta como mala lo dice la configuración: con «2 o menos», una de 3 estrellas ya no pide atención", () => {
    addReview(3);
    expect(satisfactionReport().items[0].recovery?.status).toBe("open");
    db.booking.surveySettings = { ...DEFAULT_SURVEY_SETTINGS, lowRating: 2 };
    expect(satisfactionReport().items[0].recovery).toBeNull();
  });

  test(
    "Momentos tiene el molde de Seguimiento: tres cifras, «Por atender» de los momentos y su tabla, sin tarjetas por momento",
    async () => {
      // Arrange + Act
      renderMoments("/fidelizacion/momentos");
      const numbers = await screen.findByTestId("follow-up-numbers", undefined, { timeout: PAGE_TIMEOUT });
      // Assert: arriba, a lo sumo tres cifras
      expect(within(numbers).getByText("Vuelven tras el contacto")).toBeInTheDocument();
      expect(within(numbers).getByText("Esperando respuesta")).toBeInTheDocument();
      expect(within(numbers).queryByText("Frente a los apartados")).not.toBeInTheDocument();
      expect(numbers.firstElementChild?.children.length).toBeLessThanOrEqual(3);
      expect(screen.getByTestId("follow-up-attention")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /Casos de los momentos/ })).toBeInTheDocument();
      // Cada momento frente a los apartados vive en el Resumen, no aquí.
      expect(screen.queryByTestId("loyalty-moments")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "el panel de un caso de Momentos cuenta lo de Fidelización, no sus seguimientos por ritmo",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderMoments("/fidelizacion/momentos?vista=resultados");
      const table = await screen.findByTestId("moment-cases", undefined, { timeout: PAGE_TIMEOUT });
      const [first] = await within(table).findAllByRole("button", { name: /^(?!Seleccionar|Acciones)[A-ZÁÉÍÓÚ][a-záéíóú]+ [A-ZÁÉÍÓÚ]/ }, { timeout: PAGE_TIMEOUT });
      // Act
      await user.click(first);
      // Assert
      expect(await screen.findByTestId("moment-case-holdings", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(await screen.findByTestId("moment-case-given", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(screen.queryByTestId("follow-up-case-works")).not.toBeInTheDocument();
      expect(screen.queryByText("Sus seguimientos")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "Configurar › Momentos: cada momento se abre como página del cajón y se guarda en las reglas",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderMoments("/fidelizacion/momentos?configurar=momentos");
      const list = await screen.findByTestId("moment-settings", undefined, { timeout: PAGE_TIMEOUT });
      // «Falla seguido» no está: es del seguimiento.
      expect(within(list).queryByText("Falla seguido")).not.toBeInTheDocument();
      // Act: el aniversario celebra también los 3 meses
      await user.click(within(list).getByRole("button", { name: /Aniversario/ }));
      await user.click(within(await screen.findByTestId("follow-up-anniversary-milestones")).getByRole("button", { name: /3 meses/ }));
      await user.click(screen.getByRole("button", { name: "Volver" }));
      expect(screen.getByTestId("moment-settings")).toBeInTheDocument();
      await user.click(screen.getByTestId("loyalty-settings-save"));
      // Assert
      await waitFor(() => expect(db.customers.followUps?.rules?.anniversary.milestones).toEqual([3, 6, 12, 24]));
    },
    PAGE_TIMEOUT * 2,
  );

  test(
    "Configurar › Encuesta: sin {enlace} no se puede guardar; con él, queda en el servidor",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderMoments("/fidelizacion/momentos?configurar=encuesta");
      const form = await screen.findByTestId("survey-settings", undefined, { timeout: PAGE_TIMEOUT });
      const message = within(form).getByTestId("survey-message");
      // Act: sin el enlace
      await user.clear(message);
      await user.type(message, "Hola {{nombre}");
      expect(screen.getByTestId("loyalty-settings-save")).toBeDisabled();
      await user.type(message, " {{enlace}");
      await user.click(within(within(form).getByTestId("survey-low")).getByRole("radio", { name: "2 estrellas o menos" }));
      await user.click(screen.getByTestId("loyalty-settings-save"));
      // Assert
      await waitFor(() => expect(db.booking.surveySettings).toMatchObject({ lowRating: 2, message: "Hola {nombre} {enlace}" }));
    },
    PAGE_TIMEOUT * 2,
  );
});
