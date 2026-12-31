import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { DEFAULT_FOLLOW_UP_RULES } from "@/features/customers/engine/index";
import { followUpRulesSchema, type FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { DEFAULT_SURVEY_SETTINGS, type SurveySettings } from "@/features/customers2/satisfaction/satisfactionTypes";
import { renderVaho } from "~/test/render";

import { LoyaltySettingsScreen } from "./LoyaltySettingsScreen";
import { MomentScheduleSheet } from "./MomentScheduleSheet";
import { MomentSheet } from "./MomentSheet";
import { SurveySheet } from "./SurveySheet";
import { unknownFieldIn } from "./settingsText";

const RULES: FollowUpRulesInput = followUpRulesSchema.parse(DEFAULT_FOLLOW_UP_RULES);

let mockRole = "owner";
let mockPreviewing = false;
let mockSurvey: SurveySettings = DEFAULT_SURVEY_SETTINGS;
let mockRules: FollowUpRulesInput = RULES;
let mockError: Error | null = null;
const mockSaveSurvey = jest.fn(async (_input: SurveySettings) => ({}));
const mockSaveRules = jest.fn(async (_input: FollowUpRulesInput) => ({}));
jest.mock("~/data/loyalty", () => ({
  useSurveySettings: () => ({ data: mockError ? undefined : mockSurvey, error: mockError, refetch: jest.fn() }),
  useMomentRules: () => ({ data: mockError ? undefined : mockRules, error: mockError, refetch: jest.fn() }),
  useSaveSurveySettings: () => ({ mutateAsync: mockSaveSurvey, isPending: false }),
  useSaveMomentRules: () => ({ mutateAsync: mockSaveRules, isPending: false }),
  useGiftCatalog: () => ({ data: { services: [], products: [] }, error: null, isPending: false }),
}));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { useSession: () => ({ status: "authenticated", scopeKey: "x", user: { name: "Carolina Pérez" }, branch: { id: "ma", currency: "USD" }, access: { ...buildAccess({ role: mockRole }), previewing: mockPreviewing } }) };
});

const at = (params: Record<string, string>) => jest.mocked(useLocalSearchParams).mockReturnValue(params);
/** El error va también como pista del campo: a la vista, el lector no lo repite. */
const HIDDEN = { includeHiddenElements: true };
const save = () => screen.getByRole("button", { name: "Guardar" });

beforeEach(() => {
  mockRole = "owner";
  mockPreviewing = false;
  mockSurvey = DEFAULT_SURVEY_SETTINGS;
  mockRules = RULES;
  mockError = null;
  jest.clearAllMocks();
});

test.each(["recepcion", "barbero-comision", "barbero-renta"])("%s no configura Fidelización, tampoco por un enlace", async (role) => {
  mockRole = role;
  at({ id: "birthday" });
  await renderVaho(<MomentSheet />);
  expect(screen.getByText("La configuran el dueño y el administrador.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull();
});

test("en «Ver como» no se cambia nada", async () => {
  mockPreviewing = true;
  await renderVaho(<LoyaltySettingsScreen />);
  expect(screen.queryByTestId("encuesta-activa")).toBeNull();
});

test("la lista dice lo que tiene puesto cada cosa y abre su hoja", async () => {
  mockRole = "admin";
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  await renderVaho(<LoyaltySettingsScreen />);
  expect(screen.getByText("WhatsApp · 2 h")).toBeTruthy();
  expect(screen.getByText("Sin enlace, la invitación no sale.")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("encuesta-low"));
  expect(push).toHaveBeenCalledWith({ pathname: "/ajuste-fidelizacion/encuesta/[parte]", params: { parte: "low" } });
});

test("apagar la encuesta se guarda al tocarla y apaga sus partes", async () => {
  mockSurvey = { ...DEFAULT_SURVEY_SETTINGS, enabled: false };
  await renderVaho(<LoyaltySettingsScreen />);
  expect(screen.getByTestId("encuesta-when")).toBeDisabled();
  await fireEvent.press(screen.getByTestId("encuesta-activa"));
  await waitFor(() => expect(mockSaveSurvey).toHaveBeenCalledWith({ ...DEFAULT_SURVEY_SETTINGS, enabled: true }));
});

test("sin el enlace de la encuesta en el mensaje no se guarda", async () => {
  at({ parte: "questions" });
  await renderVaho(<SurveySheet />);
  expect(save()).toBeDisabled();
  await fireEvent.changeText(screen.getByTestId("encuesta-mensaje"), "Hola {nombre}");
  expect(screen.getByText("Pon {enlace}: sin él no hay cómo contestar.", HIDDEN)).toBeTruthy();
  expect(save()).toBeDisabled();
  await fireEvent.changeText(screen.getByTestId("encuesta-mensaje"), "Hola {nombre}: {enlace}");
  expect(screen.getByText("Hola Andrés: barberlytics.com/e/7Fk2")).toBeTruthy();
  await fireEvent.press(save());
  await waitFor(() => expect(mockSaveSurvey).toHaveBeenCalledWith(expect.objectContaining({ message: "Hola {nombre}: {enlace}", delayHours: 2 })));
});

test("un momento apagado guarda solo su interruptor y esconde su regla", async () => {
  at({ id: "birthday" });
  mockRules = { ...RULES, includeBirthday: true };
  await renderVaho(<MomentSheet />);
  expect(screen.getByTestId("momento-mensaje")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("momento-activo"));
  expect(screen.queryByTestId("momento-mensaje")).toBeNull();
  await fireEvent.press(save());
  await waitFor(() => expect(mockSaveRules.mock.calls[0]?.[0]).toMatchObject({ includeBirthday: false, birthday: { daysBefore: RULES.birthday.daysBefore } }));
});

test("un campo mal escrito en el mensaje se dice y no deja guardar", async () => {
  at({ id: "firstThanks" });
  mockRules = { ...RULES, includeFirstThanks: true };
  await renderVaho(<MomentSheet />);
  await fireEvent.changeText(screen.getByTestId("momento-mensaje"), "Gracias {nombr}");
  expect(screen.getByText("{nombr} no es un campo: le llegaría escrito así.", HIDDEN)).toBeTruthy();
  expect(save()).toBeDisabled();
});

test("con un solo mensaje antes de llamar no se puede subir la oferta", async () => {
  at({ id: "birthday" });
  mockRules = { ...RULES, includeBirthday: true, attemptsBeforeCall: 1 };
  await renderVaho(<MomentSheet />);
  expect(screen.getByTestId("momento-subir-oferta")).toBeDisabled();
});

test("el horario deja siempre un día y cambia solo lo de los momentos", async () => {
  mockRules = { ...RULES, moments: { sender: "barber", quiet: { offDays: [0, 2, 3, 4, 5, 6], fromHour: 9, toHour: 19 } } };
  await renderVaho(<MomentScheduleSheet />);
  await fireEvent.press(screen.getByRole("checkbox", { name: "L" }));
  expect(save()).toBeDisabled();
  await fireEvent.press(screen.getByRole("checkbox", { name: "J" }));
  await fireEvent.press(save());
  await waitFor(() => expect(mockSaveRules).toHaveBeenCalledWith({ ...mockRules, moments: { sender: "barber", quiet: { offDays: [0, 2, 3, 5, 6], fromHour: 9, toHour: 19 } } }));
});

test("si no carga, se dice y se puede reintentar", async () => {
  at({ id: "birthday" });
  mockError = new Error("x");
  await renderVaho(<MomentSheet />);
  expect(screen.queryByTestId("momento-activo")).toBeNull();
  expect(screen.getByText("Intentar de nuevo")).toBeTruthy();
});

test("los campos del mensaje se reconocen", () => {
  expect(unknownFieldIn("Hola {nombre}, {oferta}")).toBeNull();
  expect(unknownFieldIn("Hola {}")).toBe("{}");
});
