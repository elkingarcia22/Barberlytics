import type * as React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { api, isApiError } from "@/lib/api";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import { ClientPicker } from "@/features/calendar/createAppointment/ClientPicker";
import { NewClientPage } from "@/features/calendar/createAppointment/NewClientPage";
import type { Client } from "@/features/calendar/types";
import { customersApi } from "./api";
import { CustomerBlockDialog } from "./CustomerBlockDialog";
import { CustomerFormDrawer } from "./CustomerFormDrawer";
import { EMPTY_CUSTOMER_INPUT, inputFromDetail } from "./types";

const TOKEN = "mock-acc_admin-test";
const PHOTO = "data:image/jpeg;base64,AAAA";
const NEW = { ...EMPTY_CUSTOMER_INPUT, firstName: "Pedro", lastName: "Peña", phone: "+16175550199" };
const render = (ui: React.ReactElement) => renderWithProviders(<AccessProvider value={buildAccess({ role: "owner" })}>{ui}</AccessProvider>, { route: "/clientes", token: TOKEN });
const fieldsOf = async (request: Promise<unknown>) => {
  const error = await request.then(
    () => null,
    (reason: unknown) => reason
  );
  return isApiError(error) ? error.fieldErrors : null;
};

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});

describe("el servidor de clientes", () => {
  // Para que las peticiones sueltas lleven sesión.
  beforeEach(() => void render(<span />));

  test("bloquear pide un motivo de hasta 250 letras, y desbloquear lo borra", async () => {
    expect(await fieldsOf(customersApi.setBlocked("cli_001", { blocked: true, reason: "  " }))).toHaveProperty("reason");
    expect(await fieldsOf(customersApi.setBlocked("cli_001", { blocked: true, reason: "a".repeat(251) }))).toHaveProperty("reason");
    const blocked = await customersApi.setBlocked("cli_001", { blocked: true, reason: "No pagó" });
    expect(blocked).toMatchObject({ blocked: true, blockReason: { text: "No pagó" } });
    expect(blocked.blockReason?.by).toBeTruthy();
    expect(await customersApi.setBlocked("cli_001", { blocked: false })).toMatchObject({ blocked: false, blockReason: null });
  });

  test("la foto se guarda, se conserva al editar y se quita", async () => {
    const created = await customersApi.create({ ...NEW, avatarUrl: PHOTO }, "ma");
    expect(created.avatarUrl).toBe(PHOTO);
    expect((await customersApi.update(created.id, { ...inputFromDetail(created), city: "Boston" })).avatarUrl).toBe(PHOTO);
    expect((await customersApi.update(created.id, { ...inputFromDetail(created), avatarUrl: null })).avatarUrl).toBeNull();
    expect(await fieldsOf(customersApi.create({ ...NEW, phone: "+16175550188", avatarUrl: "javascript:alert(1)" }, "ma"))).toHaveProperty("avatarUrl");
  });

  test("un celular incompleto no entra, y los de la demo se pueden volver a guardar", async () => {
    expect(await fieldsOf(customersApi.create({ ...NEW, phone: "+1617555019" }, "ma"))).toHaveProperty("phone");
    const client = await customersApi.get("cli_001");
    expect((await customersApi.update(client.id, inputFromDetail(client))).name).toBe(client.name);
  });

  test("los lugares van encadenados", async () => {
    const places = (query: Record<string, string>) => api.get<{ items: string[] }>("/places", { query });
    expect((await places({})).items).toContain("Colombia");
    expect((await places({ country: "Colombia" })).items).toContain("Antioquia");
    expect((await places({ country: "Colombia", state: "Antioquia" })).items).toContain("Medellín");
    expect((await places({ country: "Chile" })).items).toEqual([]);
  });
});

test("el formulario encadena país, estado y ciudad", async () => {
  const user = userEvent.setup();
  render(<CustomerFormDrawer open onOpenChange={() => {}} branchId="ma" />);
  await user.click(await screen.findByTestId("customer-form-more"));
  expect(screen.getByRole("combobox", { name: "Estado" })).toBeDisabled();
  const pick = async (label: string, option: string) => {
    await waitFor(() => expect(screen.getByRole("combobox", { name: label })).toBeEnabled());
    await user.click(screen.getByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
  };
  await pick("País", "Estados Unidos");
  await pick("Estado", "Utah");
  await pick("Ciudad", "Provo");
  await pick("Estado", "Florida");
  expect(screen.getByRole("combobox", { name: "Ciudad" })).not.toHaveTextContent("Provo");
  // De Chile no hay lista: se escribe.
  await pick("País", "Chile");
  await user.type(await screen.findByTestId("customer-form-state"), "Maule");
  expect(screen.getByTestId("customer-form-state")).toHaveValue("Maule");
}, 20_000);

test("la ventana de bloqueo no deja seguir sin motivo", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  render(<CustomerBlockDialog customer={{ id: "cli_001", name: "Marcela Gómez", blocked: false }} onClose={onClose} />);
  expect(await screen.findByTestId("customer-block-save")).toBeDisabled();
  await user.type(screen.getByTestId("customer-block-reason"), "Faltó tres veces");
  await user.click(screen.getByTestId("customer-block-save"));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(db.customers.profiles.cli_001?.blockReason?.text).toBe("Faltó tres veces");
});

describe("crear al cliente sin salir de la cita", () => {
  test("la lista pasa lo que se estaba buscando", async () => {
    const user = userEvent.setup();
    const onCreateClient = vi.fn();
    render(<ClientPicker clients={[]} selectedId="" onPick={() => {}} onClose={() => {}} onCreateClient={onCreateClient} />);
    await user.type(screen.getByTestId("create-client-search"), "6175550199");
    await user.click(screen.getByTestId("client-picker-create"));
    expect(onCreateClient).toHaveBeenCalledWith("6175550199");
  });

  test("con el celular ya puesto, al guardar queda elegido", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(<NewClientPage query="6175550199" branchId="ma" clients={[]} onBack={() => {}} onPick={onPick} />);
    expect(await screen.findByTestId("customer-form-phone")).toHaveValue("617 555 0199");
    await user.type(screen.getByTestId("customer-form-firstName"), "Pedro");
    await user.type(screen.getByTestId("customer-form-lastName"), "Peña");
    await user.click(screen.getByTestId("new-client-save"));
    await waitFor(() => expect(onPick).toHaveBeenCalledWith(db.calendar.clients.at(-1)?.id));
    expect(db.calendar.clients.at(-1)?.name).toBe("Pedro Peña");
  });

  test("si ese celular ya es de alguien, se elige a esa persona", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    const existing = db.calendar.clients.find((client) => client.id === "cli_002")!;
    render(<NewClientPage query={existing.phone} branchId="ma" clients={[existing as unknown as Client]} onBack={() => {}} onPick={onPick} />);
    await user.type(await screen.findByTestId("customer-form-firstName"), "Otro");
    await user.type(screen.getByTestId("customer-form-lastName"), "Nombre");
    await user.click(screen.getByTestId("new-client-save"));
    await user.click(await screen.findByTestId("customer-form-open-duplicate"));
    expect(onPick).toHaveBeenCalledWith("cli_002");
  });
});
