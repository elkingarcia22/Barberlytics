import { fireEvent, screen, waitFor } from "@testing-library/react-native";

import { ApiError } from "@/lib/api/errors";
import { renderVaho } from "~/test/render";

import { CampaignsScreen } from "./CampaignsScreen";
import { excludedLines, phaseDetail } from "./campaignText";
import { NewCampaignSheet } from "./NewCampaignSheet";
import { scheduleOf } from "./SendStep";

let mockRole = "owner";
const NONE = { noConsent: 0, noPhone: 0, promoCap: 0, blocked: 0, complaint: 0, followUp: 0 };
const mockPreview = { audience: 2, eligible: 2, excluded: NONE, cost: { amount: 0.05, currency: "USD" }, sample: null, names: [], firstSendAt: null };
const mockCreate = jest.fn(async (input: { name: string }) => ({ name: input.name, recipients: 2 }));
const mockConfirm = jest.fn(async () => true);

const mockRow = (id: string) => ({ id, name: id, phone: "+573000000000", email: "", avatarUrl: null, state: { condition: null, nextAppointment: null, lastVisitAt: null, completedVisits: 0, relationship: { kind: "shop", barberId: null } } });
jest.mock("~/data/customers", () => ({ useCustomers: () => ({ data: { items: [mockRow("Ana"), mockRow("Beto"), mockRow("Caro")], barbers: [] }, error: null }) }));
jest.mock("~/data/campaigns", () => ({
  useCampaigns: () => ({ data: { items: [] }, error: null, isPending: false, refetch: jest.fn(), dataUpdatedAt: 0 }),
  useCampaignDetail: (id: string) => ({
    data: id ? { people: [{ clientId: "Ana", message: "sent", bookedAt: null }, { clientId: "Beto", message: "sent", bookedAt: null }, { clientId: "Caro", message: "sent", bookedAt: "2026-12-20" }] } : undefined,
  }),
  useCampaignPreview: () => ({ data: mockPreview, error: null, isFetching: false, refetch: jest.fn() }),
  useCreateCampaign: () => ({ mutateAsync: mockCreate, isPending: false }),
  useCustomerGroups: () => ({ data: { items: [] } }),
  useCouponCodes: () => ({ data: [] }),
}));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { useSession: () => ({ status: "authenticated", access: buildAccess({ role: mockRole }), branch: { id: "ma", name: "Centro" }, tabs: [] }) };
});
jest.mock("~/vaho/overlays", () => ({ ...jest.requireActual("~/vaho/overlays"), confirm: () => mockConfirm() }));

// El selector del sistema no existe en las pruebas: un botón que elige mañana.
jest.mock("~/vaho/date", () => {
  const { Text } = jest.requireActual("react-native");
  const tomorrow = () => new Date(Date.now() + 86_400_000);
  return {
    ...jest.requireActual("~/vaho/date"),
    DatePicker: ({ onValueChange, error }: { onValueChange: (day: Date) => void; error?: string }) => (
      <>
        <Text accessibilityRole="button" onPress={() => onValueChange(tomorrow())}>
          Elegir mañana
        </Text>
        <Text>{error}</Text>
      </>
    ),
  };
});

// El segmentado es el de cada teléfono: aquí, un botón por opción.
jest.mock("~/vaho/selection", () => {
  const { Text } = jest.requireActual("react-native");
  return {
    ...jest.requireActual("~/vaho/selection"),
    SegmentedControl: ({ options, onValueChange }: { options: { value: string; label: string }[]; onValueChange: (value: string) => void }) =>
      options.map(({ value, label }) => (
        <Text key={value} accessibilityRole="button" onPress={() => onValueChange(value)}>
          {label}
        </Text>
      )),
  };
});

beforeEach(() => {
  jest.clearAllMocks();
  mockRole = "owner";
});

const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));

test("sin campañas invita a crear la primera; quien no ve las cifras no entra", async () => {
  const first = await renderVaho(<CampaignsScreen />);
  expect(screen.getByText("Aún no hay campañas")).toBeTruthy();
  await first.unmount();
  mockRole = "recepcion";
  await renderVaho(<CampaignsScreen />);
  expect(screen.queryByText("Aún no hay campañas")).toBeNull();
});

test("repetir llega con quienes no reservaron, y se manda tras confirmar", async () => {
  await renderVaho(<NewCampaignSheet from="cmp-1" />);
  await press("Siguiente (2)");
  await fireEvent.changeText(screen.getByTestId("campana-nombre"), "Enero");
  await press("Siguiente: el envío");
  mockConfirm.mockResolvedValueOnce(false);
  await press("Mandar a 2");
  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
  expect(mockCreate).not.toHaveBeenCalled();
  await press("Mandar a 2");
  await waitFor(() => expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ name: "Enero", clientIds: ["Ana", "Beto"], scheduleAt: null, includeFollowUp: false })));
});

test("si el servidor rechaza el nombre, se vuelve al mensaje con el motivo", async () => {
  mockCreate.mockRejectedValueOnce(new ApiError({ status: 422, code: "validation", message: "Revisa", details: { fields: { name: ["Ya hay una con ese nombre"] } } }));
  await renderVaho(<NewCampaignSheet from="cmp-1" />);
  await press("Siguiente (2)");
  await press("Siguiente: el envío");
  await press("Mandar a 2");
  await waitFor(() => expect(screen.getByTestId("campana-nombre").props.accessibilityHint).toBe("Ya hay una con ese nombre"));
});

test("una hora que pasa con la hoja abierta no se manda, tampoco si pasa mientras se confirma", async () => {
  await renderVaho(<NewCampaignSheet from="cmp-1" />);
  await press("Siguiente (2)");
  await press("Siguiente: el envío");
  await press("Programar");
  await press("Elegir mañana");
  const clock = jest.spyOn(Date, "now");
  mockConfirm.mockImplementationOnce(async () => {
    clock.mockReturnValue(new Date(2100, 0, 1).getTime());
    return true;
  });
  await press("Mandar a 2");
  await waitFor(() => expect(screen.getByText("Esa hora ya pasó: elige una más tarde.", { includeHiddenElements: true })).toBeTruthy());
  expect(mockConfirm).toHaveBeenCalledTimes(1);
  await press("Mandar a 2");
  expect(mockConfirm).toHaveBeenCalledTimes(1);
  expect(mockCreate).not.toHaveBeenCalled();
  clock.mockRestore();
});

test("los textos y la hora programada", () => {
  expect(phaseDetail({ phase: "running", sendAt: "2026-12-20T10:00:00", windowDay: 5 })).toBe("Día 5 de 14");
  expect(excludedLines({ ...NONE, blocked: 2 })).toEqual([{ id: "blocked", label: "Bloqueados", count: 2 }]);
  expect(scheduleOf({ when: "later", day: null, time: "10:00" })).toBeNull();
  expect(scheduleOf({ when: "later", day: new Date(2027, 0, 5), time: "18:30" })).toEqual(new Date(2027, 0, 5, 18, 30));
});
