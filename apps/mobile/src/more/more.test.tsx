import { act, fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Linking } from "react-native";

import { renderVaho } from "~/test/render";

import { feedbackOutbox } from "~/system/feedbackOutbox";

import { MoreScreen } from "./MoreScreen";

const mockToast = jest.fn();
jest.mock("~/vaho/feedback", () => ({ ...jest.requireActual("~/vaho/feedback"), toast: Object.assign((text: string) => mockToast(text), { error: jest.fn() }) }));

jest.mock("~/vaho/feedback-loop", () => ({ useFeedbackEntry: () => jest.fn() }));
let mockRole = "owner";
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { ROLE_LABEL: { owner: "Dueño" }, useSession: () => ({ user: { id: "u-1", name: "Carolina Pérez", avatarUrl: null }, branch: { id: "ma", name: "Centro" }, access: buildAccess({ role: mockRole }), tabs: [], status: "authenticated" }) };
});

beforeEach(() => {
  jest.clearAllMocks();
  mockRole = "owner";
});

test("la Caja se abre en la app, dentro de «Más», y no en el navegador", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue();
  const navigate = jest.spyOn(router, "navigate").mockImplementation(() => undefined);
  await renderVaho(<MoreScreen webUrl="https://dash.example.com" />);
  await fireEvent.press(screen.getByRole("button", { name: /^Caja/ }));
  expect(navigate).toHaveBeenCalledWith("/mas/caja", { withAnchor: true });
  expect(open).not.toHaveBeenCalled();
});

test.each([
  { name: /^Métricas/, href: "/mas/metricas" },
  { name: /^Fidelización/, href: "/mas/fidelizacion" },
])("$href se abre en la app", async ({ name, href }) => {
  const navigate = jest.spyOn(router, "navigate").mockImplementation(() => undefined);
  await renderVaho(<MoreScreen webUrl="https://dash.example.com" />);
  await fireEvent.press(screen.getByRole("button", { name }));
  expect(navigate).toHaveBeenCalledWith(href, { withAnchor: true });
});

test("«Enviar comentarios» dice cuántos comentarios esperan en el teléfono", async () => {
  await renderVaho(<MoreScreen webUrl={null} />);
  expect(screen.queryByText(/sin enviar/)).toBeNull();
  await act(async () => void (await feedbackOutbox("u-1").submit({ values: { type: "idea", section: "", comment: "Una idea", attachments: [], includePage: false, canContact: false } })));
  expect(screen.getByText("1 comentario guardado, sin enviar")).toBeOnTheScreen();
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

test("Seguimiento y Campañas se abren en la app", async () => {
  const navigate = jest.spyOn(router, "navigate").mockImplementation(() => undefined);
  await renderVaho(<MoreScreen webUrl={null} />);
  await fireEvent.press(screen.getByRole("button", { name: /^Seguimiento/ }));
  await fireEvent.press(screen.getByRole("button", { name: /^Campañas/ }));
  expect(navigate.mock.calls.map(([href]) => href)).toEqual(["/mas/seguimiento", "/mas/campanas"]);
});

test.each(["recepcion", "barbero-comision", "barbero-renta"])("%s sigue a sus clientes y no ve las campañas", async (role) => {
  mockRole = role;
  await renderVaho(<MoreScreen webUrl={null} />);
  expect(screen.getByRole("button", { name: /^Seguimiento/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Campañas/ })).toBeNull();
});
