import { beforeEach, describe, expect, test } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { findClient, profileOf, saveProfile } from "@/mocks/customers/handlers";
import { AccessProvider, buildAccess } from "@/features/access";
import { ROLE_DEFAULT_PERMISSIONS } from "@/features/team/permissionsCatalog";
import { CustomerGuestsTab } from "./CustomerGuests";
import { useCustomerQuery } from "./queries";

const TOKEN = "mock-acc_admin-test";

function Probe() {
  const { data } = useCustomerQuery("cli_001");
  return data ? <CustomerGuestsTab customer={data} /> : null;
}
const show = (access = buildAccess({ role: "owner" })) =>
  renderWithProviders(
    <AccessProvider value={access}>
      <Probe />
    </AccessProvider>,
    { route: "/clientes/cli_001", token: TOKEN }
  );
const openAction = async (user: ReturnType<typeof userEvent.setup>, action: string) => {
  await user.click(await screen.findByRole("button", { name: /Acciones de Santiago/ }));
  await user.click(await screen.findByRole("menuitem", { name: action }));
};

describe("invitados en la ficha", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    const client = findClient("cli_001")!;
    saveProfile(client.id, { ...profileOf(client), guests: [{ id: "gst_1", name: "Santiago", relation: "Hijo", visits: 4 }] });
  });

  test("tocar un invitado enseña sus visitas, tantas como dice su fila", async () => {
    const user = userEvent.setup();
    show();
    const row = await screen.findByText(/4 visitas/);
    expect(row).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Santiago/ }));
    expect(within(await screen.findByTestId("customer-guest-visits")).getAllByText("Completada").length).toBe(4);
  });

  test("se corrige desde su menú", async () => {
    const user = userEvent.setup();
    show();
    await openAction(user, "Editar invitado");
    const name = await screen.findByTestId("customer-guest-name");
    expect(name).toHaveValue("Santiago");
    await user.clear(name);
    await user.type(name, "Santiago Gómez");
    await user.click(screen.getByTestId("customer-guest-submit"));
    await waitFor(() => expect(screen.getByTestId("customer-guests")).toHaveTextContent("Santiago Gómez"));
  });

  test("convertirlo en cliente pide un celular completo y lo saca de la lista", async () => {
    const user = userEvent.setup();
    show();
    await openAction(user, "Convertir en cliente");
    const phone = await screen.findByTestId("customer-guest-phone");
    await user.type(phone, "305");
    await user.click(screen.getByTestId("customer-guest-convert"));
    expect(await screen.findByText("Escribe un celular válido.")).toBeInTheDocument();
    await user.type(phone, "5550199");
    await user.click(screen.getByTestId("customer-guest-convert"));
    await waitFor(() => expect(screen.queryByText("Santiago")).toBeNull());
    expect(db.calendar.clients.some((client) => client.name === "Santiago")).toBe(true);
  });

  test("con solo «Ver», no se agrega ni se cambia", async () => {
    const access = buildAccess({ role: "recepcion", permissions: { ...ROLE_DEFAULT_PERMISSIONS.recepcion, "client-guests": { view: true, create: false, edit: false, delete: false } } });
    show(access);
    expect(await screen.findByText(/4 visitas/)).toBeInTheDocument();
    expect(screen.queryByTestId("customer-add-guest")).toBeNull();
    expect(screen.queryByRole("button", { name: /Acciones de Santiago/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Ver sus visitas/ })).toBeInTheDocument();
  });
});
