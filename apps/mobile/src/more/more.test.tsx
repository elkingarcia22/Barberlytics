import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Linking } from "react-native";

import { renderVaho } from "~/test/render";

import { MoreScreen } from "./MoreScreen";

const mockToast = jest.fn();
jest.mock("~/vaho/feedback", () => ({ ...jest.requireActual("~/vaho/feedback"), toast: Object.assign((text: string) => mockToast(text), { error: jest.fn() }) }));

jest.mock("~/vaho/feedback-loop", () => ({ useFeedbackEntry: () => jest.fn() }));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { ROLE_LABEL: { owner: "Dueño" }, useSession: () => ({ user: { name: "Laura Pérez", avatarUrl: null }, branch: { id: "ma", name: "Centro" }, access: buildAccess({ role: "owner" }), tabs: [], status: "authenticated" }) };
});

beforeEach(() => jest.clearAllMocks());

test("la Caja se abre en la app, dentro de «Más», y no en el navegador", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue();
  const navigate = jest.spyOn(router, "navigate").mockImplementation(() => undefined);
  await renderVaho(<MoreScreen webUrl="https://dash.example.com" />);
  await fireEvent.press(screen.getByRole("button", { name: /^Caja/ }));
  expect(navigate).toHaveBeenCalledWith("/mas/caja", { withAnchor: true });
  expect(open).not.toHaveBeenCalled();
});

test("un módulo sin pantalla en la app se abre en la web", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue();
  await renderVaho(<MoreScreen webUrl="https://dash.example.com" />);
  await fireEvent.press(screen.getByRole("button", { name: "Gastos" }));
  expect(open).toHaveBeenCalledWith("https://dash.example.com/gastos");
});

test("sin dirección de la web se dice dónde está, en vez de no hacer nada", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue();
  await renderVaho(<MoreScreen webUrl={null} />);
  await fireEvent.press(screen.getByRole("button", { name: "Nómina" }));
  expect(open).not.toHaveBeenCalled();
  expect(mockToast).toHaveBeenCalledWith("Nómina se abre desde la computadora, con tu misma cuenta.");
});
