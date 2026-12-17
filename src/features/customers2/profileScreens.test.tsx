import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

/* jsdom no tiene canvas: el lienzo de ECharts se sustituye por un hueco. */
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { BookProfilePage } from "./BookProfilePage";
import type { BookResponse } from "./types";

/**
 * Lo que la ficha del cliente tiene que seguir haciendo ahora que es la única (antes lo probaba la ficha vieja de
 * `features/customers`): corregir y borrar notas, pedir el permiso de salud, el cliente que no existe y lo que ve
 * un barbero.
 */

const OWNER = "mock-acc_admin-test";
const BARBER = "mock-acc_barber-test";
const PAGE_TIMEOUT = 15_000;

function renderProfile(id: string, { role = "owner", token = OWNER, query = "" }: { role?: TeamRole; token?: string; query?: string } = {}) {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes/:id" element={<BookProfilePage />} />
      </Routes>
    </AccessProvider>,
    { route: `/clientes/${id}?${query.replace(/^&/, "")}`, token }
  );
}

async function listAs(token: string): Promise<BookResponse> {
  return (await fetch("http://localhost/api/customers-v2", { headers: { authorization: `Bearer ${token}` } })).json();
}

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("la ficha del cliente", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(BARBER, "acc_barber");
  });

  test(
    "una nota del cliente se corrige y se borra desde la ficha",
    async () => {
      // Arrange
      const client = db.calendar.clients.find((item) => item.notes.some((note) => note.kind === "note"));
      const note = client?.notes.find((item) => item.kind === "note");
      if (!client || !note) throw new Error("La semilla no trae un cliente con notas");
      const user = userEvent.setup();
      renderProfile(client.id, { query: "pestana=perfil" });
      const notes = await screen.findByTestId("customer-notes");
      // Act: corregirla
      await user.click(within(notes).getByRole("button", { name: `Acciones de ${note.text}` }));
      await user.click(await screen.findByRole("menuitem", { name: "Editar" }));
      const field = await screen.findByTestId("client-note-edit-text");
      await user.clear(field);
      await user.type(field, "Prefiere la máquina en el 2");
      await user.click(screen.getByTestId("client-note-save"));
      // Assert
      await vi.waitFor(() => expect(db.calendar.clients.find((item) => item.id === client.id)?.notes.find((item) => item.id === note.id)?.text).toBe("Prefiere la máquina en el 2"));
      // Act: borrarla
      await user.click(await within(screen.getByTestId("customer-notes")).findByRole("button", { name: "Acciones de Prefiere la máquina en el 2" }));
      await user.click(await screen.findByRole("menuitem", { name: "Eliminar" }));
      await user.click(await screen.findByRole("button", { name: "Eliminar" }));
      // Assert
      await vi.waitFor(() => expect(db.calendar.clients.find((item) => item.id === client.id)?.notes.some((item) => item.id === note.id)).toBe(false));
    },
    PAGE_TIMEOUT
  );

  test(
    "en Métricas, el barbero y la sede van sueltos en la barra y las cifras pasan a contar solo esas visitas",
    async () => {
      // Arrange: un cliente que ha ido a dos sedes.
      const user = userEvent.setup();
      renderProfile("cli_005", { query: "&pestana=metricas" });
      expect(await screen.findByTestId("metrics-filter-barber")).toBeInTheDocument();
      expect(screen.queryByTestId("metrics-scoped")).not.toBeInTheDocument();
      // Act
      await user.click(await screen.findByTestId("metrics-filter-branch"));
      await user.click(await screen.findByRole("option", { name: "North Carolina" }));
      // Assert
      expect(await screen.findByTestId("metrics-scoped")).toHaveTextContent(/de \d+ visitas/);
      expect(screen.getByTestId("metrics-filter-branch")).toHaveTextContent("North Carolina");
    },
    PAGE_TIMEOUT
  );

  test(
    "lo que calificó llega a su ficha: una línea en «Para atenderlo» y, en Métricas, su bloque con el cajón de Satisfacción",
    async () => {
      // Arrange: un cliente con varias calificaciones en la demo.
      const user = userEvent.setup();
      const report = (await (await fetch("http://localhost/api/customers-v2/satisfaction", { headers: { authorization: `Bearer ${OWNER}` } })).json()) as { items: { clientId: string }[] };
      const counts = new Map<string, number>();
      for (const item of report.items) counts.set(item.clientId, (counts.get(item.clientId) ?? 0) + 1);
      const id = [...counts].find(([, count]) => count > 1)?.[0];
      if (!id) throw new Error("La demo no trae un cliente con varias calificaciones");
      // Act
      const view = renderProfile(id);
      // Assert: el Resumen dice su ponderado y su última calificación.
      const field = await screen.findByTestId("profile-summary-sat", {}, { timeout: PAGE_TIMEOUT });
      expect(field).toHaveTextContent(/★/);
      expect(field).toHaveTextContent(/La última:/);
      view.unmount();

      // Act: en Métricas, el bloque abre el cajón con todas sus calificaciones.
      renderProfile(id, { query: "&pestana=metricas" });
      const hero = await screen.findByTestId("profile-sat-hero", {}, { timeout: PAGE_TIMEOUT });
      expect(screen.getByTestId("profile-sat-timeline")).toBeInTheDocument();
      await user.click(within(hero).getByTestId("profile-sat-open"));
      // Assert: el mismo cajón de Fidelización, sin el botón que llevaría a la ficha en la que ya estamos.
      const responses = await screen.findByTestId("satisfaction-client-responses");
      expect(within(responses).getAllByRole("button").length).toBe(counts.get(id));
      expect(screen.queryByRole("button", { name: /Abrir su ficha/ })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT * 2
  );

  test(
    "en Métricas, lo que le mandamos son tres tarjetas y cada una abre su detalle en el cajón, filtrado por su clase",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderProfile("cli_029", { query: "&pestana=metricas" });
      const cards = await screen.findByTestId("profile-touches", {}, { timeout: PAGE_TIMEOUT });
      expect(within(cards).getByTestId("profile-touches-campaign")).toHaveTextContent("Campañas");
      expect(within(cards).getByTestId("profile-touches-moment")).toHaveTextContent("Momentos");
      expect(within(cards).getByTestId("profile-touches-followUp")).toHaveTextContent("Seguimiento");
      const open = within(cards).getAllByRole("button", { name: /^Ver detalle: / })[0];
      if (!open) throw new Error("La semilla no trae toques para este cliente");
      const kind = (open.getAttribute("aria-label") ?? "").replace("Ver detalle: ", "");
      // Act
      await user.click(open);
      // Assert: el cajón abre con esa clase marcada y solo sus toques.
      const detail = await screen.findByTestId("profile-touches-detail");
      expect(within(detail).getByRole("button", { name: new RegExp(`^${kind}`) })).toHaveAttribute("aria-pressed", "true");
      const rows = within(detail).getAllByTestId("profile-touch");
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) expect(row).toHaveTextContent(kind);
      // Act: «Todos» muestra lo de todas las clases.
      await user.click(within(detail).getByRole("button", { name: /^Todos/ }));
      // Assert
      expect(within(detail).getAllByTestId("profile-touch").length).toBeGreaterThanOrEqual(rows.length);
    },
    PAGE_TIMEOUT
  );

  test(
    "el permiso de salud se pide con el guion y la copia de datos queda en el registro",
    async () => {
      // Arrange
      vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => undefined }));
      const client = db.calendar.clients.find((item) => item.id !== "cli_walkin" && item.notes.length === 0 && !db.customers.profiles[item.id]);
      if (!client) throw new Error("La semilla no trae un cliente sin perfil");
      const user = userEvent.setup();
      const view = renderProfile(client.id, { query: "&pestana=perfil" });
      // El permiso de salud va en Perfil › Notas, al mirar alergias o medicamentos (lo que deja anotar).
      const kinds = await screen.findByTestId("notes-kind");
      await user.click(within(kinds).getAllByRole("button")[1]);
      const consent = await screen.findByTestId("customer-health-consent");
      expect(consent).toHaveTextContent(/sin permiso/i);
      // Act
      await user.click(within(consent).getByTestId("customer-health-grant"));
      expect(await screen.findByText(/es voluntario/i)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Sí, lo aceptó hoy" }));
      await vi.waitFor(() => expect(db.customers.profiles[client.id]?.healthConsent?.accepted).toBe(true));
      // Más abajo en Perfil, sus permisos (solo el de promociones) y la privacidad con sus solicitudes; en Fidelidad, nada de eso.
      view.unmount();
      const loyalty = renderProfile(client.id, { query: "&pestana=relacion" });
      expect(await screen.findByTestId("profile-v2-relationship")).toBeInTheDocument();
      expect(screen.queryByTestId("customer-privacy")).not.toBeInTheDocument();
      loyalty.unmount();
      renderProfile(client.id, { query: "&pestana=perfil" });
      const privacy = await screen.findByTestId("customer-privacy");
      expect(within(await screen.findByTestId("profile-consents")).queryByTestId("customer-health-consent")).not.toBeInTheDocument();
      await user.click(within(privacy).getByTestId("customer-privacy-export"));
      // Assert
      expect(await within(privacy).findByText("Copia de sus datos")).toBeInTheDocument();
      expect(db.customers.privacyRequests?.[0]).toMatchObject({ clientId: client.id, type: "export", status: "done" });
    },
    PAGE_TIMEOUT
  );

  test(
    "un cliente que no existe ofrece volver a la lista",
    async () => {
      renderProfile("no-existe");
      expect(await screen.findByText("Ese cliente no existe")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /volver a clientes/i })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "un barbero no abre la ficha de un cliente que no es suyo, y la suya la ve sin contacto ni privacidad",
    async () => {
      // Arrange
      const everyone = await listAs(OWNER);
      const mine = await listAs(BARBER);
      const foreign = everyone.items.find((item) => !mine.items.some((own) => own.id === item.id));
      const own = mine.items[0];
      if (!foreign || !own) throw new Error("La semilla no separa clientes del barbero");
      // Act
      const { unmount } = renderProfile(foreign.id, { role: "barbero-comision", token: BARBER });
      // Assert
      expect(await screen.findByText(/no es tuyo/i)).toBeInTheDocument();
      unmount();
      // Act: su propio cliente
      renderProfile(own.id, { role: "barbero-comision", token: BARBER, query: "&pestana=relacion" });
      // Assert
      expect(await screen.findByRole("heading", { name: new RegExp(own.name) })).toBeInTheDocument();
      expect(screen.queryByText(/•••/)).not.toBeInTheDocument();
      expect(screen.queryByTestId("customer-privacy")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );
});
