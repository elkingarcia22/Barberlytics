import { Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { openDayFrom } from "@/mocks/calendar/openDay";
import type { MockAppointment } from "@/mocks/calendar/seed";
import { PublicReceiptPage } from "./PublicReceiptPage";

const OWNER = "mock-acc_admin-receipt";
const API = "http://localhost/api";

const linkOf = (id: string, token = OWNER) => fetch(`${API}/transactions/${id}/receipt-link`, { method: "POST", headers: { authorization: `Bearer ${token}` } });
const change = (id: string, patch: Partial<MockAppointment>) => {
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === id ? { ...item, ...patch } : item));
};

/** Una cita cobrada con precio acordado, propina, recargo y pago mixto. */
function paidAppointment(): MockAppointment {
  const base = appointmentsOn("ma", openDayFrom(3)).find((item) => item.clientId)!;
  change(base.id, {
    status: "paid",
    serviceIds: ["svc_corte"],
    servicePrices: [40],
    products: [],
    productPrices: {},
    online: null,
    refunds: [],
    payment: { method: "mixed", tip: 6, tax: 2.5, surcharge: 1.5, surchargeName: "Recargo por tarjeta", total: 50, paidAt: new Date().toISOString(), split: { cash: 20, card: 30 } },
  });
  return db.calendar.appointments.find((item) => item.id === base.id)!;
}

const open = (url: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/recibo/:token" element={<PublicReceiptPage />} />
    </Routes>,
    { route: new URL(url).pathname }
  );

describe("el recibo público", () => {
  beforeEach(() => {
    db.reset();
    window.localStorage.removeItem("thema-mock-receipts");
    db.sessions.set(OWNER, "acc_admin");
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-CO"]);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("muestra lo que se cobró, con un total que cuadra y sin el contacto del cliente", async () => {
    const appointment = paidAppointment();
    const client = db.calendar.clients.find((item) => item.id === appointment.clientId)!;
    const { url, total } = (await (await linkOf(appointment.id)).json()) as { url: string; total: number };
    expect(total).toBe(50);
    open(url);
    const receipt = await screen.findByTestId("public-receipt");
    expect(receipt).toHaveTextContent(client.name);
    expect(receipt).toHaveTextContent(/40[.,]00/);
    expect(receipt).toHaveTextContent(/50[.,]00/);
    expect(screen.getByTestId("receipt-paid-with")).toHaveTextContent(/Efectivo.*20[.,]00.*Tarjeta.*30[.,]00/);
    const raw = await (await fetch(`${API}/receipts/${url.split("/").pop()}`)).text();
    expect(raw).not.toContain(client.phone);
  });

  test("se lee en inglés y se guarda con la impresión del navegador", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    const { url } = (await (await linkOf(paidAppointment().id)).json()) as { url: string };
    open(url);
    const user = userEvent.setup();
    await user.click(await screen.findByText("EN"));
    expect(await screen.findByText("How it was paid")).toBeInTheDocument();
    await user.click(screen.getByTestId("receipt-save-pdf"));
    expect(print).toHaveBeenCalledOnce();
  });

  test("pedir el enlace otra vez da el mismo; sin cobrar no hay recibo", async () => {
    const appointment = paidAppointment();
    const first = (await (await linkOf(appointment.id)).json()) as { url: string };
    expect(((await (await linkOf(appointment.id)).json()) as { url: string }).url).toBe(first.url);
    change(appointment.id, { status: "scheduled", payment: null });
    expect((await linkOf(appointment.id)).status).toBe(409);
    expect((await fetch(`${API}/receipts/${first.url.split("/").pop()}`)).status).toBe(404);
  });

  test("dice cuánto se devolvió", async () => {
    const appointment = paidAppointment();
    change(appointment.id, { refunds: [{ id: "rf_1", amount: 10, to: "cash", reason: "Prueba", at: new Date().toISOString(), by: "Dueño" }] });
    open(((await (await linkOf(appointment.id)).json()) as { url: string }).url);
    expect(await screen.findByText("Devuelto")).toBeInTheDocument();
    expect(screen.getByTestId("receipt-paid-with")).toHaveTextContent(/−.*10[.,]00/);
  });

  test("una venta de mostrador también tiene recibo; sin sesión no se pide el enlace", async () => {
    const sale = { id: "sale_test", branchId: "ma", items: [{ productId: db.products.items[0].id, qty: 2 }], method: "cash" as const, tax: 0, total: 30, paidAt: new Date().toISOString() };
    db.calendar.sales = [...db.calendar.sales, sale];
    open(((await (await linkOf(sale.id)).json()) as { url: string }).url);
    expect(await screen.findByTestId("public-receipt")).toHaveTextContent(/× 2/);
    expect((await fetch(`${API}/transactions/${sale.id}/receipt-link`, { method: "POST" })).status).toBe(401);
  });

  test("un enlace que no existe lo dice", async () => {
    open("http://localhost/recibo/nada");
    expect(await screen.findByText(/no pudimos abrir el recibo/i)).toBeInTheDocument();
  });
});
