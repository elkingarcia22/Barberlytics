import { screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { CaseLoyalty } from "./CaseLoyalty";

const NOW = new Date("2026-12-22T12:00:00");
const NOTHING = { membership: null, credit: 0, packages: [], coupons: [], giftCards: [] };
const query = (data?: object, error: Error | null = null) => ({ data, error, refetch: jest.fn() });
let mockHoldings: object;
let mockTouches: object;
let mockBook: object;
jest.mock("~/data/customers", () => ({ useCustomerHoldings: () => mockHoldings, useCustomerTouches: () => mockTouches, useCustomerBook: () => mockBook }));
jest.mock("./useFollowUpAccess", () => ({ useFollowUpAccess: () => ({ showMoney: true, formatMoney: (value: number) => `$${value}` }) }));

const touch = (id: string, at: string, patch: object = {}) => ({ id, at, kind: "moment", reason: "birthday", action: null, campaignName: null, couponCode: null, auto: false, ...patch });

beforeEach(() => {
  mockHoldings = query(NOTHING);
  mockTouches = query({ windowDays: 14, touches: [] });
  mockBook = query({ visits: [] });
});

test("sin nada que usar ni mensajes, lo dice", async () => {
  await renderVaho(<CaseLoyalty clientId="c1" now={NOW} />);
  expect(screen.getByText(/No tiene membresía/)).toBeTruthy();
  expect(screen.getByText(/no le llegó ningún momento/)).toBeTruthy();
});

test("enseña lo que todavía sirve y calla lo vencido", async () => {
  mockHoldings = query({ ...NOTHING, credit: 20, membership: { every: 10, progress: 4, available: 1, reward: "Corte gratis", rewardValue: 20 }, coupons: [{ code: "VIVO", pct: 10, validTo: "2027-01-10T00:00:00" }, { code: "VENCIDO", pct: 10, validTo: "2026-11-10T00:00:00" }] });
  await renderVaho(<CaseLoyalty clientId="c1" now={NOW} />);
  expect(screen.getByText("Membresía · Corte gratis")).toBeTruthy();
  expect(screen.getByText("4 de 10 visitas")).toBeTruthy();
  expect(screen.getByText("$20")).toBeTruthy();
  expect(screen.getByText("Cupón VIVO")).toBeTruthy();
  expect(screen.queryByText("Cupón VENCIDO")).toBeNull();
});

test("lo que se le dio: sin los seguimientos por ritmo", async () => {
  mockTouches = query({ windowDays: 14, touches: [touch("a", "2026-06-01T10:00:00"), touch("b", "2026-07-01T10:00:00", { kind: "campaign", reason: null, campaignName: "Verano" }), touch("c", "2026-08-01T10:00:00", { kind: "followUp", reason: "late" })] });
  await renderVaho(<CaseLoyalty clientId="c1" now={NOW} />);
  expect(screen.getByText("Campaña «Verano»")).toBeTruthy();
  expect(screen.getByText(/2 envíos sin que viniera/)).toBeTruthy();
  expect(screen.getAllByText("No vino")).toHaveLength(2);
});

test("si una parte falla, la otra se sigue viendo", async () => {
  mockHoldings = query(undefined, new Error("sin red"));
  await renderVaho(<CaseLoyalty clientId="c1" now={NOW} />);
  expect(screen.getByRole("button", { name: /Intentar|Reintentar/ })).toBeTruthy();
  expect(screen.getByText("Lo que le ha dado Fidelización")).toBeTruthy();
});
