import { act, fireEvent, screen } from "@testing-library/react-native";

import { ApiError } from "@/lib/api/errors";
import { authApi } from "~/session/authApi";
import { SessionProvider } from "~/session/SessionProvider";
import { renderVaho } from "~/test/render";

import { SignInScreen } from "./SignInScreen";

jest.mock("~/session/authApi", () => ({ authApi: { requestCode: jest.fn(), verifyCode: jest.fn(), me: jest.fn(), logout: jest.fn() } }));
const request = jest.mocked(authApi.requestCode);

const open = async (phone: string) => {
  await renderVaho(<SessionProvider><SignInScreen /></SessionProvider>);
  await fireEvent.changeText(screen.getByPlaceholderText("300 123 4567"), phone);
  await fireEvent.press(screen.getByText("Enviarme el código"));
};
beforeEach(() => request.mockReset());

test("un número incompleto se dice en el campo y no gasta un mensaje", async () => {
  await open("300");
  expect(request).not.toHaveBeenCalled();
  expect(screen.getByText("Enviarme el código")).toBeOnTheScreen();
});

test("con el número bien, pide el código y deja esperar antes de pedir otro", async () => {
  request.mockResolvedValue(undefined);
  await open("3001234567");
  expect(await screen.findByText("Escribe el código")).toBeOnTheScreen();
  expect(request).toHaveBeenCalledWith({ phone: "+573001234567", channel: "sms" });
  expect(screen.getByText("Pedir otro código en 30 s")).toBeOnTheScreen();
});

test("bloqueado: lo explica, dice cuánto falta y al cumplirse deja seguir", async () => {
  jest.useFakeTimers();
  request.mockRejectedValue(new ApiError({ status: 429, code: "rate_limited", message: "Bloqueado", details: { reason: "locked", retryAfterSeconds: 90 } }));
  await open("3001234567");
  expect(await screen.findByText("Acceso bloqueado por un rato")).toBeOnTheScreen();
  expect(screen.getByText("Espera 1:30")).toBeOnTheScreen();
  await act(() => jest.advanceTimersByTime(91_000));
  expect(screen.getByText("Enviarme el código")).toBeOnTheScreen();
  jest.useRealTimers();
});
