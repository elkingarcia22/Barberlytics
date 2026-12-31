import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { db } from "@/mocks/db";
import { server } from "@/mocks/server";
import { useBookQuery } from "@/features/customers2/queries";
import { fireEvent, renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { uploadFile, useNativeMultipart } from "@/test/multipart";
import { CustomerImportDrawer } from "./CustomerImportDrawer";

const TOKEN = "mock-acc_admin-test";
const row = (index: number) => `Cliente ${index},61755${String(50_000 + index)},`;
const csv = (count: number) => ["Nombre,Celular,Correo", ...Array.from({ length: count }, (_, index) => row(index))].join("\n");
/** La lista de atrás: tiene que enterarse de lo que entra. */
function ListCount() {
  const list = useBookQuery();
  return <output data-testid="list-count">{list.data?.items.length}</output>;
}
const open = () =>
  renderWithProviders(
    <>
      <ListCount />
      <CustomerImportDrawer open onOpenChange={() => undefined} branchId="ma" />
    </>,
    { token: TOKEN }
  );
const pick = (name: string, content: string) => fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [uploadFile(name, content)] } });

/** Sube el archivo, acepta las columnas y el país, y llega a la revisión. */
async function toReview(content: string) {
  const user = userEvent.setup();
  pick("clientes.csv", content);
  await user.click(await screen.findByTestId("customer-import-columns-next"));
  await user.click(await screen.findByTestId("customer-import-country-next"));
  await screen.findByTestId("customer-import-figures");
  return user;
}

describe("importar clientes: la pantalla", () => {
  beforeEach(async () => {
    await useNativeMultipart();
    db.sessions.set(TOKEN, "acc_admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("del archivo al resultado: columnas adivinadas, país, revisión, carga por tandas e historial", async () => {
    open();
    await waitFor(() => expect(screen.getByTestId("list-count")).not.toBeEmptyDOMElement());
    const before = Number(screen.getByTestId("list-count").textContent);
    const user = await toReview(`${csv(120)}\nSin celular,,`);
    expect(screen.getByTestId("customer-import-count-inserted")).toHaveTextContent("120");
    expect(screen.getByTestId("customer-import-count-invalid")).toHaveTextContent("1");
    await user.click(screen.getByTestId("customer-import-run"));
    expect(await screen.findByTestId("customer-import-done")).toHaveTextContent("Importados 120 clientes");
    expect(screen.getByTestId("customer-import-report")).toBeInTheDocument();
    expect(db.customers.imports?.[0]).toMatchObject({ processed: 121, inserted: 120, status: "finished" });
    await waitFor(() => expect(Number(screen.getByTestId("list-count").textContent)).toBe(before + 120));
  });

  test("parar conserva lo cargado y se puede continuar desde ahí, sin repetir a nadie", async () => {
    open();
    const user = await toReview(csv(200));
    await user.click(screen.getByTestId("customer-import-run"));
    await user.click(await screen.findByTestId("customer-import-cancel"));
    const next = await screen.findByTestId("customer-import-continue");
    const saved = db.customers.imports?.[0].inserted ?? 0;
    expect(saved).toBeLessThan(200);
    await user.click(next);
    expect(await screen.findByTestId("customer-import-done")).toHaveTextContent("Importados 200 clientes");
    expect(db.calendar.clients.filter((client) => client.name.startsWith("Cliente "))).toHaveLength(200);
  });

  test("si se corta, lo dice y deja continuar", async () => {
    open();
    const user = await toReview(csv(60));
    server.use(http.post("*/api/customers/import/:id/chunk", () => HttpResponse.json({ message: "Falló el servidor." }, { status: 500 }), { once: true }));
    await user.click(screen.getByTestId("customer-import-run"));
    expect(await screen.findByText(/Se cortó la importación/)).toBeInTheDocument();
    await user.click(screen.getByTestId("customer-import-continue"));
    expect(await screen.findByTestId("customer-import-done")).toHaveTextContent("Importados 60 clientes");
  });

  test("una que quedó a medias sale al volver a abrir y se retoma donde iba", async () => {
    const first = open();
    await toReview(csv(3));
    first.unmount();
    open();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: /Acciones de clientes\.csv/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Continuar" }));
    await waitFor(() => expect(screen.getByTestId("customer-import-count-inserted")).toHaveTextContent("3"));
  });

  test("el historial dice qué pasó con cada una y deja deshacerla", async () => {
    const first = open();
    const user = await toReview(csv(4));
    await user.click(screen.getByTestId("customer-import-run"));
    await screen.findByTestId("customer-import-done");
    first.unmount();
    open();
    await user.click(await screen.findByRole("tab", { name: "Historial" }));
    expect(await screen.findByText(/Creados: 4/)).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: /^Deshacer/ }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Deshacer" }));
    expect(await screen.findByText("Deshecha")).toBeInTheDocument();
    expect(db.calendar.clients.some((client) => client.name === "Cliente 1")).toBe(false);
  });

  test("un archivo que no se puede leer dice por qué y deja elegir otro", async () => {
    open();
    pick("clientes.xlsx", "esto no es un Excel");
    expect(await screen.findByText(/No se pudo leer el archivo/)).toBeInTheDocument();
  });
});
