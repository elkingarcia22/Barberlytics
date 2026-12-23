import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { registerDaySchema, type RegisterDay } from "@/features/transactions/registerModel";
import { ACCOUNT_STATUS_HINT_KEYS, METHOD_KEYS, ONLINE_METHOD_KEYS, REFUND_TO_KEYS, type Account } from "@/features/transactions/types";
import { t } from "~/i18n";
import { renderVaho } from "~/test/render";

import { accountLine, byNewest, isChargeable, isRefundable } from "./accountText";
import { countedOf } from "./CashCount";
import { CloseSheet } from "./CloseSheet";
import { RefundSheet } from "./RefundSheet";

const mockClose = jest.fn(async (input: { counted: number }) => ({ difference: input.counted - 100 }));
const mockRefund = jest.fn(async () => ({}));
let mockDay: unknown;
let mockReview: { data?: unknown; isPending: boolean };
let mockAccounts: unknown[];
let mockCanEdit = true;
jest.mock("~/data/register", () => ({
  useRegisterDay: () => ({ data: mockDay, refetch: jest.fn() }),
  useRegisterReview: () => mockReview,
  useCloseRegister: () => ({ mutateAsync: mockClose, isPending: false }),
  useAccounts: () => ({ data: { items: mockAccounts }, refetch: jest.fn() }),
  useRefund: () => ({ mutateAsync: mockRefund, isPending: false }),
}));
jest.mock("~/session/SessionProvider", () => ({
  useSession: () => ({ branch: { id: "ma", currency: "USD", country: "CO" }, access: { role: "owner", isBarber: false, can: () => mockCanEdit }, status: "demo", scopeKey: "x" }),
}));

const NOW = new Date(2026, 11, 22, 12, 0);
const account = (over: Partial<Account> = {}): Account =>
  ({
    id: "a1", kind: "appointment", date: "2026-12-22T10:00:00", invoice: "F-1", client: { id: "c1", name: "Mateo Ruiz", phone: "+57300" }, barber: "Andrés Gil", status: "paid", appointmentStatus: "paid",
    lines: [], subtotal: 30, tax: 0, tip: 5, total: 30, collected: 30, refunded: 0, covered: 0, coveredReturned: false, balance: 0, method: "cash", split: null, refunds: [], appointmentId: "a1", ...over,
  }) as unknown as Account;
const day = (over: Partial<RegisterDay> = {}): RegisterDay =>
  registerDaySchema.parse({ branchId: "ma", date: "2026-12-22", blind: false, expected: { cash: 100, card: 50, link: 0, online: 0, refundsCash: 0, refundsCard: 0, accounts: 3 }, closure: null, closures: [], shift: 1, since: null, movements: [], ...over });

beforeEach(() => {
  mockDay = day();
  mockReview = { data: { items: [] }, isPending: false };
  mockAccounts = [account()];
  mockCanEdit = true;
  mockClose.mockClear();
  mockRefund.mockClear();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("los textos que salen de la web existen todos en la app", () => {
  const keys = [...Object.values(ACCOUNT_STATUS_HINT_KEYS), ...Object.values(METHOD_KEYS), ...Object.values(ONLINE_METHOD_KEYS), ...Object.values(REFUND_TO_KEYS)];
  expect(keys.filter((key) => t(key) === key)).toEqual([]);
});

test("solo se cobra lo que ya empezó y tiene cita", () => {
  const open = { status: "open", balance: 30, method: null } as const;
  expect(isChargeable(account(open), NOW)).toBe(true);
  expect(isChargeable(account({ ...open, date: "2026-12-22T18:00:00", appointmentStatus: "scheduled" }), NOW)).toBe(false);
  expect(isChargeable(account({ ...open, date: "2026-12-22T18:00:00", appointmentStatus: "arrived" }), NOW)).toBe(true);
  expect(isChargeable(account({ ...open, appointmentId: null }), NOW)).toBe(false);
});

test("se devuelve mientras quede dinero o algo suyo por devolver", () => {
  expect(isRefundable(account())).toBe(true);
  expect(isRefundable(account({ refunded: 35 }))).toBe(false);
  expect(isRefundable(account({ appointmentId: null }))).toBe(false);
  expect(isRefundable(account({ covered: 35 }))).toBe(true);
  expect(isRefundable(account({ covered: 35, coveredReturned: true }))).toBe(false);
});

test("la fila dice la hora, cómo se pagó y quién atendió; lo último va primero", () => {
  expect(accountLine(account())).toMatch(/10:00.*Efectivo · Andrés$/);
  expect(accountLine(account({ status: "open", method: null }))).toContain("Por cobrar");
  expect(byNewest([account({ id: "1" }), account({ id: "2", date: "2026-12-22T11:00:00" })]).map(({ id }) => id)).toEqual(["2", "1"]);
});

test("sin contar no es lo mismo que contar cero", () => {
  expect(countedOf({ mode: "bills", counts: { "20": 0 }, total: null })).toBeNull();
  expect(countedOf({ mode: "bills", counts: { "20": 2, "0.25": 1 }, total: null })).toBe(40.25);
  expect(countedOf({ mode: "total", counts: { "20": 2 }, total: 0 })).toBe(0);
});

/** Cuenta con los billetes, como viene puesto: `{ "50": 1, "20": 2 }` son 90. */
async function count(bills: Record<string, number>) {
  for (const [value, many] of Object.entries(bills)) {
    const input = screen.getByLabelText(new RegExp(`^Cuántos de US\\$\\s${value}$`));
    await fireEvent.changeText(input, String(many));
    await fireEvent(input, "blur");
  }
}

test("con diferencia no cierra sin explicarla; con la nota, sí", async () => {
  await renderVaho(<CloseSheet date="2026-12-22" />);
  expect(button(t("transactions.register.close"))).toBeDisabled();
  await count({ "50": 1, "20": 2 });
  expect(await screen.findByTestId("cierre-nota")).toBeOnTheScreen();
  expect(button(t("transactions.register.close"))).toBeDisabled();
  fireEvent.changeText(screen.getByTestId("cierre-nota"), "Faltó un vuelto");
  await waitFor(() => expect(button(t("transactions.register.close"))).toBeEnabled());
  fireEvent.press(button(t("transactions.register.close")));
  await waitFor(() => expect(mockClose).toHaveBeenCalledWith({ date: "2026-12-22", opening: 0, counted: 90, note: "Faltó un vuelto", denominations: { "50": 1, "20": 2 }, final: true }));
});

test("a ciegas no se enseña lo esperado ni se pide explicar la diferencia", async () => {
  mockDay = day({ blind: true, expected: { ...day().expected, cash: null } });
  await renderVaho(<CloseSheet date="2026-12-22" />);
  await count({ "50": 1, "20": 2 });
  await waitFor(() => expect(button(t("transactions.register.close"))).toBeEnabled());
  expect(screen.queryByTestId("cierre-resultado")).toBeNull();
  expect(screen.queryByTestId("cierre-nota")).toBeNull();
});

test("lo grave de la revisión se marca antes de cerrar; si la revisión falla, no frena", async () => {
  mockReview = { data: { items: [{ id: "f1", kind: "void", severity: "high", params: {} }] }, isPending: false };
  const view = await renderVaho(<CloseSheet date="2026-12-22" />);
  await count({ "100": 1 });
  expect(button(t("transactions.register.close"))).toBeDisabled();
  fireEvent.press(screen.getByRole("checkbox", { name: t("review.acknowledge") }));
  await waitFor(() => expect(button(t("transactions.register.close"))).toBeEnabled());
  await view.unmount();

  mockReview = { isPending: false };
  await renderVaho(<CloseSheet date="2026-12-22" />);
  await count({ "100": 1 });
  await waitFor(() => expect(button(t("transactions.register.close"))).toBeEnabled());
});

test("devolver pide el motivo y no pasa del tope", async () => {
  await renderVaho(<RefundSheet id="a1" date="2026-12-22" />);
  expect(button(/^Devolver/)).toBeDisabled();
  fireEvent.changeText(screen.getByTestId("devolucion-motivo"), "No quedó conforme");
  await waitFor(() => expect(button(/^Devolver/)).toBeEnabled());
  fireEvent.press(button(/^Devolver/));
  await waitFor(() => expect(mockRefund).toHaveBeenCalledWith({ appointmentId: "a1", input: { amount: 35, reason: "No quedó conforme", to: "cash" } }));
});

test("quien no puede editar transacciones no devuelve", async () => {
  mockCanEdit = false;
  await renderVaho(<RefundSheet id="a1" date="2026-12-22" />);
  expect(screen.getByText("No tienes acceso")).toBeOnTheScreen();
});

test("una venta en UTC y una cita en hora local se ordenan por cuándo pasaron", () => {
  const sale = account({ id: "venta", date: new Date(2026, 11, 22, 15, 0).toISOString() });
  const visit = account({ id: "cita", date: "2026-12-22T18:00:00" });
  expect(byNewest([sale, visit]).map(({ id }) => id)).toEqual(["cita", "venta"]);
});
