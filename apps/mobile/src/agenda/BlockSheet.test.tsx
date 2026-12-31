import { act, fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import type { TimeBlock } from "@/features/calendar/types";

import { BlockSheet } from "./BlockSheet";

type Selection = { options: readonly { value: string }[]; onValueChange: (value: string) => void };
const mockSelection: { last?: Selection } = {};
jest.mock("~/vaho/selection/selectionStore", () => ({
  ...jest.requireActual("~/vaho/selection/selectionStore"),
  openSelection: (config: Selection) => {
    mockSelection.last = config;
  },
}));
const mockCreate = jest.fn((_input: unknown) => Promise.resolve({ status: "approved" }));
const mockUpdate = jest.fn((_change: unknown) => Promise.resolve({ status: "approved" }));
let mockRange: readonly unknown[] = [];
jest.mock("~/data/calendar", () => ({
  ...jest.requireActual("~/data/calendar"),
  useCreateBlock: () => ({ mutateAsync: mockCreate, isPending: false }),
  useUpdateBlock: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));
jest.mock("~/data/agendaViews", () => ({ ...jest.requireActual("~/data/agendaViews"), useCalendarRange: () => ({ data: mockRange, error: null, refetch: jest.fn() }) }));
jest.mock("./useAgendaDay", () => ({
  useAgendaDay: () => ({ ctx: { catalog: { barbers: [{ id: "a", name: "Andrés Beltrán", workingHours: Array.from({ length: 7 }, () => [{ start: "09:00", end: "18:00" }]) }] } }, day: { appointments: [], blocks: [] }, can: { ownBarberId: "a" }, error: null, refetch: jest.fn() }),
}));

async function openTimes(label: string): Promise<string[]> {
  await fireEvent.press(screen.getByLabelText(new RegExp(`^${label}`)));
  return mockSelection.last!.options.map(({ value }) => value);
}
const startAt = async (time: string) => {
  await openTimes("Hora de inicio");
  await act(async () => mockSelection.last!.onValueChange(time));
};

beforeEach(() => {
  mockCreate.mockClear();
  mockUpdate.mockClear();
  mockRange = [];
});
const choose = async (field: string, value: string) => {
  await openTimes(field);
  await act(async () => mockSelection.last!.onValueChange(value));
};
const appointment = (date: string) => ({ id: date, barberId: "a", start: `${date}T13:00:00`, durationMin: 30, status: "scheduled", serviceIds: [], payment: null });
const LUNCH: TimeBlock = { id: "blk_1", barberId: "a", category: "lunch", repeat: "weekly", startDate: "2026-12-23", endDate: "2027-12-23", startTime: "13:00", endTime: "14:00", description: null } as TimeBlock;

test("en uno que se repite, las citas de debajo se avisan sin impedirlo", async () => {
  // El 24 es jueves: un bloqueo de los miércoles no lo toca.
  mockRange = [appointment("2026-12-24"), appointment("2026-12-30")];
  await renderVaho(<BlockSheet date={LUNCH.startDate} block={LUNCH} />);
  expect(screen.getByText(/^Hay 1 cita debajo/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText(/^Bloquear toda su jornada/));
  await fireEvent.press(screen.getByText("Guardar cambios"));
  expect(mockUpdate).toHaveBeenCalledWith({ id: "blk_1", input: expect.objectContaining({ startTime: "09:00", endTime: "18:00" }) });
});

test("uno de un solo día no se crea encima de una cita", async () => {
  mockRange = [appointment("2026-12-23")];
  await renderVaho(<BlockSheet date="2026-12-23" />);
  await fireEvent.press(screen.getByText(/^Bloquear toda su jornada/));
  expect(screen.getByText(/Muévela antes de bloquear/)).toBeOnTheScreen();
  await fireEvent.press(screen.getAllByText("Crear bloqueo").at(-1)!);
  expect(mockCreate).not.toHaveBeenCalled();
});

test("editar trae lo que había y guarda solo si algo cambió", async () => {
  await renderVaho(<BlockSheet date={LUNCH.startDate} block={LUNCH} />);
  await fireEvent.press(screen.getByText("Guardar cambios"));
  expect(mockUpdate).not.toHaveBeenCalled();
  await choose("Hora de fin", "14:30");
  await fireEvent.press(screen.getByText("Guardar cambios"));
  expect(mockUpdate).toHaveBeenCalledWith({ id: "blk_1", input: expect.objectContaining({ repeat: "weekly", startTime: "13:00", endTime: "14:30", endDate: "2027-12-23" }) });
});

test("la hora de fin empieza 15 minutos después de la de inicio", async () => {
  await renderVaho(<BlockSheet date="2026-12-23" />);
  await startAt("13:00");
  expect((await openTimes("Hora de fin")).slice(0, 2)).toEqual(["13:15", "13:30"]);
});

test("con el inicio en el último cuarto del día queda una sola hora de fin", async () => {
  await renderVaho(<BlockSheet date="2026-12-23" />);
  await startAt("23:45");
  expect(await openTimes("Hora de fin")).toEqual(["23:59"]);
});
