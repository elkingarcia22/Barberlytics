import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));
import { http, HttpResponse } from "msw";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { server } from "@/mocks/server";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { BookProfilePage } from "./BookProfilePage";
import { FollowUpReviewDrawer } from "./FollowUpReviewDrawer";
import { RetentionPage } from "./retention/RetentionPage";
import { FollowUpsPage } from "./FollowUpsPage";
import type { FollowUpsResponse } from "./followUpTypes";

const TOKEN = "mock-acc_admin-fu-page";
const PAGE_TIMEOUT = 15_000;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

async function followUps(): Promise<FollowUpsResponse> {
  return (await fetch("http://localhost/api/customers-v2/follow-ups?branchId=ma", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
}

async function approveAll(data: FollowUpsResponse) {
  await fetch("http://localhost/api/customers-v2/follow-ups/batch", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ items: data.items.map((item) => ({ clientId: item.clientId, body: "Hola" })) }) });
}

function renderPage(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes/seguimiento" element={<FollowUpsPage />} />
        <Route path="/clientes/metricas" element={<RetentionPage />} />
        <Route path="/clientes/:id" element={<BookProfilePage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

describe("Clientes 2 › Seguimiento", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test(
    "la cola dice cuántos hay para llamar, y el filtro de la columna Motivo la filtra",
    async () => {
      // Arrange
      const data = await followUps();
      const lost = data.items.filter((item) => item.reason === "lost" && item.task !== "write" && item.pausedUntil === null);
      const user = userEvent.setup();
      renderPage("/clientes/seguimiento?vista=por-hacer");
      // Act
      await user.click(await screen.findByRole("button", { name: "Filtrar por Motivo" }, { timeout: PAGE_TIMEOUT }));
      expect(screen.getByText(/para llamar/)).toBeInTheDocument();
      await user.click(await screen.findByRole("menuitemradio", { name: /Para recuperar/ }));
      // Assert
      expect(screen.queryByTestId("follow-up-reasons")).not.toBeInTheDocument();
      expect(await screen.findByRole("button", { name: lost[0].name })).toBeInTheDocument();
      const other = data.items.find((item) => item.reason !== "lost" && item.task !== "write")!;
      expect(screen.queryByRole("button", { name: other.name })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "los mensajes por aprobar van en «Por atender», no en la tabla; el filtro de tarea los pone en ella",
    async () => {
      // Arrange
      const data = await followUps();
      const writes = data.items.filter((item) => item.task === "write" && item.pausedUntil === null);
      const user = userEvent.setup();
      renderPage("/clientes/seguimiento?vista=por-hacer");
      // Act
      const center = await screen.findByTestId("follow-up-attention", undefined, { timeout: PAGE_TIMEOUT });
      await user.click(within(center).getByTestId("attention-toggle"));
      const topic = within(center).getByTestId("attention-topic-write");
      // Assert
      expect(topic).toHaveTextContent(String(writes.length));
      expect(screen.queryByRole("button", { name: writes[0].name })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "recepción abre en Por hacer y no ve los mensajes por aprobar",
    async () => {
      // Arrange
      db.sessions.set(TOKEN, "acc_reception");
      const data = await followUps();
      const call = data.items.find((item) => item.task !== "write" && item.pausedUntil === null)!;
      // Act
      renderPage("/clientes/seguimiento", "recepcion");
      // Assert
      expect(await screen.findByRole("button", { name: call.name }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(screen.queryByTestId("attention-topic-write")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "recepción trabaja la cola pero no escribe",
    async () => {
      // El permiso de aprobar lo decide el servidor por la sesión, no la pantalla.
      db.sessions.set(TOKEN, "acc_reception");
      renderPage("/clientes/seguimiento?vista=por-hacer", "recepcion");
      expect(await screen.findByText(/Los mensajes los envía el dueño o el administrador/, undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "con una queja sin resolver, el panel la pone primero y recomienda llamarlo por ella",
    async () => {
      // Arrange
      const task = (await followUps()).items.find((item) => item.complaint !== null && item.pausedUntil === null);
      if (!task?.complaint) throw new Error("La demo no trae un caso con queja sin resolver");
      // Act
      renderPage(`/clientes/seguimiento?caso=${task.clientId}`);
      // Assert: la queja va arriba, con su calificación, y el dueño la puede atender en Satisfacción.
      const complaint = await screen.findByTestId("follow-up-complaint", {}, { timeout: PAGE_TIMEOUT });
      expect(complaint).toHaveTextContent("Qué decirle");
      expect(within(complaint).getByTestId("follow-up-complaint-open")).toHaveTextContent("Atender la queja");
      expect(screen.getByTestId("follow-up-case")).toHaveTextContent(/Llamarlo por su queja/);
    },
    PAGE_TIMEOUT
  );

  test(
    "el panel del cliente anota la llamada y lo pasa a Resultados, esperando",
    async () => {
      // Arrange
      const task = (await followUps()).items.find((item) => item.channel === "call" && item.pausedUntil === null)!;
      const user = userEvent.setup();
      renderPage(`/clientes/seguimiento?caso=${task.clientId}`);
      // Act
      const panel = await screen.findByTestId("follow-up-case");
      expect(panel).toHaveAttribute("data-mode", "todo");
      await user.click(await screen.findByTestId("follow-up-case-log-call"));
      await user.click(await screen.findByRole("menuitem", { name: "No contestó" }));
      // Assert
      await waitFor(() => expect(screen.getByTestId("follow-up-case")).toHaveAttribute("data-mode", "waiting"), { timeout: PAGE_TIMEOUT });
      expect(await within(screen.getByTestId("follow-up-case-history")).findByText(/No contestó/)).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "los pausados siguen en Por hacer, en su propio filtro",
    async () => {
      // Arrange
      const [first] = (await followUps()).items;
      await fetch(`http://localhost/api/customers-v2/follow-ups/${first.clientId}`, { method: "PATCH", headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ pausedUntil: new Date(Date.now() + 7 * 86_400_000).toISOString() }) });
      const user = userEvent.setup();
      renderPage("/clientes/seguimiento?vista=por-hacer");
      // Act
      await screen.findByText(/para llamar/, undefined, { timeout: PAGE_TIMEOUT });
      expect(screen.queryByRole("button", { name: first.name })).not.toBeInTheDocument();
      await user.click(screen.getByTestId("follow-up-paused"));
      // Assert
      expect(await screen.findByRole("button", { name: first.name })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "revisar los mensajes enseña cada uno y enviarlos los pone en la cola de WhatsApp",
    async () => {
      // Arrange
      const data = await followUps();
      const messages = data.items.filter((item) => item.channel === "message");
      const onApproved = vi.fn();
      const user = userEvent.setup();
      renderWithProviders(<FollowUpReviewDrawer items={data.items} data={data} nameOf={(id) => data.barbers.find((barber) => barber.id === id)?.name ?? null} onClose={() => {}} onApproved={onApproved} />, { token: TOKEN });
      const review = await screen.findByTestId("follow-up-review");
      const firstName = messages[0].name.split(" ")[0];
      // Puede haber dos clientes con el mismo nombre: basta con que el saludo esté.
      expect(within(review).getAllByText(new RegExp(`^Hola ${firstName}, .*${data.shopName}`)).length).toBeGreaterThan(0);
      // Act
      await user.click(screen.getByTestId("follow-up-approve"));
      // Assert
      await waitFor(() => expect(onApproved).toHaveBeenCalled());
      const queued = (db.booking.outbox ?? []).filter((message) => message.kind === "reactivation" && message.body?.startsWith("Hola"));
      expect(queued.length).toBeGreaterThan(0);
      expect(queued.length).toBeLessThanOrEqual(messages.length);
    },
    PAGE_TIMEOUT
  );

  test(
    "«Redactar con IA» cambia cada mensaje por el borrador, con los datos de cada cliente puestos por la app",
    async () => {
      // Arrange: la IA devuelve una plantilla con marcadores; lo que pide no lleva datos de clientes.
      const asked: Record<string, unknown>[] = [];
      server.use(
        http.post("*/api/narrative", async ({ request }) => {
          const body = (await request.json()) as Record<string, unknown>;
          asked.push(body);
          return HttpResponse.json({ text: body.offer ? "{nombre}, el {dia} hay hueco para ti. ¿Te lo guardo?" : "{nombre}, en {barberia} te esperamos cuando quieras.", model: "claude-haiku-5-5" });
        })
      );
      const data = await followUps();
      const messages = data.items.filter((item) => item.channel === "message");
      const user = userEvent.setup();
      renderWithProviders(<FollowUpReviewDrawer items={data.items} data={data} nameOf={(id) => data.barbers.find((barber) => barber.id === id)?.name ?? null} onClose={() => {}} onApproved={() => {}} />, { token: TOKEN });
      const review = await screen.findByTestId("follow-up-review");
      const firstName = messages[0].name.split(" ")[0];
      // Act
      await user.click(screen.getByTestId("follow-up-draft"));
      // Assert
      expect(await within(review).findByTestId("follow-up-draft-badge")).toBeInTheDocument();
      expect(within(review).getAllByText(new RegExp(`^${firstName}, (el .* hay hueco para ti|en ${data.shopName} te esperamos)`)).length).toBeGreaterThan(0);
      expect(asked.every((body) => body.kind === "message" && !JSON.stringify(body).includes(messages[0].name))).toBe(true);
      // Volver a la plantilla deja los mensajes de siempre.
      await user.click(screen.getByTestId("follow-up-draft-reset"));
      expect(within(review).queryByTestId("follow-up-draft-badge")).not.toBeInTheDocument();
      // Puede haber dos clientes con el mismo nombre: basta con que el saludo esté.
      expect(within(review).getAllByText(new RegExp(`^Hola ${firstName}, .*${data.shopName}`)).length).toBeGreaterThan(0);
    },
    PAGE_TIMEOUT
  );

  test(
    "sin IA, los mensajes se quedan con la plantilla",
    async () => {
      const data = await followUps();
      const user = userEvent.setup();
      const firstName = data.items.filter((item) => item.channel === "message")[0].name.split(" ")[0];
      renderWithProviders(<FollowUpReviewDrawer items={data.items} data={data} nameOf={() => null} onClose={() => {}} onApproved={() => {}} />, { token: TOKEN });
      const button = await screen.findByTestId("follow-up-draft");
      await user.click(button);
      // Al terminar de pedir, el botón vuelve; no hay borrador y los mensajes siguen siendo los de siempre.
      await waitFor(() => expect(button).toBeEnabled());
      expect(screen.queryByTestId("follow-up-draft-badge")).not.toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(`^Hola ${firstName}, `)).length).toBeGreaterThan(0);
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha guarda lo que se le escribió",
    async () => {
      // Arrange
      const data = await followUps();
      await approveAll(data);
      const contacted = (db.customers.followUps?.contacts ?? []).find((item) => item.outcome === "sent")!;
      // Act
      renderPage(`/clientes/${contacted.clientId}?pestana=relacion`);
      // «Lo que se le escribió» es una pestaña de «Lo que ha vivido con la barbería».
      await userEvent.setup().click(await screen.findByRole("tab", { name: /^Lo que se le escribió/ }));
      // Assert
      // El seguimiento va en la misma línea que los avisos de sus citas («Lo que se le escribió»).
      const card = await screen.findByTestId("book-follow-up");
      // Puede haber más de uno: la demo también trae sus momentos (cumpleaños, aniversario…).
      expect((await within(card).findAllByText(/Seguimiento · Mensaje enviado/)).length).toBeGreaterThan(0);
    },
    PAGE_TIMEOUT
  );

  test(
    "Métricas es su propia pestaña y se lleva el filtro de Seguimiento",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderPage("/clientes/seguimiento?rmotivo=late");
      // Act: de Seguimiento a Métricas, con el motivo puesto
      await user.click(await screen.findByRole("tab", { name: "Métricas" }, { timeout: PAGE_TIMEOUT }));
      // Assert
      const matrix = await screen.findByTestId("what-works", undefined, { timeout: PAGE_TIMEOUT });
      expect(within(matrix).getByText("Van tarde")).toBeInTheDocument();
      expect(within(matrix).queryByText("Para recuperar")).not.toBeInTheDocument();
      expect(screen.getByTestId("follow-up-metrics-kpis")).toBeInTheDocument();
      // Los responsables: los que más casos cerraron, y todos al pedirlo.
      const owners = within(screen.getByTestId("follow-up-by-owner"));
      expect(owners.getAllByRole("listitem").length).toBeLessThanOrEqual(8 + 2); // ocho filas y las dos de la leyenda
      const before = owners.getAllByRole("listitem").length;
      await user.click(owners.getByRole("button", { name: /^Ver los/ }));
      expect(owners.getAllByRole("listitem").length).toBeGreaterThan(before);
      expect(within(screen.getByTestId("follow-up-by-channel")).getByText("Llamada")).toBeInTheDocument();
      expect(within(screen.getByTestId("follow-up-by-channel")).getByText("WhatsApp")).toBeInTheDocument();
      expect(within(screen.getByTestId("follow-up-by-channel")).queryByText("Sin casos cerrados")).not.toBeInTheDocument();
      // La vista se elige en la misma tarjeta de filtros que en las demás.
      expect(within(screen.getByTestId("follow-up-metrics-filters")).getByRole("combobox", { name: "Vista" })).toHaveTextContent("Seguimiento");
    },
    PAGE_TIMEOUT
  );

  test(
    "el barbero no tiene la pestaña de Métricas",
    async () => {
      // Arrange
      renderPage("/clientes/seguimiento", "barbero-comision");
      // Assert
      await screen.findByRole("tab", { name: "Seguimiento" }, { timeout: PAGE_TIMEOUT });
      expect(screen.queryByRole("tab", { name: "Métricas" })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );
});
