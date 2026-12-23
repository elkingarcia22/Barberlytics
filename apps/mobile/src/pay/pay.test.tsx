import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { useLocalSearchParams } from "expo-router";

import { payrollMemberSchema, ADJUSTMENT_VIEW_KEYS, PAY_METHOD_KEYS, RULE_KEYS, type PayrollMember } from "@/features/payroll/types";
import { t } from "~/i18n";
import { renderVaho } from "~/test/render";

import { DisputeSheet } from "./DisputeSheet";
import { BalanceCard, MemberGoalCard } from "./PayCards";
import { balanceOf, goalRows, payParts, periodAt } from "./payModel";

const mockSend = jest.fn(async () => ({}));
let mockAccess: Record<string, unknown>;
jest.mock("~/data/payroll", () => ({ useMyPay: () => ({ data: { members: [] } }), useSendDispute: () => ({ mutateAsync: mockSend, isPending: false }) }));
jest.mock("~/session/SessionProvider", () => ({ useSession: () => ({ branch: { id: "ma", currency: "USD", country: "CO" }, access: mockAccess, status: "authenticated", scopeKey: "x" }) }));

const member = (over: Partial<PayrollMember> = {}): PayrollMember =>
  payrollMemberSchema.parse({
    memberId: "m1", name: "Andrés Gil", avatarUrl: null, rentBase: null, salaryBase: null, rules: null, payout: "commission", services: 2, serviceSales: 100, serviceCommission: 50, productSales: 20, productCommission: 4, tips: 10, tipsPaidOut: 3,
    tipPoolGiven: 0, tipPoolReceived: 0, deductions: 0, rent: 0, salary: 0, adjustmentsTotal: -11, adjustments: [], net: 50, lines: [], ...over,
  });
const TODAY = new Date(2026, 11, 22, 12, 0);
const WEEKLY = { cycle: "weekly", startDay: 1 } as const;

beforeEach(() => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ desde: "2026-12-21", hasta: "2026-12-27" });
  mockAccess = { role: "barbero-comision", isBarber: true, previewing: false, member: { id: "m1", name: "Andrés Gil" } };
  mockSend.mockClear();
});

const total = (value: PayrollMember) => payParts(value).reduce((sum, { amount }) => sum + amount, 0);

test("las líneas suman la cifra: por comisión y con renta", () => {
  expect(total(member())).toBe(balanceOf(member()));
  const rent = member({ payout: "rent", held: 200, rent: 150, deductions: 20, adjustmentsTotal: 0, rentPaid: 30, net: 30, balance: 60 });
  expect(total(rent)).toBe(60);
  expect(balanceOf(rent)).toBe(60);
});

test("el ciclo en curso no deja avanzar; uno pasado sí", () => {
  expect(periodAt(TODAY, WEEKLY, TODAY).isCurrent).toBe(true);
  expect(periodAt(new Date(2026, 11, 14), WEEKLY, TODAY).isCurrent).toBe(false);
});

test("solo se mide lo que tiene meta, y no pasa del cien", () => {
  expect(goalRows({ serviceSales: 100, productSales: null, rebookRate: 0 }, { serviceSales: 150, productSales: 5, rebookRate: 40 })).toEqual([{ id: "services", value: 150, target: 100, percent: 100 }]);
});

test("los textos que salen de la web existen todos en la app", () => {
  const keys = [...Object.values(RULE_KEYS), ...Object.values(ADJUSTMENT_VIEW_KEYS), ...Object.values(PAY_METHOD_KEYS)];
  expect(keys.filter((key) => t(key) === key)).toEqual([]);
});

test("con renta se dice quién le debe a quién, sin fiarlo al signo", async () => {
  mockAccess = { ...mockAccess, role: "barbero-renta" };
  await renderVaho(<BalanceCard member={member({ payout: "rent", rent: 150, net: -150, balance: -150 })} run={null} />);
  expect(screen.getByText("Le debes a la barbería")).toBeTruthy();
});

test("sin meta ni tramo no hay tarjeta", async () => {
  await renderVaho(<MemberGoalCard data={{ cycle: { from: "a", to: "b" }, goal: null, progress: { serviceSales: 0, productSales: 0, rebookRate: 0, visits: 0 }, nextTier: null }} />);
  expect(screen.queryByTestId("pago-meta")).toBeNull();
});

test("un reclamo pide diez letras y va con sus días", async () => {
  await renderVaho(<DisputeSheet />);
  const send = () => screen.getByRole("button", { name: t("payroll.dispute.send") });
  await fireEvent.changeText(screen.getByTestId("reclamo-mensaje"), "No cuadra");
  expect(send()).toBeDisabled();
  await fireEvent.changeText(screen.getByTestId("reclamo-mensaje"), "Falta el corte de Mateo");
  await fireEvent.press(send());
  await waitFor(() => expect(mockSend).toHaveBeenCalledWith({ from: "2026-12-21", to: "2026-12-27", appointmentId: null, message: "Falta el corte de Mateo" }));
});

test("mirando como otro rol no se reclama por él", async () => {
  mockAccess = { ...mockAccess, previewing: true };
  await renderVaho(<DisputeSheet />);
  expect(screen.getByText("No tienes acceso")).toBeTruthy();
});
