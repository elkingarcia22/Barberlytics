import { act, renderHook, waitFor } from "@testing-library/react-native";

import type { CalendarAccess } from "@/features/calendar/calendarAccess";
import type { ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment, CalendarCatalog } from "@/features/calendar/types";
import { t } from "~/i18n";

import { useAppointmentFooter } from "./useAppointmentFooter";

interface Selection {
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}
type Notice = [string, { action: { onClick: () => void } }];

const mockUpdate = jest.fn();
const mockOpen = jest.fn();
const mockNotice = jest.fn();
const mockShow = jest.fn();
const mockError = jest.fn();
let mockOnline = true;
jest.mock("~/data/calendar", () => ({ ...jest.requireActual("~/data/calendar"), useUpdateAppointment: () => ({ mutateAsync: mockUpdate, isPending: false }) }));
jest.mock("~/vaho/selection", () => ({ ...jest.requireActual("~/vaho/selection"), openSelection: (request: Selection) => mockOpen(request) }));
jest.mock("~/vaho/overlays", () => ({ ...jest.requireActual("~/vaho/overlays"), useActionSheet: () => ({ show: mockShow }) }));
jest.mock("~/vaho/feedback", () => ({ ...jest.requireActual("~/vaho/feedback"), toastError: (error: unknown) => mockError(error) }));
jest.mock("~/vaho/device/network", () => ({ ...jest.requireActual("~/vaho/device/network"), useOnline: () => mockOnline }));
jest.mock("./agendaNotice", () => ({ agendaNotice: (...args: unknown[]) => mockNotice(...args) }));

const catalog = { barbers: [{ id: "a", name: "Ana" }], clients: [{ id: "c", name: "Mateo Ruiz", type: "frequent" }], services: [{ id: "s", name: "Corte", price: 100, durationMin: 30, taxRate: 0 }], products: [] } as unknown as CalendarCatalog;
const ctx: ModelContext = { t, intl: "es-CO", formatMoney: String, catalog, now: new Date(2026, 11, 23, 8), access: { ownBarberId: null, canViewAppointments: true, canCreateAppointments: true, canEditAppointments: true, canForce: true, canContact: true } as CalendarAccess };
const appt = (id: string, time: string, over: Partial<Appointment> = {}) =>
  ({ id, clientId: "c", barberId: "a", serviceIds: ["s"], products: [], start: `2026-12-23T${time}:00`, durationMin: 30, status: "scheduled", confirmation: "pending", history: [], payment: null, linkId: null, walkIn: false, ...over }) as unknown as Appointment;

async function actionsOf(appointment: Appointment, day: readonly Appointment[]) {
  const { result } = await renderHook(() => useAppointmentFooter(appointment, ctx, day));
  return (id: string) => result.current.actions.find((action) => action.id === id);
}
const patches = () => mockUpdate.mock.calls.map(([{ id, patch }]) => [id, patch.linkId]);

beforeEach(() => {
  jest.clearAllMocks();
  mockUpdate.mockResolvedValue({});
  mockOnline = true;
});

test("enlazar ofrece las otras del día, las deja juntas y se deshace", async () => {
  const [one, two] = [appt("1", "10:00"), appt("2", "11:00")];
  const action = await actionsOf(one, [one, two, appt("3", "12:00", { status: "cancelled" })]);
  await act(async () => action("link")?.onSelect?.());
  const [{ options, onValueChange }] = mockOpen.mock.calls[0] as [Selection];
  expect(options.map(({ value }) => value)).toEqual(["2"]);
  expect(options[0].label).toMatch(/11:00.*Mateo Ruiz/);
  await act(async () => onValueChange("2"));
  await waitFor(() => expect(mockNotice).toHaveBeenCalledTimes(1));
  expect(patches()).toEqual([["1", "lnk_1"], ["2", "lnk_1"]]);
  mockUpdate.mockClear();
  await act(async () => (mockNotice.mock.calls[0] as Notice)[1].action.onClick());
  await waitFor(() => expect(patches()).toEqual([["1", null], ["2", null]]));
});

test("si una falla no queda un grupo a medias: la otra vuelve y se avisa", async () => {
  const [one, two] = [appt("1", "10:00"), appt("2", "11:00")];
  const failure = new Error("sin servidor");
  mockUpdate.mockImplementation(({ id }: { id: string }) => (id === "2" ? Promise.reject(failure) : Promise.resolve({})));
  const action = await actionsOf(one, [one, two]);
  await act(async () => action("link")?.onSelect?.());
  await act(async () => (mockOpen.mock.calls[0] as [Selection])[0].onValueChange("2"));
  await waitFor(() => expect(mockError).toHaveBeenCalledWith(failure));
  expect(patches()).toEqual([["1", "lnk_1"], ["2", "lnk_1"], ["1", null]]);
  expect(mockNotice).not.toHaveBeenCalled();
});

test("separar solo sale si va enlazada; de dos, las dos quedan sueltas", async () => {
  const [one, two] = [appt("1", "10:00", { linkId: "x" }), appt("2", "11:00", { linkId: "x" })];
  const action = await actionsOf(one, [one, two]);
  expect(action("link")).toBeUndefined();
  await act(async () => action("unlink")?.onSelect?.());
  await waitFor(() => expect(patches()).toEqual([["1", null], ["2", null]]));
  expect((await actionsOf(appt("3", "12:00"), [one, two]))("unlink")).toBeUndefined();
});

test("una cobrada no se enlaza, y sin conexión no se puede", async () => {
  const [one, two] = [appt("1", "10:00"), appt("2", "11:00")];
  const paid = { ...one, status: "paid" } as Appointment;
  expect((await actionsOf(paid, [paid, two]))("link")).toBeUndefined();
  mockOnline = false;
  expect((await actionsOf(one, [one, two]))("link")?.disabled).toBe(true);
});

test("cancelar una cita con un pago por adelantado pregunta si se devuelve", async () => {
  const paid = appt("1", "10:00", { online: { reservation: "BRB-1", method: "card", paid: 10, tip: 0, discount: 0 } });
  const withMoney = { ...ctx, access: { ...ctx.access, canDecidePrepaid: true } as CalendarAccess };
  const { result } = await renderHook(() => useAppointmentFooter(paid, withMoney, [paid]));
  await act(async () => result.current.actions.find(({ id }) => id === "cancel")?.onSelect?.());
  const [{ options }] = mockShow.mock.calls[0] as [{ options: { label: string; onPress: () => void }[] }];
  expect(options.map(({ label }) => label)).toEqual([t("calendar.prepaid.cancelRefund"), t("calendar.prepaid.cancelKeep")]);
  await act(async () => options[0].onPress());
  expect(mockUpdate).toHaveBeenCalledWith({ id: "1", patch: { status: "cancelled", prepaid: "refund" } });
});
