import { screen } from "@testing-library/react-native";

import type { Absence } from "@/features/team/absenceTypes";
import { renderVaho } from "~/test/render";

import { DayPanelScreen } from "./DayPanelScreen";

const DATE = "2026-12-23";
let mockOwn: string | null = null;
const absence = (id: string, memberId: string, memberName: string) => ({ id, memberId, memberName, kind: "vacation", status: "approved", startDate: DATE, endDate: DATE, affected: [], requestedAt: `${DATE}T08:00:00` }) as unknown as Absence;
const mockAbsences = [absence("1", "a", "Andrés Gómez"), absence("2", "b", "Bruno Díaz")];

jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), useLocalSearchParams: () => ({ fecha: "2026-12-23" }) }));
jest.mock("~/vaho/navigation", () => {
  const { Text } = jest.requireActual("react-native");
  return { ...jest.requireActual("~/vaho/navigation"), ModuleScreen: ({ tabs }: { tabs: { id: string; label: string; count?: number }[] }) => tabs.map(({ id, label, count }) => <Text key={id}>{`${label} ${count}`}</Text>) };
});
jest.mock("~/session/SessionProvider", () => ({ useSession: () => ({ status: "authenticated", access: {}, branch: { id: "ma" }, tabs: [] }) }));
jest.mock("~/data/agendaViews", () => ({ useAbsences: () => ({ data: mockAbsences, refetch: jest.fn() }), useDayRhythm: () => ({ data: undefined }) }));
jest.mock("./useAgendaDay", () => ({
  useAgendaDay: () => ({
    date: new Date(2026, 11, 23),
    now: new Date(2026, 11, 23, 10),
    can: { ownBarberId: mockOwn },
    ctx: { t: (key: string) => key, formatMoney: String, catalog: { barbers: [], clients: [], services: [], products: [] }, access: { ownBarberId: mockOwn } },
    day: { date: "2026-12-23", appointments: [], blocks: [] },
    error: null,
    refetch: jest.fn(),
  }),
}));

test.each([
  ["quien organiza al equipo ve todas las ausencias del día", null, "2"],
  ["un barbero solo cuenta la suya, aunque lleguen las de otros", "a", "1"],
])("%s", async (_name, own, count) => {
  mockOwn = own;
  await renderVaho(<DayPanelScreen />);
  expect(screen.getByText(`Fuera ${count}`)).toBeTruthy();
});
