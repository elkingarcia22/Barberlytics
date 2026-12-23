import { act, fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { BlockSheet } from "./BlockSheet";

type Selection = { options: readonly { value: string }[]; onChange: (value: string) => void };
const mockSelection: { last?: Selection } = {};
jest.mock("~/vaho/selection/selectionStore", () => ({
  ...jest.requireActual("~/vaho/selection/selectionStore"),
  openSelection: (config: Selection) => {
    mockSelection.last = config;
  },
}));
jest.mock("~/data/calendar", () => ({ ...jest.requireActual("~/data/calendar"), useCreateBlock: () => ({ mutateAsync: jest.fn(), isPending: false }) }));
jest.mock("./useAgendaDay", () => ({
  useAgendaDay: () => ({ ctx: { catalog: { barbers: [{ id: "a", name: "Andrés Beltrán" }] } }, day: { appointments: [], blocks: [] }, can: { ownBarberId: "a" }, error: null, refetch: jest.fn() }),
}));

async function openTimes(label: string): Promise<string[]> {
  await fireEvent.press(screen.getByLabelText(new RegExp(`^${label}`)));
  return mockSelection.last!.options.map(({ value }) => value);
}
const startAt = async (time: string) => {
  await openTimes("Hora de inicio");
  await act(async () => mockSelection.last!.onChange(time));
};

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
