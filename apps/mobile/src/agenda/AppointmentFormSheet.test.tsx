import { screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { CreateAppointmentSheet } from "./AppointmentFormSheet";

const mockCatalog = { barbers: [{ id: "a", name: "Andrés Beltrán", workingHours: Array.from({ length: 7 }, () => [{ start: "09:00", end: "18:00" }]) }], clients: [], services: [] };
const mockMutation = () => ({ mutateAsync: jest.fn(), isPending: false });
jest.mock("~/data/calendar", () => ({ ...jest.requireActual("~/data/calendar"), useCreateAppointment: () => mockMutation(), useUpdateAppointment: () => mockMutation(), useAgendaResources: () => ({ data: [] }) }));
jest.mock("./useAgendaDay", () => ({
  useAgendaDay: () => ({ ctx: { catalog: mockCatalog, formatMoney: String }, day: { appointments: [], blocks: [] }, can: { canCreateBlock: true }, date: new Date("2026-12-30T00:00"), now: new Date("2026-12-30T08:00"), error: null, refetch: jest.fn() }),
}));
jest.mock("./WhenPicker", () => ({ ...jest.requireActual("./WhenPicker"), WhenPicker: () => null, checkWhen: () => ({ isFree: true, reason: null }) }));
// El de iOS y Android es del sistema y en las pruebas no pinta sus textos: si vuelve a salir aquí, se nota.
const mockSegments = jest.fn(() => null);
jest.mock("~/vaho/selection", () => ({ ...jest.requireActual("~/vaho/selection"), SegmentedControl: () => mockSegments() }));

test("desde un hueco se crea una cita con su barbero, sin elegir entre cita y bloqueo", async () => {
  await renderVaho(<CreateAppointmentSheet start={{ date: "2026-12-30", time: "15:00", barberId: "a" }} />);
  expect(await screen.findByText("Andrés Beltrán")).toBeOnTheScreen();
  expect(screen.getByTestId("cita-nota")).toBeOnTheScreen();
  expect(mockSegments).not.toHaveBeenCalled();
});
