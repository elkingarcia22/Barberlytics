import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import type { MonthGoal } from "@/features/metrics/goalModel";
import type { Appointment, Barber } from "@/features/calendar/types";
import type { Account } from "@/features/transactions/types";
import { renderVaho } from "~/test/render";

import { GoalCard } from "./GoalCard";
import { GoalSheet } from "./GoalSheet";
import { countDay, inStage, teamLoad, weekOfSales, weekStart } from "./homeModel";
import { HomeScreen } from "./HomeScreen";

const mockSave = jest.fn(async () => ({}));
let mockGoal: unknown;
let mockRole = "owner";
jest.mock("~/data/goal", () => ({ useMonthGoal: () => ({ data: mockGoal, refetch: jest.fn() }), useSetMonthGoal: () => ({ mutateAsync: mockSave, isPending: false }) }));
jest.mock("~/session/SessionProvider", () => ({
  useSession: () => ({ branch: { id: "ma", currency: "USD", country: "CO" }, access: { role: mockRole, isBarber: mockRole.startsWith("barbero"), can: () => true, permissions: {} }, status: "authenticated", scopeKey: "x" }),
}));

const NOW = new Date(2026, 11, 22, 12, 0);
const appointment = (over: Partial<Appointment>): Appointment => ({ id: "a", branchId: "ma", clientId: "c1", barberId: "b1", serviceIds: ["s1"], start: "2026-12-22T10:00:00", durationMinutes: 30, status: "scheduled", notes: "", ...over }) as unknown as Appointment;
const account = (date: string, collected: number): Account => ({ id: date, date, total: collected, tip: 0, collected, refunded: 0, balance: 0, tax: 0, subtotal: collected, covered: 0, status: "paid", lines: [], refunds: [] }) as unknown as Account;
const goal = (over: Partial<MonthGoal> = {}): MonthGoal => ({ month: "2026-12", goal: { branchId: "ma", month: "2026-12", revenue: 1000, setBy: "x", setAt: "2026-12-01" }, revenue: 600, days: 31, elapsedDays: 22, projected: 850, progress: 60, neededPerDay: 44.4, onTrack: false, ...over });

beforeEach(() => {
  mockGoal = goal();
  mockRole = "owner";
  mockSave.mockClear();
});

test("la semana son siete días y termina hoy", () => {
  const days = weekOfSales([account("2026-12-22T09:00:00", 30), account("2026-12-22T11:00:00", 20), account("2026-12-16T11:00:00", 5), account("2026-12-15T11:00:00", 99)], NOW);
  expect(days.map(({ value }) => value)).toEqual([5, 0, 0, 0, 0, 0, 50]);
  expect(days.at(-1)?.label).toBe("Hoy");
  expect(weekStart(NOW).getDate()).toBe(16);
});

test("las que se cayeron no cuentan como citas del día", () => {
  const items = [appointment({ id: "1", status: "paid" }), appointment({ id: "2", status: "cancelled" }), appointment({ id: "3", start: "2026-12-22T18:00:00" }), appointment({ id: "4", start: "2026-12-22T16:00:00" })];
  expect(countDay(items, NOW)).toEqual({ total: 3, done: 1, lost: 1 });
  expect(inStage(items, "upcoming", NOW).map(({ id }) => id)).toEqual(["4", "3"]);
  const barbers = [{ id: "b1", name: "Andrés Gil" }, { id: "b2", name: "Beto Ruiz" }] as unknown as Barber[];
  expect(teamLoad(items, barbers, NOW)).toEqual([{ id: "b1", name: "Andrés Gil", total: 3, done: 1 }]);
});

test("la meta dice cuánto va y si a este ritmo se llega", async () => {
  await renderVaho(<GoalCard goal={goal()} error={null} onRetry={jest.fn()} />);
  expect(screen.getByText(/te falta/)).toBeTruthy();
  expect(screen.getByText(/en los 9 días que quedan/)).toBeTruthy();
});

test("una meta cumplida no pide más por día", async () => {
  await renderVaho(<GoalCard goal={goal({ progress: 104, neededPerDay: 0 })} error={null} onRetry={jest.fn()} />);
  expect(screen.getByText("¡Meta cumplida!")).toBeTruthy();
  expect(screen.queryByText(/Faltan/)).toBeNull();
});

test("cambiar la meta la guarda; sin cambios no hay nada que guardar", async () => {
  await renderVaho(<GoalSheet />);
  expect(screen.getByRole("button", { name: "Guardar meta" })).toBeDisabled();
  const field = screen.getByDisplayValue(/1/);
  await fireEvent.changeText(field, "2000");
  await fireEvent(field, "blur");
  await fireEvent.press(screen.getByRole("button", { name: "Guardar meta" }));
  await waitFor(() => expect(mockSave).toHaveBeenCalledWith(2000));
});

test("quitar la meta manda null", async () => {
  await renderVaho(<GoalSheet />);
  await fireEvent.press(screen.getByRole("button", { name: "Quitar meta" }));
  await waitFor(() => expect(mockSave).toHaveBeenCalledWith(null));
});

test.each(["barbero-comision", "barbero-renta"])("el resumen del negocio no es de %s", async (role) => {
  mockRole = role;
  await renderVaho(<HomeScreen />);
  expect(screen.getByText(/lo ven el dueño y la administración/)).toBeTruthy();
});
