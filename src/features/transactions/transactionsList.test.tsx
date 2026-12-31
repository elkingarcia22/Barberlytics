import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { server } from "@/mocks/server";
import { db } from "@/mocks/db";
import { CARD_FEE_RATE, cardMoneyOf } from "@/mocks/transactions/cardMoney";
import { calendarApi } from "@/features/calendar/api";
import { transactionsApi } from "./api";
import { summarize } from "./accountSummary";
import { accountFlags } from "./transactionsHome";
import { TransactionsPage } from "./TransactionsPage";
import { accountSchema, type Account } from "./types";

const TOKEN = "mock-acc_admin-test";
const PAST_DAY = "2026-09-22";
const money = (value: number): number => Math.round(value * 100) / 100;

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const account = (draft: Partial<Account> = {}): Account =>
  accountSchema.parse({ id: "a1", kind: "appointment", date: `${PAST_DAY}T10:00:00`, invoice: null, client: null, barber: null, openedBy: null, chargedBy: null, status: "paid", appointmentStatus: "paid", source: "internal", lines: [], subtotal: 45, tax: 0, tip: 5, total: 45, collected: 45, refunded: 0, balance: 0, method: "card", paidAt: null, reference: "r", appointmentId: "a1", durationMin: 45, ...draft });

const open = (route: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/transacciones" element={<TransactionsPage />} />
    </Routes>,
    { route, token: TOKEN }
  );
const day = () => transactionsApi.list({ branchId: "ma", from: PAST_DAY, to: PAST_DAY });

beforeAll(() => vi.stubGlobal("IntersectionObserver", InertObserver));
beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});

describe("cifras y marcas", () => {
  test("lo anulado va aparte y lo que llega al banco descuenta el costo de la tarjeta", () => {
    const summary = summarize([account({ cardFee: 1.45, cardDeposit: 48.55 }), account({ status: "void", total: 30, collected: 0 })]);
    expect(summary).toMatchObject({ billed: 45, voided: 30, voidedCount: 1, cardFee: 1.45, cardDeposit: 48.55 });
  });

  test("marca la devolución solo si fue en parte, y los intentos fallidos", () => {
    const t = (key: string) => key;
    const flags = (draft: Partial<Account>) => accountFlags(account(draft), t as never, String);
    expect(flags({})).toEqual([]);
    expect(flags({ status: "refunded", refunded: 10, collected: 35 })).toEqual(["transactions.flag.partialRefund"]);
    expect(flags({ status: "refunded", refunded: 45, collected: 0 })).toEqual([]);
    expect(flags({ failedAttempts: 2 })).toEqual(["transactions.flag.failedAttempts"]);
  });
});

describe("la tarjeta en el servidor simulado", () => {
  test("el costo sale de lo que pasó por la tarjeta, con propina; el efectivo no paga", async () => {
    open(`/transacciones?fecha=${PAST_DAY}`);
    const { items } = await day();
    const card = items.find((item) => item.method === "card" && !item.prepaid)!;
    expect(card.cardFee).toBe(money((card.total + card.tip) * CARD_FEE_RATE));
    expect(card.cardDeposit).toBe(money(card.total + card.tip - card.cardFee));
    expect(items.find((item) => item.method === "cash" && !item.prepaid)).toMatchObject({ cardFee: 0, cardDeposit: null });
  });

  test("en un pago mixto solo cuenta la parte con tarjeta, y lo devuelto a la tarjeta baja el depósito", async () => {
    open(`/transacciones?fecha=${PAST_DAY}`);
    await day();
    const seeded = db.calendar.appointments.find((item) => item.payment?.method === "card")!;
    const mixed = { ...seeded, online: null, payment: { ...seeded.payment!, method: "mixed" as const, split: { cash: 20, card: 100 } } };
    expect(cardMoneyOf(mixed)).toEqual({ cardFee: 2.9, cardDeposit: 97.1 });
    expect(cardMoneyOf({ ...mixed, refunds: [{ id: "r1", amount: 40, to: "card", reason: "x", at: "", by: "" }] })).toEqual({ cardFee: 2.9, cardDeposit: 57.1 });
  });

  test("un cobro que el datáfono rechaza queda como intento fallido y no como cobro", async () => {
    open(`/transacciones?fecha=${PAST_DAY}`);
    const target = (await day()).items.find((item) => item.appointmentId)!;
    db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === target.id ? { ...item, status: "seated", payment: null, online: null, refunds: [] } : item));
    const seated = db.calendar.appointments.find((item) => item.id === target.id)!;
    const due = (await day()).items.find((item) => item.id === target.id)!.balance;
    const tip = money(((1.13 - (due % 1)) % 1) + 1);
    const device = db.settings.lists.devices.find((item) => item.hasAuthKey === true && item.id !== "dev_puesto2")!;
    await expect(calendarApi.checkout(target.id, { serviceIds: seated.serviceIds, products: seated.products, tip, method: "card", surcharge: 0, deviceId: device.id })).rejects.toMatchObject({ status: 422 });
    expect((await day()).items.find((item) => item.id === target.id)).toMatchObject({ status: "open", failedAttempts: 1, collected: 0 });
  });

  test("con límite trae las más recientes y las cifras de todo el periodo", async () => {
    open(`/transacciones?fecha=${PAST_DAY}`);
    const all = await day();
    expect(all).toMatchObject({ total: all.items.length });
    expect(all.summary).toBeUndefined();
    const cut = await transactionsApi.list({ branchId: "ma", from: PAST_DAY, to: PAST_DAY, limit: 3 });
    expect(cut.items.map((item) => item.id)).toEqual(all.items.slice(0, 3).map((item) => item.id));
    expect(cut.total).toBe(all.items.length);
    expect(cut.summary).toMatchObject(summarize(all.items));
  });
});

describe("la pantalla", () => {
  test("«Fechas» deja mirar un rango libre y el encabezado dice sucursal, fechas y cuántas", async () => {
    open(`/transacciones?periodo=rango&desde=2026-09-20&hasta=${PAST_DAY}`);
    const { items } = await transactionsApi.list({ branchId: "ma", from: "2026-09-20", to: PAST_DAY });
    expect(await screen.findByTestId("transactions-meta")).toHaveTextContent(new RegExp(`20.*22.*2026 · ${items.length} cuentas`));
    expect(screen.getByRole("radio", { name: "Fechas" })).toBeChecked();
    expect(screen.queryByTestId("transactions-register")).not.toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("radio", { name: "Día" }));
    expect(screen.getByRole("radio", { name: "Día" })).toBeChecked();
  });

  test("al filtrar por barbero dice qué incluye la lista", async () => {
    const first = open(`/transacciones?fecha=${PAST_DAY}`);
    const withBarber = (await day()).items.find((item) => item.barberId)!;
    first.unmount();
    open(`/transacciones?fecha=${PAST_DAY}&barbero=${withBarber.barberId}`);
    expect(await screen.findByTestId("transactions-barber-note")).toHaveTextContent(withBarber.barber!);
  });

  test("con la lista cortada lo avisa y las cifras siguen siendo de todo el periodo", async () => {
    server.use(
      http.get("*/api/transactions", () =>
        HttpResponse.json({ from: PAST_DAY, to: PAST_DAY, total: 812, items: [account()], summary: { ...summarize([account()]), billed: 9000, billedCount: 800, byStatus: { open: 1, paid: 799, refunded: 0, void: 12 } } })
      )
    );
    open(`/transacciones?fecha=${PAST_DAY}`);
    expect(await screen.findByTestId("transactions-cut")).toHaveTextContent(/1 cuentas más recientes de 812.*todo el periodo/);
    const figures = await screen.findByRole("region", { name: "Resumen del periodo" });
    expect(await within(figures).findByText(/9[.,]000/)).toBeInTheDocument();
    expect(within(figures).getByText("Costo de tarjeta")).toBeInTheDocument();
  });
});
