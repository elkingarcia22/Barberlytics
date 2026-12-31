import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { read, utils } from "xlsx";

vi.mock("@/lib/csv", async (original) => ({ ...(await original<typeof import("@/lib/csv")>()), downloadCsv: vi.fn() }));
import { renderWithProviders, screen, userEvent, within } from "@/test/render";
import { db } from "@/mocks/db";
import { outlookOf } from "@/mocks/payroll/outlook";
import { downloadCsv } from "@/lib/csv";
import { buildXlsx } from "@/lib/xlsx";
import { DownloadMenu } from "./DownloadMenu";
import { detailSheet, listSheet } from "./payrollExport";
import { PayrollMemberDrawer } from "./PayrollMemberDrawer";
import { PayrollReportPage } from "./PayrollReportPage";
import { payrollResponseSchema, type PayrollMember, type PayrollResponse } from "./types";

const TOKEN = "mock-acc_admin-test";
const RANGE = { from: "2026-09-21", to: "2026-09-27" };
const PERIOD = { branchId: "ma", ...RANGE };
const LOAD_TIMEOUT = 5_000;
const t = (key: string) => key;

const setSettings = (section: string, values: Record<string, unknown>) => {
  const sections = db.settings.sections as unknown as Record<string, Record<string, unknown>>;
  sections[section] = { ...sections[section], ...values };
};
const loadPayroll = async (): Promise<PayrollResponse> => {
  const response = await fetch(`http://localhost/api/payroll?${new URLSearchParams(PERIOD)}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
  return payrollResponseSchema.parse(await response.json());
};
const cents = (value: number) => Math.round(value * 100) / 100;

beforeEach(() => {
  localStorage.clear();
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});
afterEach(() => {
  vi.useRealTimers();
});

describe("del precio a la base", () => {
  test("el precio menos lo que se quita da la base de cada cita, con el impuesto y el costo adentro", async () => {
    setSettings("pricing", { taxInclusive: true });
    setSettings("commissions", { deductDiscounts: true, deductTaxes: true, deductServiceCost: true });
    db.services.items = db.services.items.map((service) => ({ ...service, cost: 4 }));
    const { members } = await loadPayroll();
    const lines = members.flatMap((member) => member.lines);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const left = (line.gross ?? 0) - (line.discount ?? 0) - (line.tax ?? 0) - (line.cost ?? 0) - (line.refunded ?? 0);
      expect(Math.abs(left - line.sale)).toBeLessThan(0.03);
    }
    expect(lines.some((line) => (line.cost ?? 0) > 0)).toBe(true);
    expect(members[0].deducts).toEqual({ discounts: true, taxes: "yes", serviceCost: true });
  });

  test("con el impuesto encima del precio se dice que va aparte y no se quita nada", async () => {
    const { members } = await loadPayroll();
    expect(members[0].deducts?.taxes).toBe("apart");
    expect(members.flatMap((member) => member.lines).every((line) => line.tax === 0)).toBe(true);
  });

  test("los impuestos de cada persona se informan sin cambiar su pago", async () => {
    const before = (await loadPayroll()).members.find((item) => item.payout === "commission" && item.lines.length > 0)!;
    const target = before.lines[0].appointmentId;
    const visit = db.calendar.appointments.find((item) => item.id === target)!;
    const previous = visit.payment!.tax;
    visit.payment = { ...visit.payment!, tax: previous + 7 };
    const after = (await loadPayroll()).members.find((item) => item.memberId === before.memberId)!;
    expect(cents(after.taxes! - before.taxes!)).toBe(7);
    expect(after.serviceCommission).toBe(before.serviceCommission);
  });
});

describe("lo que se descarga", () => {
  test("la lista lleva los impuestos en comisión y salario, no en renta", () => {
    expect(listSheet(t, { members: [], payout: "commission", ...RANGE }).header).toContain("payroll.column.taxes");
    expect(listSheet(t, { members: [], payout: "salary", ...RANGE }).header).toContain("payroll.column.taxes");
    expect(listSheet(t, { members: [], payout: "rent", ...RANGE }).header).not.toContain("payroll.column.taxes");
  });

  test("el detalle trae cada cita y termina con el total, que cuadra con la persona", async () => {
    const member = (await loadPayroll()).members.find((item) => item.payout === "commission" && item.lines.length > 1)!;
    const sheet = detailSheet(t, { member, ...RANGE, branchName: (id) => id, dayOf: (line) => line.date.slice(0, 10), timeOf: () => "10:00" });
    expect(sheet.rows).toHaveLength(member.lines.length + 1);
    expect(sheet.rows.every((row) => row.length === sheet.header.length)).toBe(true);
    expect(sheet.filename).toMatch(/^nomina-[a-z-]+-2026-09-21-2026-09-27$/);
    const total = sheet.rows[sheet.rows.length - 1];
    expect(total[sheet.header.indexOf("payroll.line.commission")]).toBeCloseTo(member.serviceCommission, 2);
  });

  test("el Excel se vuelve a leer: los números son números y una fórmula queda como texto", async () => {
    const bytes = await buildXlsx("Nómina 1/2", ["Nombre", "Neto"], [["=1+1", 12.5]]);
    const book = read(bytes, { type: "array" });
    const sheet = book.Sheets[book.SheetNames[0]];
    expect(book.SheetNames[0]).toBe("Nómina 1 2");
    expect(sheet.A2.f).toBeUndefined();
    expect(utils.sheet_to_json(sheet, { header: 1 })).toEqual([["Nombre", "Neto"], ["=1+1", 12.5]]);
  });

  test("el menú ofrece CSV, Excel y PDF, y arma la hoja al elegir", async () => {
    const onPdf = vi.fn();
    const sheet = vi.fn(() => ({ filename: "nomina", title: "Nómina", header: ["A"], rows: [["b"]] }));
    renderWithProviders(<DownloadMenu sheet={sheet} onPdf={onPdf} testId="d" />);
    await userEvent.click(screen.getByTestId("d"));
    expect(screen.getByTestId("d-xlsx")).toBeInTheDocument();
    expect(sheet).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId("d-csv"));
    expect(downloadCsv).toHaveBeenCalledWith("nomina.csv", expect.stringContaining("b"));
    await userEvent.click(screen.getByTestId("d"));
    await userEvent.click(screen.getByTestId("d-pdf"));
    expect(onPdf).toHaveBeenCalledOnce();
  });

  test("la hoja para PDF trae a cada quien de esa forma de pago y el total", async () => {
    const { members } = await loadPayroll();
    const paid = members.filter((member) => member.payout === "commission");
    renderWithProviders(
      <Routes>
        <Route path="/nomina/hoja" element={<PayrollReportPage />} />
      </Routes>,
      { route: `/nomina/hoja?sucursal=ma&desde=${RANGE.from}&hasta=${RANGE.to}&pago=commission`, token: TOKEN }
    );
    const report = await screen.findByTestId("payroll-report", {}, { timeout: LOAD_TIMEOUT });
    for (const member of paid) expect(within(report).getByText(member.name)).toBeInTheDocument();
    expect(within(report).getByTestId("payroll-report-total")).toBeInTheDocument();
    expect(within(report).getByTestId("payroll-report-status")).toHaveTextContent("Sin aprobar");
  });
});

test("el panel dice lo que se quitó en cada cita y suma al pie", () => {
  const line = { appointmentId: "a1", date: "2026-09-22T10:00:00", client: "Mateo Ruiz", service: "Fade", rule: "basic", rate: 50, sale: 40, gross: 50, discount: 10, tax: 0, cost: 0, refunded: 0, commission: 20, extra: 0, tip: 5, tipCash: 0, deduction: 0, collectedBy: null, held: 0 };
  const member = { memberId: "m1", name: "Andrés", avatarUrl: null, payout: "commission", rules: null, rentBase: null, salaryBase: null, services: 1, serviceSales: 40, productSales: 0, serviceCommission: 20, productCommission: 0, tips: 5, tipsCash: 0, tipsCard: 5, tipsPaidOut: 0, tipPoolGiven: 0, tipPoolReceived: 0, salary: 0, rent: 0, deductions: 0, net: 25, deducts: { discounts: true, taxes: "apart", serviceCost: false }, lines: [line] } as unknown as PayrollMember;
  renderWithProviders(<PayrollMemberDrawer member={member} range={RANGE} onClose={() => {}} formatMoney={(value) => `$${value}`} />);
  expect(screen.getByText("−$10 descuento")).toBeInTheDocument();
  const total = within(screen.getByTestId("payroll-detail-total"));
  expect(total.getByText("$50")).toBeInTheDocument();
  expect(total.getByText("$40")).toBeInTheDocument();
  expect(within(screen.getByTestId("payroll-deducts")).getAllByText(/no se quita/)).toHaveLength(2);
});

describe("lo que viene en el periodo", () => {
  const NOW = new Date(2026, 9, 7, 12);
  const week = { from: "2026-10-05", to: "2026-10-11" };
  const earner = () => db.team.members.find((item) => item.role === "barbero-comision" && item.branchIds.includes("ma"))!;

  test("proyecta lo que lleva más lo agendado al ritmo de siempre", () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    db.reset();
    const outlook = outlookOf(earner(), "ma", week, 100, NOW)!;
    expect(outlook.appointments).toBeGreaterThan(0);
    expect(outlook.commission).toBeLessThan(outlook.sales);
    expect(outlook.sample).toBeGreaterThan(0);
    expect(outlook.completionRate).toBeGreaterThan(0);
    expect(outlook.completionRate).toBeLessThanOrEqual(1);
    expect(outlook.projected).toBe(cents(100 + outlook.commission * outlook.completionRate));
  });

  test("no hay proyección de un periodo que ya terminó ni para quien paga renta", () => {
    expect(outlookOf(earner(), "ma", RANGE, 100, NOW)).toBeNull();
    const renter = db.team.members.find((item) => item.role === "barbero-renta")!;
    expect(outlookOf(renter, "ma", week, 100, NOW)).toBeNull();
  });

  test("solo llega al pedir a una persona, no en la lista de todos", async () => {
    expect((await loadPayroll()).outlook ?? null).toBeNull();
  });
});
