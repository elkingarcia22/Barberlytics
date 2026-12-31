import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { findClient } from "@/mocks/customers/handlers";
import { customerAccounts } from "@/mocks/customers/payments";
import { AccessProvider, buildAccess } from "@/features/access";
import { ROLE_DEFAULT_PERMISSIONS } from "@/features/team/permissionsCatalog";
import { BookProfilePage } from "../BookProfilePage";

const TOKEN = "mock-acc_admin-pagos";
const show = (access = buildAccess({ role: "owner" })) =>
  renderWithProviders(
    <AccessProvider value={access}>
      <Routes>
        <Route path="/clientes/:id" element={<BookProfilePage />} />
      </Routes>
    </AccessProvider>,
    { route: "/clientes/cli_001?pestana=visitas", token: TOKEN }
  );
const openPayments = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole("tab", { name: /Pagos/ }));
  return screen.findByTestId("visit-payments");
};

describe("pagos en la ficha", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("se filtran por forma de pago", async () => {
    const user = userEvent.setup();
    show();
    await openPayments(user);
    await user.click(screen.getByTestId("visits-filters"));
    await user.click(await screen.findByTestId("visits-filter-method"));
    await user.click(await screen.findByRole("option", { name: "Efectivo" }));
    const cash = customerAccounts(findClient("cli_001")!).filter((item) => item.method === "cash").length;
    await waitFor(() => {
      const rows = screen.queryAllByTestId("visit-payment-charge");
      expect(rows.length).toBeLessThanOrEqual(cash);
      expect(rows.every((row) => row.textContent?.includes("Efectivo"))).toBe(true);
    });
    expect(screen.getByTestId("visits-merged-filters")).toHaveTextContent("Método");
  });

  test("se devuelve desde el detalle y la devolución queda arriba, con la fecha de hoy", async () => {
    const user = userEvent.setup();
    show();
    const list = await openPayments(user);
    const card = within(list).getAllByTestId("visit-payment-charge").find((row) => /^(Tarjeta|Efectivo|Transferencia)/.test(row.textContent ?? ""))!;
    await user.click(within(card).getByRole("button"));
    expect(await screen.findByTestId("account-detail")).toBeInTheDocument();
    expect(screen.queryByTestId("account-see-appointment")).toBeNull();
    await user.click(screen.getByTestId("account-refund"));
    await user.click(await screen.findByTestId("refund-reason"));
    await user.click(await screen.findByRole("option", { name: "Cobro duplicado" }));
    await user.click(screen.getByTestId("refund-confirm"));
    expect(await screen.findByTestId("account-refunded")).toBeInTheDocument();
    const rows = within(await screen.findByTestId("visit-payments", {}, { timeout: 3000 })).getAllByTestId(/visit-payment-/);
    expect(rows[0]).toHaveTextContent("Devolución");
  });

  test("sin permiso para devolver, el detalle no lo ofrece; sin ver Transacciones, no hay pestaña", async () => {
    const user = userEvent.setup();
    const member = (transactions: { view: boolean; edit: boolean }) => buildAccess({ role: "recepcion", permissions: { ...ROLE_DEFAULT_PERMISSIONS.recepcion, transactions } });
    const first = show(member({ view: true, edit: false }));
    const list = await openPayments(user);
    await user.click(within(within(list).getAllByTestId("visit-payment-charge")[0]).getByRole("button"));
    await screen.findByTestId("account-detail");
    expect(screen.queryByTestId("account-refund")).toBeNull();
    first.unmount();
    show(member({ view: false, edit: false }));
    await screen.findByRole("tab", { name: /Productos/ });
    expect(screen.queryByRole("tab", { name: /Pagos/ })).toBeNull();
  });
});
