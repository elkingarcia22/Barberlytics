import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";

import { DEFAULT_FOLLOW_UP_RULES } from "@/features/customers/engine/index";
import type { FollowUpsResponse, QueueItem } from "@/features/customers2/followUpTypes";
import { renderVaho } from "~/test/render";

import { ContactSheet } from "./ContactSheet";
import { previewOf, taskWhy } from "./followUpText";
import { FollowUpGate } from "./FollowUpGate";
import { FollowUpScreen } from "./FollowUpScreen";
import { QueueList } from "./QueueList";
import { ReviewMessagesSheet } from "./ReviewMessagesSheet";

let mockRole = "owner";
let mockOnline: boolean | null = true;
const mockQueue: { data?: FollowUpsResponse; error?: Error | null; isPending: boolean } = { isPending: false };
const mockSend = jest.fn(async (items: readonly { clientId: string; body: string }[]) => ({ sent: items.length, skipped: [] }));
const mockLog = jest.fn(async (_input: unknown) => undefined);
const mockConfirm = jest.fn(async (_request: { title: string; message?: string }) => true);

jest.mock("~/data/followUps", () => ({
  FollowUpScopeContext: jest.requireActual("react").createContext("recovery"),
  useFollowUpsOnFocus: () => undefined,
  useFollowUps: () => ({ refetch: jest.fn(), dataUpdatedAt: 0, error: null, ...mockQueue }),
  useFollowUpResults: () => ({ data: undefined }),
  useGiftNames: () => ({ data: new Map() }),
  useSendFollowUps: () => ({ mutateAsync: mockSend, isPending: false }),
  useLogContact: () => ({ mutateAsync: mockLog, isPending: false }),
}));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { useSession: () => ({ status: "authenticated", access: buildAccess({ role: mockRole }), branch: { id: "ma", name: "Centro", currency: "USD" }, tabs: [] }) };
});
jest.mock("~/vaho/device/network", () => ({ ...jest.requireActual("~/vaho/device/network"), useOnline: () => mockOnline }));
jest.mock("~/vaho/overlays", () => ({ ...jest.requireActual("~/vaho/overlays"), confirm: (request: { title: string }) => mockConfirm(request) }));

const item = (name: string, patch: Partial<QueueItem> = {}): QueueItem => ({
  clientId: name.toLowerCase(),
  name,
  phone: "+573000000000",
  avatarUrl: null,
  branchId: "ma",
  stage: "repeat",
  reason: "late",
  channel: "message",
  assignee: { kind: "desk", barberId: null },
  lastVisitAt: "2026-11-01T10:00:00",
  expectedAt: null,
  rhythmDays: 21,
  completedVisits: 4,
  attempts: 0,
  misses: 0,
  ticket: null,
  offer: null,
  consent: true,
  milestoneMonths: null,
  expiring: null,
  pausedUntil: null,
  task: "write",
  contactedAt: null,
  response: null,
  note: null,
  complaint: null,
  ...patch,
});

const response = (items: QueueItem[], patch: Partial<FollowUpsResponse> = {}): FollowUpsResponse => ({
  items,
  leftOut: [],
  rules: DEFAULT_FOLLOW_UP_RULES,
  shopName: "Barbería Demo",
  barbers: [],
  lastBatch: null,
  window: { allowed: true, nextAt: "2026-12-26T09:00:00", timeZone: "America/New_York" },
  canApprove: true,
  autoToday: 0,
  ...patch,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockRole = "owner";
  mockOnline = true;
  mockQueue.data = response([item("Ana Ruiz"), item("Beto Paz"), item("Caro Gil", { task: "call", consent: false })]);
  mockQueue.error = null;
  jest.spyOn(router, "canGoBack").mockReturnValue(true);
  jest.spyOn(router, "back").mockImplementation(() => undefined);
});

test("los mensajes van en su tarjeta y la lista solo lleva lo que hace una persona", async () => {
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  await renderVaho(<QueueList tabs={null} />);
  expect(screen.getByText("2 mensajes por aprobar")).toBeTruthy();
  expect(screen.queryByText("Ana Ruiz")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Revisar y enviar" }));
  expect(push).toHaveBeenCalledWith({ pathname: "/seguimiento/mensajes", params: {} });
});

test("sin conexión no se abre el envío", async () => {
  mockOnline = false;
  await renderVaho(<QueueList tabs={null} />);
  expect(screen.queryByRole("button", { name: "Revisar y enviar" })).toBeNull();
  expect(screen.getByRole("button", { name: "Sin conexión" })).toBeDisabled();
});

test.each(["recepcion", "barbero-comision", "barbero-renta"])("%s no aprueba mensajes, ni con el enlace", async (role) => {
  mockRole = role;
  await renderVaho(<QueueList tabs={null} />);
  expect(screen.queryByText("2 mensajes por aprobar")).toBeNull();
  await renderVaho(
    <FollowUpGate toWrite>
      <ReviewMessagesSheet />
    </FollowUpGate>,
  );
  expect(screen.getByText("No tienes acceso")).toBeTruthy();
});

test("sin nada por hacer lo dice, y si falla ofrece reintentar", async () => {
  mockQueue.data = response([]);
  const empty = await renderVaho(<QueueList tabs={null} />);
  expect(screen.queryByRole("button", { name: "Revisar y enviar" })).toBeNull();
  await empty.unmount();
  mockQueue.data = undefined;
  mockQueue.error = new Error("500");
  await renderVaho(<QueueList tabs={null} />);
  expect(screen.getByRole("button", { name: "Intentar de nuevo" })).toBeTruthy();
});

test("se envía lo elegido, después de confirmar; si se dice que no, no sale nada", async () => {
  await renderVaho(<ReviewMessagesSheet />);
  mockConfirm.mockResolvedValueOnce(false);
  await fireEvent.press(screen.getByRole("button", { name: "Enviar 2 mensajes" }));
  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
  expect(mockSend).not.toHaveBeenCalled();

  await fireEvent.press(screen.getAllByRole("checkbox")[0]!);
  await fireEvent.press(screen.getByRole("button", { name: "Enviar 1 mensaje" }));
  await waitFor(() => expect(mockSend).toHaveBeenCalledTimes(1));
  expect(mockSend.mock.calls[0]![0]).toEqual([{ clientId: "beto paz", body: expect.stringContaining("Beto") }]);
});

test("fuera del horario permitido, la confirmación dice cuándo salen", async () => {
  mockQueue.data = response([item("Ana Ruiz")], { window: { allowed: false, nextAt: "2026-12-26T09:00:00", timeZone: "America/New_York" } });
  await renderVaho(<ReviewMessagesSheet />);
  await fireEvent.press(screen.getByRole("button", { name: "Enviar 1 mensaje" }));
  await waitFor(() => expect(mockConfirm).toHaveBeenCalled());
  expect(mockConfirm.mock.calls[0]![0].message).toMatch(/a partir del .*26 dic/);
});

test("la llamada se anota con lo que dijo", async () => {
  await renderVaho(<ContactSheet id="caro gil" channel="call" />);
  expect(screen.getByRole("button", { name: "Anotar" })).toBeDisabled();
  await fireEvent.press(screen.getByRole("radio", { name: /^Más adelante/ }));
  await fireEvent.changeText(screen.getByTestId("seguimiento-nota"), "En enero");
  await fireEvent.press(screen.getByRole("button", { name: "Anotar" }));
  await waitFor(() => expect(mockLog).toHaveBeenCalledWith({ clientId: "caro gil", outcome: "later", channel: "call", note: "En enero" }));
});

test("el porqué y el mensaje salen con sus datos puestos", () => {
  expect(taskWhy(item("Ana Ruiz", { task: "reschedule", response: "later", note: "Prefiere la tarde" }))).toBe("Prefiere la tarde");
  const queue = response([]);
  const text = previewOf(queue, item("Ana Ruiz", { offer: { start: "2026-12-26T10:00:00", barberId: "x", branchId: "ma" } }), new Map(), String);
  expect(text).toContain("Ana");
  expect(text).toContain("26 de diciembre");
  expect(text).not.toMatch(/[{}]/);
});

test("Momentos es la misma pantalla: su título, y sus hojas siguen en su ámbito", async () => {
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  await renderVaho(<FollowUpScreen scope="moments" title="Momentos" />);
  await fireEvent.press(screen.getByRole("button", { name: "Revisar y enviar" }));
  expect(push).toHaveBeenCalledWith({ pathname: "/seguimiento/mensajes", params: { ambito: "momentos" } });
});

test.each(["recepcion", "barbero-comision", "barbero-renta"])("%s no ve los momentos, ni con el enlace", async (role) => {
  mockRole = role;
  await renderVaho(<FollowUpScreen scope="moments" title="Momentos" />);
  expect(screen.queryByRole("radio", { name: /^Llamar/ })).toBeNull();
  await renderVaho(
    <FollowUpGate ambito="momentos">
      <ContactSheet id="caro gil" channel="call" />
    </FollowUpGate>,
  );
  expect(screen.getByText("No tienes acceso")).toBeTruthy();
});
