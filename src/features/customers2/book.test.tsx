import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";

/* jsdom no tiene canvas: el lienzo de ECharts se sustituye por un hueco y la prueba mide el texto. */
vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { BookPage } from "./BookPage";
import { BookProfilePage } from "./BookProfilePage";
import { reasonOf } from "./bookModel";
import type { BookResponse } from "./types";

/** Los botones de las filas de una lista (cada fila es un `ListItem`): los que abren su detalle. */
const rowButtons = (container: HTMLElement) => within(container).getAllByRole("listitem").map((row) => within(row).getAllByRole("button")[0]);

const TOKEN = "mock-acc_admin-test";
/** Las páginas cargan la lista completa del motor: con la suite entera pueden tardar. */
const PAGE_TIMEOUT = 15_000;

async function bookData(): Promise<BookResponse> {
  return (await fetch("http://localhost/api/customers-v2", { headers: { authorization: `Bearer ${TOKEN}` } })).json();
}

function renderBook(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes" element={<BookPage />} />
        <Route path="/clientes/:id" element={<BookProfilePage />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

/** jsdom no trae IntersectionObserver y el centinela de «cargar al bajar» de la lista lo pide. */
class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("Clientes 2", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test(
    "la lista muestra las cifras de toda la barbería, quién pasó su ventana y la etapa como filtro de columna",
    async () => {
      // Act
      renderBook("/clientes");
      // Assert
      expect(await screen.findByRole("heading", { name: "Clientes" })).toBeInTheDocument();
      expect(await screen.findByRole("button", { name: "Filtrar por Etapa" })).toBeInTheDocument();
      const shop = screen.getByTestId("book-shop");
      expect(within(shop).getByText("Vuelven una segunda vez")).toBeInTheDocument();
      expect(screen.queryByText("Toda la barbería")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Filtros de la lista" })).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Quién necesita algo hoy" })).toHaveTextContent("temas por atender");
    },
    PAGE_TIMEOUT
  );

  test(
    "elegir una etapa en su columna filtra la lista, no cuenta en el panel y las cifras no cambian",
    async () => {
      // Arrange
      const data = await bookData();
      const newcomer = data.items.find((row) => row.state.stage === "new")!;
      const user = userEvent.setup();
      renderBook("/clientes");
      await user.click(await screen.findByRole("button", { name: "Filtrar por Etapa" }));
      const before = screen.getByTestId("book-shop").textContent;
      // Act
      await user.click(await screen.findByRole("menuitemradio", { name: /VIP/ }));
      // Assert
      expect(screen.queryByTestId("book-filters-count")).not.toBeInTheDocument();
      expect(screen.queryByText(/^1 pasaron/)).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: `Abrir la ficha de ${newcomer.name}` })).not.toBeInTheDocument();
      expect(screen.getByTestId("book-shop").textContent).toBe(before);
    },
    PAGE_TIMEOUT
  );

  test(
    "un tema de «por atender» abre su panel con esos clientes, cada uno con «Crear cita», sin filtrar la lista",
    async () => {
      // Arrange
      const data = await bookData();
      const lost = data.items.filter((row) => reasonOf(row) === "lost");
      expect(lost.length).toBeGreaterThan(0);
      const user = userEvent.setup();
      renderBook("/clientes");
      // Act
      await user.click(await screen.findByTestId("attention-toggle"));
      await user.click(screen.getByTestId("attention-topic-lost"));
      // Assert
      const drawer = await screen.findByTestId("attention-drawer");
      const cases = within(drawer).getAllByTestId("attention-case");
      expect(cases).toHaveLength(lost.length);
      expect(within(drawer).getByText(lost[0].name)).toBeInTheDocument();
      expect(within(cases[0]).getByRole("button", { name: "Crear cita" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Ir a Seguimiento" })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el filtro de la columna Condición deja solo a los clientes con esa condición y el panel no lo repite",
    async () => {
      // Arrange
      const data = await bookData();
      const lost = data.items.filter((row) => row.state.condition?.kind === "lost");
      expect(lost.length).toBeGreaterThan(0);
      const user = userEvent.setup();
      renderBook("/clientes");
      // Act
      await user.click(await screen.findByRole("button", { name: "Filtrar por Condición" }));
      await user.click(await screen.findByRole("menuitemradio", { name: /Perdido/ }));
      // Assert
      await user.click(screen.getByRole("button", { name: "Filtros de la lista" }));
      const panel = await screen.findByTestId("book-filters");
      expect(within(panel).queryByTestId("book-filter-condition")).not.toBeInTheDocument();
      expect(within(panel).queryByTestId("book-filter-stage")).not.toBeInTheDocument();
      expect(within(panel).getByTestId("book-filter-source")).toBeInTheDocument();
      await user.keyboard("{Escape}");
      for (const row of lost.slice(0, 3)) expect(await screen.findByRole("button", { name: `Abrir la ficha de ${row.name}` })).toBeInTheDocument();
      const someoneElse = data.items.find((row) => row.state.condition?.kind !== "lost")!;
      expect(screen.queryByRole("button", { name: `Abrir la ficha de ${someoneElse.name}` })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "la columna Relación filtra por un barbero: quedan solo los clientes que se ganó",
    async () => {
      // Arrange
      const data = await bookData();
      const earned = data.items.find((row) => row.state.relationship.kind === "barber" && row.state.relationship.barberId)!;
      const barber = data.barbers.find((item) => item.id === earned.state.relationship.barberId)!;
      const other = data.items.find((row) => row.state.relationship.barberId !== barber.id)!;
      const user = userEvent.setup();
      renderBook("/clientes");
      // Act
      await user.click(await screen.findByRole("button", { name: "Filtrar por Relación" }));
      await user.click(await screen.findByRole("menuitemradio", { name: new RegExp(`^De ${barber.name.split(" ")[0]}`) }));
      // Assert
      expect(await screen.findByRole("button", { name: `Abrir la ficha de ${earned.name}` })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: `Abrir la ficha de ${other.name}` })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "ordenar por Visitas pone primero a quien más vino y el segundo clic invierte",
    async () => {
      // Arrange
      const data = await bookData();
      const byVisits = [...data.items].sort((a, b) => b.state.completedVisits - a.state.completedVisits || a.name.localeCompare(b.name, "es"));
      const user = userEvent.setup();
      renderBook("/clientes");
      const firstName = () => screen.getAllByRole("button", { name: /^Abrir la ficha de / })[0].textContent;
      // Act
      await user.click(await screen.findByRole("button", { name: "Visitas" }));
      // Assert
      expect(firstName()).toBe(byVisits[0].name);
      await user.click(screen.getByRole("button", { name: "Visitas" }));
      const fewest = Math.min(...data.items.map((row) => row.state.completedVisits));
      const ascFirst = data.items.filter((row) => row.state.completedVisits === fewest).map((row) => row.name).sort((a, b) => a.localeCompare(b, "es"))[0];
      expect(firstName()).toBe(ascFirst);
    },
    PAGE_TIMEOUT
  );

  test(
    "Métricas junta todas las cifras de la ficha por bloques",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip");
      if (!vip) throw new Error("La semilla no trae un VIP");
      const user = userEvent.setup();
      renderBook(`/clientes/${vip.id}`);
      // Act: la ficha abre en el Resumen; Métricas, el tablero, va justo después
      const tabs = await screen.findAllByRole("tab");
      expect(tabs[0]).toHaveTextContent("Resumen");
      expect(tabs[1]).toHaveTextContent("Métricas");
      await user.click(tabs[1]);
      // Assert: las cifras de toda la vida, de sus visitas, de su ritmo y de su fidelidad, en una sola pestaña
      const metrics = await screen.findByTestId("profile-v2-metrics");
      // Arriba, las 8 cifras que lo leen sin hacer scroll; debajo, el detalle sin repetirlas
      const kpis = within(metrics).getByTestId("metrics-kpis");
      expect(kpis.children).toHaveLength(8);
      expect(within(kpis).getByText("Cada cuánto viene")).toBeInTheDocument();
      expect(within(metrics).getByTestId("metrics-mosaic")).toBeInTheDocument();
      expect(within(within(metrics).getByTestId("metrics-mosaic")).queryByText("Reserva en línea")).not.toBeInTheDocument();
      expect(within(metrics).getByRole("heading", { name: "Sus visitas, mes a mes" })).toBeInTheDocument();
      expect(within(metrics).getByTestId("profile-v2-gaps")).toBeInTheDocument();
      expect(await within(metrics).findByTestId("loyalty-kpis")).toBeInTheDocument();
      expect(within(metrics).queryByRole("heading", { name: "Qué pide y con quién" })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha abre en el Resumen, con lo que pide actuar ya y el camino a cada pestaña",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip");
      if (!vip) throw new Error("La semilla no trae un VIP");
      const user = userEvent.setup();
      renderBook(`/clientes/${vip.id}`);
      // Act
      const summary = await screen.findByTestId("profile-v2-summary");
      // Assert: lo que toca, lo de antes de escribirle y lo de la silla; las cifras completas siguen en Métricas
      expect(within(summary).getByText("Lo que toca ahora")).toBeInTheDocument();
      expect(await within(summary).findByTestId("profile-summary-contact")).toBeInTheDocument();
      expect(within(summary).getByTestId("profile-summary-chair")).toBeInTheDocument();
      expect(within(summary).getByTestId("profile-summary-who")).toBeInTheDocument();
      expect(within(summary).queryByTestId("metrics-mosaic")).not.toBeInTheDocument();
      // Su momento va completo (ritmo, etapa y de quién es cliente) con su próxima cita y la última
      expect(within(summary).getByTestId("profile-v2-moment")).toBeInTheDocument();
      expect(within(summary).getByTestId("profile-summary-next")).toBeInTheDocument();
      expect(within(summary).getByTestId("profile-summary-last")).toBeInTheDocument();
      // Y «Ver en Perfil» lleva a su pestaña
      await user.click(within(summary).getByTestId("profile-summary-see-perfil"));
      expect(await screen.findByTestId("profile-v2-person")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el Perfil cuenta quién es, sin cifras",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip");
      if (!vip) throw new Error("La semilla no trae un VIP");
      // Act
      renderBook(`/clientes/${vip.id}?pestana=perfil`);
      // Assert: quién es y cómo atenderlo; las cifras viven solo en Métricas
      expect(await screen.findByTestId("profile-v2-person")).toBeInTheDocument();
      expect(screen.getByTestId("profile-person-serve")).toBeInTheDocument();
      expect(screen.queryByTestId("metrics-mosaic")).not.toBeInTheDocument();
      expect(screen.queryByRole("radio", { name: "Cifras por pestaña" })).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha cuenta su momento, lo que viene y su recorrido",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip" && row.state.rhythmDays !== null);
      if (!vip) throw new Error("La semilla no trae un VIP con ritmo");
      const user = userEvent.setup();
      renderBook(`/clientes/${vip.id}?pestana=resumen`);
      // Assert: Métricas arranca por su momento y lo que viene
      expect(await screen.findByTestId("profile-v2-moment")).toHaveTextContent("etapa más alta");
      expect(screen.getByTestId("profile-v2-meter")).toBeInTheDocument();
      expect(screen.getByTestId("profile-v2-forecast")).toBeInTheDocument();
      // Act: el recorrido vive en Visitas, con el periodo como rango de fechas (por defecto, los últimos doce meses)
      await user.click(screen.getByRole("tab", { name: /Visitas/ }));
      // Assert: su historial con sus sub-pestañas (cada cuánto vuelve vive en Métricas)
      const history = await screen.findByTestId("journey-history");
      expect(screen.getByRole("tab", { name: /Con quién se corta/ })).toBeInTheDocument();
      // Act: una visita abre su detalle en un cajón
      const rows = rowButtons(history);
      await user.click(rows[rows.length - 1]);
      const visitDrawer = await screen.findByRole("dialog");
      expect(await within(visitDrawer).findByTestId("journey-visit-detail")).toHaveTextContent("Visita número");
      expect(within(visitDrawer).getAllByText(/Primera visita|Pasó a/).length).toBeGreaterThan(0);
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      // Act: un barbero también abre su cajón, y desde ahí se filtra el historial
      await user.click(screen.getByRole("tab", { name: /Con quién se corta/ }));
      const barbers = await screen.findByTestId("journey-barbers");
      await user.click(rowButtons(barbers)[0]);
      await user.click(await within(await screen.findByRole("dialog")).findByTestId("journey-barber-filter"));
      expect(await screen.findByText(/^Barbero:?/)).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el nombre abre el vistazo en un cajón, con la ficha completa a un botón, y las flechas pasan al siguiente de la lista",
    async () => {
      // Arrange
      const data = await bookData();
      const vips = data.items.filter((row) => row.state.stage === "vip").sort((a, b) => a.name.localeCompare(b.name, "es"));
      const user = userEvent.setup();
      renderBook(`/clientes?etapa=vip&orden=customer&dir=asc`);
      // Act
      await user.click(await screen.findByRole("button", { name: `Abrir la ficha de ${vips[0].name}` }));
      // Assert
      const drawer = await screen.findByRole("dialog");
      expect(await within(drawer).findByTestId("book-peek")).toBeInTheDocument();
      expect(within(drawer).getByText(vips[0].name)).toBeInTheDocument();
      // Lo de arriba cambia según su momento, siempre con la misma tarjeta.
      expect(within(drawer).getByTestId("book-peek-lens")).toHaveAttribute("data-lens");
      // Es un vistazo: sin las pestañas de la ficha, con el botón que la abre entera.
      expect(within(drawer).queryByRole("tab", { name: /Métricas/ })).not.toBeInTheDocument();
      expect(within(drawer).getByRole("button", { name: /Abrir ficha completa/ })).toBeInTheDocument();
      expect(within(drawer).getByRole("button", { name: "Cliente anterior" })).toBeDisabled();
      await user.click(within(drawer).getByRole("button", { name: "Cliente siguiente" }));
      expect(await within(drawer).findByText(vips[1].name)).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha dice etapa, relación y condición, y trae sus visitas",
    async () => {
      // Arrange
      const data = await bookData();
      const earned = data.items.find((row) => row.state.relationship.kind === "barber")!;
      const user = userEvent.setup();
      // Act
      // Su momento vive en Métricas (con las cifras juntas)
      renderBook(`/clientes/${earned.id}?pestana=resumen`);
      // Assert
      expect(await screen.findByRole("heading", { name: new RegExp(earned.name) })).toBeInTheDocument();
      const moment = await screen.findByTestId("profile-v2-moment");
      expect(within(moment).getByText("De quién es cliente")).toBeInTheDocument();
      expect(within(moment).getAllByText(/^De /).length).toBeGreaterThan(0);
      expect(within(moment).getByText("Su ritmo y lo que viene")).toBeInTheDocument();
      // El historial visita a visita vive en Visitas, junto con las cifras y los gráficos.
      await user.click(screen.getByRole("tab", { name: /Visitas/ }));
      const history = await screen.findByTestId("journey-history");
      expect(within(history).getAllByText(/Pedido por nombre/).length).toBeGreaterThan(0);
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha trae la actitud, los datos, el cumplimiento y, en el detalle de cada visita, cómo llegó y cómo pagó",
    async () => {
      // Arrange: la semilla le pone un reporte de actitud a cli_005.
      const user = userEvent.setup();
      // Act
      renderBook("/clientes/cli_005?pestana=metricas");
      // Assert: el cumplimiento y cómo reserva viven en Métricas; el historial de actitud y los datos, en el Perfil
      expect(await screen.findByText("Cómo cumple sus citas")).toBeInTheDocument();
      expect(screen.getByText("Cómo reserva")).toBeInTheDocument();
      await user.click(screen.getByRole("tab", { name: /Perfil/ }));
      // La actitud es una pestaña de «Notas y actitud».
      await user.click(await screen.findByRole("tab", { name: /^Actitud/ }));
      expect(await screen.findByTestId("profile-person-conduct")).toBeInTheDocument();
      expect(screen.getByText("Datos y contacto")).toBeInTheDocument();
      expect(screen.getByTestId("profile-person-origin")).toHaveTextContent("Cliente desde");
      await user.click(screen.getByRole("tab", { name: /Visitas/ }));
      // Lo que pide y los productos son sub-pestañas de su historial.
      await user.click(screen.getByRole("tab", { name: /Lo que pide/ }));
      const services = await screen.findByTestId("visit-services");
      await user.click(rowButtons(services)[0]);
      expect(await within(await screen.findByRole("dialog")).findByTestId("visit-service-detail")).toHaveTextContent("Quién se lo hace");
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      await user.click(screen.getByRole("tab", { name: /Productos/ }));
      // Cada producto abre su detalle.
      const products = await screen.findByTestId("visit-products");
      await user.click(rowButtons(products)[0]);
      expect(await within(await screen.findByRole("dialog")).findByTestId("visit-product-detail")).toHaveTextContent("Precio por unidad");
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      // Cómo pagó cada visita está en su detalle, en la sub-pestaña Citas del historial.
      await user.click(screen.getByRole("tab", { name: /Citas/ }));
      const history = await screen.findByTestId("journey-history");
      const paid = rowButtons(history).find((row) => !/Agendada|Canceló|No vino/.test(row.textContent ?? ""));
      await user.click(paid!);
      expect(await within(await screen.findByRole("dialog")).findByTestId("journey-visit-detail")).toHaveTextContent(/Tarjeta|Efectivo|Transferencia|Enlace de pago/);
    },
    PAGE_TIMEOUT
  );

  test(
    "las pestañas de la ficha viven en la URL; Fidelidad lleva también lo que se le escribió",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip")!;
      // Act
      renderBook(`/clientes/${vip.id}?pestana=relacion`);
      // Assert
      expect(await screen.findByRole("tab", { name: "Fidelidad", selected: true })).toBeInTheDocument();
      expect(await screen.findByText("Invitados")).toBeInTheDocument();
      await userEvent.setup().click(await screen.findByRole("tab", { name: /^Lo que se le escribió/ }));
      expect(await screen.findByTestId("book-follow-up")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "una etiqueta en la URL (de un grupo o un enlace) filtra la lista y se quita desde el panel",
    async () => {
      // Arrange
      const data = await bookData();
      const tagged = data.items.find((row) => row.tags.length > 0)!;
      const tag = tagged.tags[0];
      const untagged = data.items.find((row) => !row.tags.includes(tag))!;
      // Act
      renderBook(`/clientes?etiqueta=${encodeURIComponent(tag)}`);
      // Assert
      const user = userEvent.setup();
      await user.click(await screen.findByRole("button", { name: "Filtros de la lista" }));
      const panel = await screen.findByTestId("book-filters");
      expect(within(panel).getByText(tag)).toBeInTheDocument();
      expect(await screen.findByRole("button", { name: `Abrir la ficha de ${tagged.name}` })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: `Abrir la ficha de ${untagged.name}` })).not.toBeInTheDocument();
      await user.click(within(panel).getByRole("button", { name: `Quitar ${tag}` }));
      expect(await screen.findByRole("button", { name: `Abrir la ficha de ${untagged.name}` })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "los grupos guardados: se ven los de Clientes 2, no los de segmento, y tocarlo pone sus filtros",
    async () => {
      // Arrange
      const data = await bookData();
      const vip = data.items.find((row) => row.state.stage === "vip")!;
      const other = data.items.find((row) => row.state.stage === "new")!;
      const at = new Date().toISOString();
      db.customers = {
        ...db.customers,
        groups: [
          { id: "grp_vip", name: "Los VIP", filters: { segment: null, alert: null, tag: null, source: null, stage: "vip" }, createdAt: at, by: "Admin" },
          { id: "grp_old", name: "Frecuentes de antes", filters: { segment: "frequent", alert: null, tag: null, source: null }, createdAt: at, by: "Admin" },
        ],
      };
      const user = userEvent.setup();
      renderBook("/clientes");
      // Act
      const bar = await screen.findByTestId("book-groups");
      expect(within(bar).queryByRole("button", { name: /Frecuentes de antes/ })).not.toBeInTheDocument();
      await user.click(await within(bar).findByRole("button", { name: /^Los VIP/ }));
      // Assert
      expect(await screen.findByRole("button", { name: `Abrir la ficha de ${vip.name}` })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: `Abrir la ficha de ${other.name}` })).not.toBeInTheDocument();
      expect(within(bar).getByRole("button", { name: /^Los VIP/, pressed: true })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "con filtros puestos, la lista se guarda como grupo con su nombre",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderBook("/clientes?etapa=vip&relacion=barbero");
      // Act
      await user.click(await screen.findByTestId("customers-group-new"));
      await user.type(screen.getByTestId("customers-group-name"), "VIP de su barbero");
      await user.click(screen.getByTestId("customers-group-save"));
      // Assert
      const bar = screen.getByTestId("book-groups");
      expect(await within(bar).findByRole("button", { name: /^VIP de su barbero/, pressed: true })).toBeInTheDocument();
      expect(db.customers.groups?.[0]?.filters).toMatchObject({ stage: "vip", relationship: "barber" });
    },
    PAGE_TIMEOUT
  );

  test(
    "la ficha dice lo que toca, que lleva a Seguimiento con su motivo",
    async () => {
      // Arrange: va tarde, con ritmo, sin cita y sin bloquear.
      const data = await bookData();
      const late = data.items.find((row) => row.state.condition?.kind === "late" && row.state.completedVisits >= 3 && row.state.nextAppointment === null && !row.restrictions.includes("blocked"))!;
      // Act
      renderBook(`/clientes/${late.id}`);
      // Assert: la acción sale de la regla, con su botón a la cola.
      expect(await screen.findByTestId("book-next")).toHaveAttribute("data-action", "remind");
      expect(screen.getByTestId("book-next")).toHaveTextContent("Escríbele: ya le toca volver");
      expect(screen.getByTestId("book-next-cta")).toHaveTextContent("Ver en Seguimiento");
    },
    PAGE_TIMEOUT
  );

  test(
    "recepción no ve el valor de vida",
    async () => {
      renderBook("/clientes", "recepcion");
      const shop = await screen.findByTestId("book-shop");
      expect(within(shop).queryByText("Valor de vida promedio")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el Perfil es la ficha de datos: Editar abre el panel de sus datos y no repite «Para atenderlo»",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderBook("/clientes/cli_005?pestana=perfil");
      // Act
      const person = await screen.findByTestId("profile-v2-person");
      await user.click(await within(person).findByTestId("profile-person-edit"));
      // Assert: lo de antes de sentarlo vive en el Resumen, no aquí.
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
      expect(within(person).queryByText("Quién es")).not.toBeInTheDocument();
      expect(within(person).queryByText("Su último corte")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "el barbero, que no edita clientes, no ve «Editar» en el Perfil",
    async () => {
      renderBook("/clientes/cli_005?pestana=perfil", "barbero-comision");
      // Se espera a que cargue su tarjeta de datos, que es la que llevaría el botón.
      expect(await screen.findByTestId("profile-client-card", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
      expect(screen.queryByTestId("profile-person-edit")).not.toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "en «Para atenderlo», la actitud reportada lleva a su historial en el Perfil",
    async () => {
      // Arrange: la semilla le pone un reporte de actitud a cli_005.
      const user = userEvent.setup();
      renderBook("/clientes/cli_005");
      // Act
      await user.click(await screen.findByTestId("profile-summary-conduct-history", undefined, { timeout: PAGE_TIMEOUT }));
      // Assert
      expect(await screen.findByTestId("profile-v2-person")).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /Perfil/ })).toHaveAttribute("aria-selected", "true");
      expect(await screen.findByTestId("profile-person-conduct")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "sin reportes, el historial de actitud ofrece reportarla y lo reportado aparece ahí",
    async () => {
      // Arrange: un cliente sin reportes de actitud.
      const client = db.calendar.clients.find((item) => item.visits >= 3 && (item.conduct ?? []).length === 0)!;
      const user = userEvent.setup();
      renderBook(`/clientes/${client.id}?pestana=perfil`);
      // Act
      await user.click(await screen.findByRole("tab", { name: /^Actitud/ }, { timeout: PAGE_TIMEOUT }));
      await user.click(await screen.findByTestId("profile-conduct-report-open", undefined, { timeout: PAGE_TIMEOUT }));
      const drawer = await screen.findByTestId("profile-conduct-report");
      await user.click(within(drawer).getAllByRole("button")[0]);
      await user.click(screen.getByTestId("profile-conduct-save"));
      // Assert
      expect(await screen.findByTestId("profile-person-conduct", undefined, { timeout: PAGE_TIMEOUT })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "sin nota, «Agregar nota» del Resumen abre la nota; sin fórmula, «Anotar fórmula» abre Fórmulas con su panel",
    async () => {
      // Arrange: un cliente sin notas ni fórmulas.
      const client = db.calendar.clients.find((item) => item.visits >= 3 && (item.notes ?? []).length === 0 && (item.conduct ?? []).length === 0)!;
      db.customers = { ...db.customers, cuts: { ...(db.customers.cuts ?? {}), [client.id]: [] } };
      const user = userEvent.setup();
      renderBook(`/clientes/${client.id}`);
      // Act / Assert: la nota.
      await user.click(await screen.findByTestId("profile-summary-note-add", undefined, { timeout: PAGE_TIMEOUT }));
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      // Act / Assert: la fórmula.
      await user.click(screen.getByTestId("profile-summary-formula-add"));
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /Fórmulas/, hidden: true })).toHaveAttribute("aria-selected", "true");
    },
    PAGE_TIMEOUT
  );

  test(
    "«Su momento» lleva a lo suyo: sus visitas cobradas, por barbero y el detalle de su última visita",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderBook("/clientes/cli_005");
      // Act / Assert: cuántas veces vino → Visitas con solo las que vino.
      await user.click(await screen.findByTestId("profile-moment-stage-visits", undefined, { timeout: PAGE_TIMEOUT }));
      expect(await screen.findByTestId("visit-history")).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /Visitas/ })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByText("Vino")).toBeInTheDocument();
      // Act / Assert: de quién es cliente → la sub-pestaña de barberos.
      await user.click(screen.getByRole("tab", { name: /Resumen/ }));
      await user.click(await screen.findByTestId("profile-moment-barbers"));
      expect(await screen.findByRole("tab", { name: /Con quién se corta/, selected: true })).toBeInTheDocument();
      // Act / Assert: la última visita → su detalle.
      await user.click(screen.getByRole("tab", { name: /Resumen/ }));
      await user.click(await screen.findByTestId("profile-summary-last-detail"));
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "en Métricas, tocar «Vino» en cómo cumple sus citas abre la lista de las que vino, con buscador, y lleva a su detalle",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderBook("/clientes/cli_005?pestana=metricas");
      // Act
      const mosaic = await screen.findByTestId("metrics-mosaic", undefined, { timeout: PAGE_TIMEOUT });
      await user.click(within(mosaic).getByRole("button", { name: /^Vino/ }));
      // Assert: la lista trae solo las que vino y se puede buscar.
      const list = await screen.findByTestId("metrics-visit-list");
      const rows = within(list).getByTestId("metrics-visit-rows");
      expect(within(rows).queryByText("No vino")).not.toBeInTheDocument();
      expect(within(rows).getAllByText("Vino").length).toBeGreaterThan(0);
      await user.type(within(list).getByRole("searchbox"), "zzz-nada");
      expect(within(list).getByText(/^0 de /)).toBeInTheDocument();
      // Act / Assert: «Ver en Visitas» lleva a su historial.
      await user.click(screen.getByTestId("metrics-visit-list-more"));
      expect(await screen.findByTestId("visit-history")).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );

  test(
    "en Métricas, «Servicios distintos» abre sus servicios en un drawer; tocar uno abre sus visitas y el pie lleva a Visitas",
    async () => {
      // Arrange
      const user = userEvent.setup();
      renderBook("/clientes/cli_005?pestana=metricas");
      // Act
      await user.click(await screen.findByTestId("metrics-services-open", undefined, { timeout: PAGE_TIMEOUT }));
      // Assert: el detalle va primero, aquí mismo.
      const detail = await screen.findByTestId("metrics-detail-services");
      const rows = within(detail).getByTestId("metrics-services-rows");
      const [first] = within(rows).getAllByRole("button");
      await user.click(first);
      const list = await screen.findByTestId("metrics-visit-list");
      // Tocar una visita abre su detalle en el mismo cajón, sin salir de Métricas.
      await user.click(within(within(list).getByTestId("metrics-visit-rows")).getAllByRole("button")[0]);
      expect(await screen.findByTestId("panel-subpage")).toBeInTheDocument();
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(screen.getByRole("tab", { name: /Métricas/, hidden: true })).toHaveAttribute("aria-selected", "true");
    },
    PAGE_TIMEOUT
  );

  test(
    "en Métricas, la membresía abre su detalle y desde ahí se va a Fidelidad",
    async () => {
      const user = userEvent.setup();
      renderBook("/clientes/cli_005?pestana=metricas");
      await user.click(await screen.findByTestId("metrics-membership-open", undefined, { timeout: PAGE_TIMEOUT }));
      await screen.findByTestId("metrics-detail-membership");
      await user.click(screen.getByTestId("metrics-detail-more"));
      expect(await screen.findByRole("tab", { name: /Fidelidad/, selected: true })).toBeInTheDocument();
    },
    PAGE_TIMEOUT
  );
});
