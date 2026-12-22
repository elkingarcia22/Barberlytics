import { act, fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import * as Notifications from "expo-notifications";
import { AppState } from "react-native";

import { toast } from "~/vaho/feedback/toast";
import { renderVaho } from "~/test/render";

import { clearProcesses, ProcessCenterButton, ProcessList, publishProcess, updateProcess, useProcessNotices, useShellProcesses } from ".";

jest.mock("~/vaho/feedback/toast", () => ({ toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() }) }));

const RUNNING = { id: "fotos", title: "Subiendo fotos", meta: "1 de 2", progress: 50 };
const setAppState = (state: string) => Object.defineProperty(AppState, "currentState", { configurable: true, value: state });
const Notices = () => (useProcessNotices(), null);
const Live = () => <ProcessList processes={useShellProcesses()} />;

afterEach(async () => {
  await act(() => clearProcesses());
  setAppState("active");
  jest.clearAllMocks();
});

test("el botón dice cuántos corren y abre la hoja", async () => {
  await renderVaho(<ProcessCenterButton />);
  await act(() => publishProcess(RUNNING));
  await fireEvent.press(screen.getByLabelText("Procesos, 1 en curso"));
  expect(router.push).toHaveBeenCalledWith("/procesos");
});

test("un proceso se actualiza en su sitio y los nuevos van arriba", async () => {
  await renderVaho(<Live />);
  await act(() => {
    publishProcess(RUNNING);
    publishProcess({ id: "otro", title: "Importando", meta: "En espera" });
    updateProcess("fotos", { progress: 80 });
    updateProcess("no-existe", { progress: 1 });
  });
  expect(screen.getAllByText(/^(Importando|Subiendo fotos)$/).map((node) => node.props.children)).toEqual(["Importando", "Subiendo fotos"]);
  expect(screen.getByLabelText("Subiendo fotos, 1 de 2, 80 %")).toBeTruthy();
});

test("sin conexión lo que corre queda en pausa, no fallido", async () => {
  await renderVaho(<ProcessList processes={[RUNNING]} paused />);
  expect(screen.getByLabelText("Subiendo fotos, En pausa, sin conexión, 50 %")).toBeTruthy();
});

test("solo se avisa del final, y una vez", async () => {
  await renderVaho(<Notices />);
  await act(() => {
    publishProcess(RUNNING);
    updateProcess("fotos", { progress: 90 });
  });
  expect(toast.success).not.toHaveBeenCalled();
  await act(() => updateProcess("fotos", { done: true, meta: "Listas" }));
  await act(() => updateProcess("fotos", { meta: "Listas, 2 fotos" }));
  expect(toast.success).toHaveBeenCalledTimes(1);
});

test("en segundo plano el final llega como aviso del teléfono, si hay permiso", async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ granted: true, canAskAgain: true } as never);
  await renderVaho(<Notices />);
  await act(() => publishProcess(RUNNING));
  setAppState("background");
  await act(async () => updateProcess("fotos", { failed: true, meta: "Se cortó" }));
  expect(toast.error).not.toHaveBeenCalled();
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({ content: expect.objectContaining({ title: "Subiendo fotos", body: "Se cortó" }) }));
});
