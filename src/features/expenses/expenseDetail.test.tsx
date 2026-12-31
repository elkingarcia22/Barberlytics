import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes, useLocation } from "react-router";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import type { TeamRole } from "@/features/team/types";
import { ExpensesPage } from "./ExpensesPage";
import { frequenciesIn, parseFrequency } from "./expensesHome";
import { summarizeExpenses } from "./expensesUtils";
import type { Expense } from "./types";

const TOKEN = "mock-acc_admin-test";
const NOW = new Date(2026, 9, 1, 12);

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function Probe() {
  return <output data-testid="location">{useLocation().search}</output>;
}

function renderApp(route: string, role: TeamRole = "owner", readOnly = false) {
  const access = buildAccess({ role });
  const value = readOnly ? { ...access, can: ((module, action = "view") => action === "view" && access.can(module, action)) as typeof access.can } : access;
  return renderWithProviders(
    <AccessProvider value={value}>
      <Routes>
        <Route path="/gastos" element={<><ExpensesPage /><Probe /></>} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

const expense = (draft: Partial<Expense>): Expense => ({ id: "e1", branchId: "ma", ownerMemberId: null, kind: "fixed", name: "Renta", amount: 1200, frequency: "monthly", description: "", createdAt: NOW.toISOString(), ...draft });

describe("cifras por tipo de gasto", () => {
  test("el fijo que más pesa se mide al mes, no por lo que vale cada pago", () => {
    const summary = summarizeExpenses([expense({ id: "seguro", name: "Seguro", amount: 1800, frequency: "annual" }), expense({ id: "aseo", name: "Aseo", amount: 120, frequency: "weekly" })], NOW);
    expect(summary.biggestFixed).toEqual({ id: "aseo", name: "Aseo", amount: 520 });
  });

  test("un fijo terminado no es el que más pesa", () => {
    const summary = summarizeExpenses([expense({ amount: 9000, endDate: "2026-09-01" }), expense({ id: "luz", name: "Luz", amount: 100 })], NOW, "2026-10-01");
    expect(summary.biggestFixed?.id).toBe("luz");
  });

  test("el promedio y el mayor de los variables son solo de este mes", () => {
    const variable = { kind: "variable", frequency: null } as const;
    const summary = summarizeExpenses([expense({ ...variable, id: "a", amount: 100 }), expense({ ...variable, id: "b", amount: 50 }), expense({ ...variable, id: "viejo", amount: 900, date: "2026-09-10" })], NOW);
    expect(summary.variableAverage).toBe(75);
    expect(summary.biggestVariable?.id).toBe("a");
  });

  test("sin gastos no hay promedio ni mayor", () => {
    expect(summarizeExpenses([], NOW)).toMatchObject({ variableAverage: 0, biggestFixed: null, biggestVariable: null });
  });
});

test("una frecuencia inventada en la URL no filtra", () => {
  expect(parseFrequency("weekly")).toBe("weekly");
  expect(parseFrequency("diaria")).toBeNull();
  expect(frequenciesIn([expense({ frequency: "annual" }), expense({ frequency: "weekly" }), expense({ kind: "variable", frequency: null })])).toEqual(["weekly", "annual"]);
});

describe("pantalla de gastos: detalle y frecuencia", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("tocar un gasto abre su detalle y desde ahí se edita", async () => {
    renderApp("/gastos");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Limpieza" }));
    const detail = await screen.findByTestId("expense-detail");
    expect(within(detail).getByText("Clean Pro")).toBeInTheDocument();
    expect(within(detail).getByText("Semanal")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("gasto=");
    await user.click(screen.getByTestId("expense-edit"));
    expect(await screen.findByTestId("expense-form-name")).toHaveValue("Limpieza");
    expect(screen.getByTestId("location")).not.toHaveTextContent("gasto=");
  });

  test("quien solo puede ver también lo abre, sin acciones", async () => {
    renderApp("/gastos", "owner", true);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Limpieza" }));
    expect(await screen.findByTestId("expense-detail")).toBeInTheDocument();
    expect(screen.queryByTestId("expense-edit")).toBeNull();
  });

  test("los comprobantes se ven y se descargan", async () => {
    const target = db.expenses.find((item) => item.name === "Limpieza")!;
    db.expenses = db.expenses.map((item) => (item.id === target.id ? { ...item, attachments: [{ id: "a1", name: "factura.png", type: "image/png", dataUrl: "data:image/png;base64,AAAA" }] } : item));
    renderApp(`/gastos?gasto=${target.id}`);
    const detail = await screen.findByTestId("expense-detail");
    expect(within(detail).getByRole("img", { name: "factura.png" })).toBeInTheDocument();
    expect(within(detail).getByRole("link", { name: /factura.png/ })).toHaveAttribute("download", "factura.png");
  });

  test("un enlace a un gasto que no existe se quita de la dirección", async () => {
    renderApp("/gastos?gasto=no-existe");
    await screen.findByRole("button", { name: "Limpieza" });
    await waitFor(() => expect(screen.getByTestId("location")).not.toHaveTextContent("gasto="));
    expect(screen.queryByTestId("expense-detail")).toBeNull();
  });

  test("la frecuencia filtra la lista y pasar a variables la quita", async () => {
    renderApp("/gastos?frecuencia=weekly");
    const user = userEvent.setup();
    expect(await screen.findByRole("button", { name: "Limpieza" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Renta del local" })).toBeNull();
    await user.click(screen.getByRole("tab", { name: /variables/i }));
    await waitFor(() => expect(screen.getByTestId("location")).not.toHaveTextContent("frecuencia"));
    expect(await screen.findByRole("button", { name: "Publicidad en redes" })).toBeInTheDocument();
  });

  test("las cifras cambian con el tipo", async () => {
    renderApp("/gastos?tipo=fixed");
    // El bloque de carga se reemplaza al llegar los datos: se busca la cifra y desde ahí su región.
    const yearly = await screen.findByText("Fijos al año", undefined, { timeout: 10_000 });
    const pulse = yearly.closest("section")!;
    expect(within(pulse).getByText("Renta del local")).toBeInTheDocument();
  });
});
