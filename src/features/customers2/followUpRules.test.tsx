import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { Customers2Shell } from "./Customers2Shell";
import { setActionsPlacement } from "@/components/action-rail";

// ECharts no tiene canvas en jsdom (no se usa aquí, pero la cabecera arrastra el sistema de gráficas).
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));

const TOKEN = "mock-acc_admin-rules-modal";
const PAGE_TIMEOUT = 15_000;

function render(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/clientes" element={<Customers2Shell tab="list" description="" />} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

/** Abre una fila de la lista (un motivo o una parte de General) como página del cajón. */
async function openRow(user: ReturnType<typeof userEvent.setup>, testId: string) {
  await user.click(within(screen.getByTestId(testId)).getByRole("button"));
}

describe("Reglas del seguimiento en el cajón", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    // Sin el marco de la app no hay barra flotante: las acciones se prueban en la cabecera.
    setActionsPlacement("inline");
  });

  afterEach(() => setActionsPlacement("rail"));

  test("la acción está en las acciones de Clientes para quien gestiona, no para recepción", () => {
    const owner = render("/clientes", "owner");
    expect(screen.getByRole("button", { name: "Reglas del seguimiento" })).toBeInTheDocument();
    owner.unmount();
    render("/clientes", "recepcion");
    expect(screen.queryByRole("button", { name: "Reglas del seguimiento" })).not.toBeInTheDocument();
  });

  test(
    "la acción abre el cajón; tocar un motivo abre su página y guardar queda en el servidor",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes");
      // Act
      await user.click(screen.getByRole("button", { name: "Reglas del seguimiento" }));
      // El cajón abre con un esqueleto y se rehace al llegar las reglas: se busca después de cargar.
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      // Solo los cuatro de ritmo y «Falla seguido»: los momentos de fidelidad están en Fidelización.
      expect(within(reasons).getAllByTestId(/^follow-up-motive-row-/)).toHaveLength(5);
      expect(within(reasons).queryByText("Cumpleaños")).not.toBeInTheDocument();
      expect(within(reasons).getByTestId("follow-up-moments-moved")).toHaveTextContent("Fidelización");
      await openRow(user, "follow-up-motive-row-lost");
      // La lista se va y queda la página del motivo, con «Volver» arriba.
      expect(screen.queryByTestId("follow-up-plays")).not.toBeInTheDocument();
      expect(within(modal).getByRole("button", { name: "Volver" })).toBeInTheDocument();
      await user.click(within(modal).getByTestId("follow-up-play-auto"));
      await user.click(within(modal).getByRole("radio", { name: "La barbería" }));
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      // Assert
      await waitFor(() => expect(db.customers.followUps?.rules?.plays.lost).toMatchObject({ auto: true, sender: "shop" }));
    },
    PAGE_TIMEOUT
  );

  test(
    "en «Para recuperar» se eligen los días en que entra y el ejemplo cambia con ellos",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      expect(reasons).toBeInTheDocument();
      // Act
      await openRow(user, "follow-up-motive-row-lost");
      expect(within(modal).getByTestId("follow-up-enter-example-lost")).toHaveTextContent("día 57");
      await user.click(within(modal).getByRole("button", { name: "45 días" }));
      // Assert: el de cada 21 días va tarde el 27 y queda perdido 45 días después
      expect(within(modal).getByTestId("follow-up-enter-example-lost")).toHaveTextContent("día 72");
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      await waitFor(() => expect(db.customers.followUps?.rules?.escalation).toEqual({ slippingAfterLateDays: 14, lostAfterLateDays: 45, lostCapDays: 90 }));
    },
    PAGE_TIMEOUT
  );

  test(
    "un motivo regala un producto del catálogo y si se apaga deja de entrar",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      // Act
      expect(reasons).toBeInTheDocument();
      await openRow(user, "follow-up-motive-row-slipping");
      await user.click(within(modal).getByTestId("follow-up-play-action"));
      await user.click(await screen.findByRole("option", { name: /Producto de regalo/ }));
      await user.click(within(modal).getByTestId("follow-up-gift-product"));
      const [first] = await screen.findAllByRole("option");
      const product = db.products.items.find((item) => first.textContent?.includes(item.name))!;
      await user.click(first);
      await user.click(within(modal).getByTestId("follow-up-play-include"));
      // De vuelta en la lista, la fila dice que ya no entra.
      await user.click(within(modal).getByRole("button", { name: "Volver" }));
      expect(screen.getByTestId("follow-up-play-summary-slipping")).toHaveTextContent("No entra");
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      // Assert
      await waitFor(() => expect(db.customers.followUps?.rules?.plays.slipping).toMatchObject({ action: "product", giftProductId: product.id }));
      expect(db.customers.followUps?.rules?.includeSlipping).toBe(false);
    },
    PAGE_TIMEOUT
  );

  test(
    "«Falla seguido» se queda en el seguimiento y se puede apagar",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      // Act
      expect(reasons).toBeInTheDocument();
      await openRow(user, "follow-up-motive-row-unreliable");
      await user.click(within(modal).getByTestId("follow-up-moment-include"));
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      // Assert
      await waitFor(() => expect(db.customers.followUps?.rules?.includeUnreliable).toBe(false));
    },
    PAGE_TIMEOUT
  );

  test(
    "General cambia la firma por defecto en los motivos del seguimiento (no en los momentos) y cuenta los que tienen la suya",
    async () => {
      // Arrange: «Para recuperar» firma la barbería por su cuenta
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      const reasons = await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      expect(reasons).toBeInTheDocument();
      await openRow(user, "follow-up-motive-row-lost");
      await user.click(within(modal).getByRole("radio", { name: "La barbería" }));
      // Act: en General › Por defecto, la firma pasa a la barbería
      await user.click(within(modal).getByRole("button", { name: "Volver" }));
      await user.click(within(modal).getByRole("tab", { name: "General" }));
      await openRow(user, "follow-up-general-row-defaults");
      expect(within(modal).getByTestId("follow-up-default-sender-status")).toHaveTextContent("1 motivo tiene el suyo");
      await user.click(within(within(modal).getByRole("radiogroup", { name: "Quién firma" })).getByRole("radio", { name: "La barbería" }));
      expect(within(modal).getByTestId("follow-up-default-sender-status")).toHaveTextContent("Igual en todos");
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      // Assert: los del seguimiento firman la barbería; el cumpleaños es de Fidelización y conserva la suya
      await waitFor(() => expect(db.customers.followUps?.rules?.sender).toBe("shop"));
      const saved = db.customers.followUps!.rules!;
      expect([saved.plays.late, saved.plays.noSecond, saved.plays.slipping, saved.plays.lost].map((play) => play.sender)).toEqual(["shop", "shop", "shop", "shop"]);
      expect(saved.birthday.play.sender).toBe("barber");
    },
    PAGE_TIMEOUT
  );

  test(
    "el mensaje entero es un solo texto editable: los campos van como fichas y la salida de «aún no» es parte del texto",
    async () => {
      // Arrange
      const user = userEvent.setup();
      render("/clientes?reglas=1");
      await screen.findByTestId("follow-up-plays", undefined, { timeout: PAGE_TIMEOUT });
      const modal = screen.getByRole("dialog");
      await openRow(user, "follow-up-motive-row-late");
      const area = within(modal).getByTestId("follow-up-message-text");
      // El texto de siempre, con sus campos como fichas y la salida de «aún no» dentro del mismo texto.
      expect(area.textContent).toMatch(/^Hola \{nombre\}, soy \{barbero\}.*no te queda bien/);
      expect(area.querySelector('[data-token="nombre"]')).not.toBeNull();
      // Act: un texto propio con el nombre del cliente
      await user.clear(area);
      await user.type(area, "Qué más, {{nombre}. Te extrañamos por acá.");
      // Assert: queda en el cuadro y se guarda tal cual
      expect(area).toHaveTextContent("Qué más, {nombre}. Te extrañamos por acá.");
      await user.click(within(modal).getByTestId("follow-up-rules-save"));
      await waitFor(() => expect(db.customers.followUps?.rules?.plays.late.message).toBe("Qué más, {nombre}. Te extrañamos por acá."));
    },
    PAGE_TIMEOUT
  );
});
