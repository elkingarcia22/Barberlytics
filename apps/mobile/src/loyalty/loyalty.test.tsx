import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchSummary } from "@/features/customers2/touches";
import { dayKeyOf, NO_SUMMARY_FILTERS } from "@/features/loyalty/summary/summaryFilters";
import { renderVaho } from "~/test/render";

import { NO_ANSWER_FILTERS, type AnswerFilters } from "./answerFilters";
import { AttendSheet } from "./AttendSheet";
import { ClientSatisfactionScreen } from "./ClientSatisfactionScreen";
import { LoyaltyMetrics } from "./LoyaltyMetrics";
import { LoyaltyScreen } from "./LoyaltyScreen";
import { draftFor } from "./loyaltyText";
import { SatisfactionList } from "./SatisfactionList";

const response = (over: Partial<SatisfactionResponse>): SatisfactionResponse => ({
  id: "r1", clientId: "c1", clientName: "Nicolás López", avatarUrl: null, phone: "+57 300 123 4567", visitAt: "2026-12-20T10:00:00", answeredAt: "2026-12-20T13:00:00", barberId: "b1", barberName: "Andrés Gil", branchId: "ma", service: "Fade", total: 40,
  rating: 2, nps: 3, comment: "Esperé mucho", themes: [{ id: "wait", tone: "bad" }], channel: "whatsapp", publicReview: false, recovery: { status: "open", note: null, by: null, at: null }, ...over,
});
const BAD = response({});
const GOOD = response({ id: "r2", clientId: "c2", clientName: "Óscar Silva", rating: 5, nps: 10, comment: "Excelente", themes: [{ id: "result", tone: "good" }], recovery: null });
const TOUCHES = { days: 365, kinds: [], stages: [], monthly: [], responds: 0, ignores: 0, people: [] } as unknown as TouchSummary;

let mockRole = "owner";
let mockPreviewing = false;
let mockItems: SatisfactionResponse[] = [];
const mockMark = jest.fn(async (_input: object) => ({}));
const mockTouches = jest.fn();
jest.mock("~/data/loyalty", () => ({
  useSatisfaction: () => ({ data: { sample: false, items: mockItems, sent: [] }, error: null, isPending: false, dataUpdatedAt: 0, refetch: jest.fn() }),
  useRespondHours: () => 48,
  useMarkRecovery: () => ({ mutateAsync: mockMark, isPending: false }),
  useTouchSummary: (filters: object) => {
    mockTouches(filters);
    return { data: TOUCHES, error: null, refetch: jest.fn() };
  },
  useMomentsImpact: () => ({ data: { items: [] }, error: null, refetch: jest.fn() }),
}));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { useSession: () => ({ status: "authenticated", scopeKey: "x", user: { name: "Carolina Pérez" }, branch: { id: "ma", currency: "USD" }, access: { ...buildAccess({ role: mockRole }), previewing: mockPreviewing } }) };
});

beforeEach(() => {
  mockRole = "owner";
  mockPreviewing = false;
  mockItems = [BAD, GOOD];
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "c1" });
});

test.each(["recepcion", "barbero-comision", "barbero-renta"])("%s no ve Fidelización", async (role) => {
  mockRole = role;
  await renderVaho(<LoyaltyScreen />);
  expect(screen.getByText("Fidelización la ven el dueño y el administrador.")).toBeTruthy();
});

test("en la ficha, lo pendiente se atiende desde su propia tarjeta", async () => {
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  await renderVaho(<ClientSatisfactionScreen />);
  expect(screen.getByText("«Esperé mucho»")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Atender" }));
  expect(push).toHaveBeenCalledWith({ pathname: "/queja/[id]", params: { id: "r1" } });
});

test("mirando como otra persona no hay nada que atender", async () => {
  mockPreviewing = true;
  await renderVaho(<ClientSatisfactionScreen />);
  expect(screen.queryByRole("button", { name: "Atender" })).toBeNull();
});

test("la disculpa va escrita con su nombre, quien firma y lo que le molestó", () => {
  const text = draftFor(BAD, "Carolina");
  expect(text).toMatch(/^Hola Nicolás, soy Carolina/);
  expect(text).toContain("la espera");
});

test("atender: el mensaje se abre escrito en WhatsApp y se guarda con su nota", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "r1" });
  await renderVaho(<AttendSheet />);
  await fireEvent.press(screen.getByRole("button", { name: "Abrir en WhatsApp" }));
  expect(open).toHaveBeenCalledWith(expect.stringMatching(/^https:\/\/wa\.me\/573001234567\?text=Hola%20Nicol/));
  await fireEvent.changeText(screen.getByTestId("queja-nota"), "Le ofrecí un arreglo");
  await fireEvent.press(screen.getByRole("button", { name: "Ya lo contacté" }));
  await waitFor(() => expect(mockMark).toHaveBeenCalledWith({ id: "r1", status: "contacted", note: "Le ofrecí un arreglo" }));
});

test("una ya contactada se da por resuelta; una resuelta no se atiende", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "r1" });
  mockItems = [response({ recovery: { status: "contacted", note: null, by: "Carolina", at: "2026-12-21T10:00:00" } })];
  await renderVaho(<AttendSheet />);
  expect(screen.queryByTestId("queja-mensaje")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Dar por resuelto" }));
  await waitFor(() => expect(mockMark).toHaveBeenCalledWith(expect.objectContaining({ status: "resolved" })));
});

test("sin respuestas se dice de dónde van a salir", async () => {
  mockItems = [];
  await renderVaho(<LoyaltyMetrics tabs={null} filters={NO_SUMMARY_FILTERS} onFilters={() => undefined} />);
  expect(screen.getByText("Todavía no hay respuestas")).toBeTruthy();
});

test("un filtro puesto recorta la lista, se ve y se quita de un toque", async () => {
  const onFilters = jest.fn();
  await renderVaho(<SatisfactionList tabs={null} filters={{ ...NO_SUMMARY_FILTERS, sentiment: "positive" }} onFilters={onFilters} answers={{ value: NO_ANSWER_FILTERS, onChange: () => undefined }} />);
  expect(screen.getByText("Óscar Silva")).toBeTruthy();
  expect(screen.queryByText("Nicolás López")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: /^Quitar / }));
  expect(onFilters).toHaveBeenCalledWith(NO_SUMMARY_FILTERS);
});

test("un periodo sin respuestas lo dice y deja quitar los filtros", async () => {
  const onFilters = jest.fn();
  await renderVaho(<SatisfactionList tabs={null} filters={{ ...NO_SUMMARY_FILTERS, from: "2025-01-01", to: "2025-01-31" }} onFilters={onFilters} answers={{ value: NO_ANSWER_FILTERS, onChange: () => undefined }} />);
  await fireEvent.press(screen.getByText("Quitar filtros"));
  expect(onFilters).toHaveBeenCalledWith(NO_SUMMARY_FILTERS);
});

test("lo que trajeron los mensajes se pide con los mismos filtros", async () => {
  const from = dayKeyOf(new Date());
  await renderVaho(<LoyaltyMetrics tabs={null} filters={{ ...NO_SUMMARY_FILTERS, from, barberId: "b1", services: ["Fade"] }} onFilters={() => undefined} />);
  expect(mockTouches).toHaveBeenCalledWith({ from, to: null, barberId: "b1", services: ["Fade"] });
});

test.each<[string, Partial<AnswerFilters>, string]>([
  ["lo que menciona", { theme: "wait" }, "Nicolás López"],
  ["por dónde contestó", { channel: "email" }, "Óscar Silva"],
  ["la etapa del cliente", { stage: "vip" }, "Óscar Silva"],
  ["cómo va su ritmo", { condition: "slipping" }, "Nicolás López"],
  ["si dejó su reseña en Google", { google: true }, "Óscar Silva"],
])("se filtra por %s, y su ficha lo quita", async (_name, over, shown) => {
  mockItems = [response({ client: { stage: "new", condition: "slipping" } }), { ...GOOD, channel: "email", publicReview: true, client: { stage: "vip", condition: "onRhythm" } }];
  const onChange = jest.fn();
  await renderVaho(<SatisfactionList tabs={null} filters={NO_SUMMARY_FILTERS} onFilters={() => undefined} answers={{ value: { ...NO_ANSWER_FILTERS, ...over }, onChange }} />);
  expect(["Nicolás López", "Óscar Silva"].filter((name) => screen.queryByText(name))).toEqual([shown]);
  await fireEvent.press(screen.getByRole("button", { name: /^Quitar / }));
  expect(onChange).toHaveBeenCalledWith(NO_ANSWER_FILTERS);
});

test("si nadie cumple, «Quitar filtros» quita los dos grupos a la vez", async () => {
  const [onFilters, onChange] = [jest.fn(), jest.fn()];
  await renderVaho(<SatisfactionList tabs={null} filters={{ ...NO_SUMMARY_FILTERS, sentiment: "positive" }} onFilters={onFilters} answers={{ value: { ...NO_ANSWER_FILTERS, theme: "wait" }, onChange }} />);
  await fireEvent.press(screen.getByText("Quitar filtros"));
  expect(onFilters).toHaveBeenCalledWith(NO_SUMMARY_FILTERS);
  expect(onChange).toHaveBeenCalledWith(NO_ANSWER_FILTERS);
});
