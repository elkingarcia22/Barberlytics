import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { db } from "@/mocks/db";
import { server } from "@/mocks/server";
import { uploadFile, useNativeMultipart } from "@/test/multipart";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { TransactionsPage } from "../TransactionsPage";

const TOKEN = "mock-acc_admin-test";
const CSV = "Fecha;Total;Celular;Cliente\n2026-03-10;45;6175550199;Nora Nueva\n2026-03-11;30;;Sin Celular\n";

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function renderAs(role: TeamRole) {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/transacciones" element={<TransactionsPage />} />
      </Routes>
    </AccessProvider>,
    { route: "/transacciones?fecha=2026-09-22", token: TOKEN }
  );
}

type User = ReturnType<typeof userEvent.setup>;
async function openImport(user: User): Promise<void> {
  const direct = screen.queryByTestId("transactions-import");
  if (!direct) await user.click(await screen.findByRole("button", { name: /más acciones/i }));
  await user.click(await screen.findByTestId("transactions-import"));
}
async function pick(user: User, name: RegExp): Promise<void> {
  await user.click(screen.getByRole("combobox", { name }));
  await user.click((await screen.findAllByRole("option"))[0]);
}
/** Del archivo a la revisión. */
async function toReview(user: User): Promise<void> {
  await openImport(user);
  const zone = await screen.findByTestId("sales-import");
  await user.upload(zone.querySelector("input[type=file]") as HTMLInputElement, uploadFile("ventas.csv", CSV));
  await user.click(await screen.findByTestId("sales-import-columns-next", undefined, { timeout: 10_000 }));
  await screen.findByTestId("sales-import-options");
  await pick(user, /barbero por defecto/i);
  await pick(user, /servicio por defecto/i);
}

describe("pantalla de importar ventas", () => {
  beforeEach(async () => {
    await useNativeMultipart();
    vi.stubGlobal("IntersectionObserver", InertObserver);
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    server.resetHandlers();
  });

  test("pide decidir qué hacer sin celular, revisa, carga y lleva la lista a lo importado", async () => {
    const user = userEvent.setup();
    renderAs("admin");
    await screen.findByRole("heading", { name: "Transacciones" });
    await toReview(user);
    // Nadie eligió por la persona: sin eso no se sigue.
    expect(screen.getByTestId("sales-import-options-next")).toBeDisabled();
    await user.click(within(screen.getByTestId("sales-import-no-phone")).getByRole("radio", { name: /importarlas sin cliente/i }));
    await user.click(screen.getByTestId("sales-import-options-next"));

    expect(await screen.findByTestId("sales-import-count-newClients")).toHaveTextContent("1");
    expect(screen.getByTestId("sales-import-count-withoutClient")).toHaveTextContent("1");
    await user.click(screen.getByTestId("sales-import-run"));
    const done = await screen.findByTestId("sales-import-done", undefined, { timeout: 10_000 });
    expect(within(done).getByTestId("sales-import-count-inserted")).toHaveTextContent("2");

    await user.click(screen.getByTestId("sales-import-close"));
    expect((await screen.findAllByText(/Importada/)).length).toBeGreaterThan(0);
    expect(await screen.findByTestId("transactions-imported-note")).toHaveTextContent("2 ventas importadas");
  }, 30_000);

  test("si una tanda falla no dice «listo»: se queda y deja continuar", async () => {
    const user = userEvent.setup();
    renderAs("admin");
    await screen.findByRole("heading", { name: "Transacciones" });
    await toReview(user);
    await user.click(within(screen.getByTestId("sales-import-no-phone")).getByRole("radio", { name: /no importarlas/i }));
    await user.click(screen.getByTestId("sales-import-options-next"));
    await screen.findByTestId("sales-import-count-newClients");
    server.use(http.post("*/api/transactions/import/:id/chunk", () => HttpResponse.json({ code: "server", message: "Falló" }, { status: 500 })));
    await user.click(screen.getByTestId("sales-import-run"));
    const resume = await screen.findByTestId("sales-import-continue", undefined, { timeout: 10_000 });
    expect(screen.queryByTestId("sales-import-done")).not.toBeInTheDocument();
    server.resetHandlers();
    await user.click(resume);
    expect(await screen.findByTestId("sales-import-done", undefined, { timeout: 10_000 })).toBeInTheDocument();
    await waitFor(() => expect(db.salesImport.sales).toHaveLength(1));
  }, 30_000);

  test("un barbero no ve la acción", async () => {
    const user = userEvent.setup();
    renderAs("barbero-comision");
    await screen.findByRole("heading", { name: "Transacciones" });
    const more = screen.queryByRole("button", { name: /más acciones/i });
    if (more) await user.click(more);
    expect(screen.queryByTestId("transactions-import")).not.toBeInTheDocument();
  });
});
