import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen } from "@testing-library/react-native";
import * as Auth from "expo-local-authentication";
import * as Notifications from "expo-notifications";
import * as QuickActions from "expo-quick-actions";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { AccessibilityInfo, AppState, Platform, Share } from "react-native";

import { Text } from "~/vaho/typography";
import { renderVaho } from "~/test/render";

import { answerNotifications, BiometricGate, createOfflineQueue, NotificationAccessRow, NotificationPrompt, OfflineBanner, offerNotifications, quickActionsFor, share, useQuickActions } from ".";

const permission = (granted: boolean, canAskAgain = true) => ({ granted, canAskAgain }) as never;
const network = (connected: boolean) => jest.mocked(NetInfo.fetch).mockResolvedValue({ isConnected: connected, isInternetReachable: connected } as never);

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  network(true);
});

describe("compartir", () => {
  test("cerrar la hoja sin elegir no es un error", async () => {
    jest.spyOn(Share, "share").mockResolvedValueOnce({ action: "dismissedAction" } as never);
    await expect(share({ url: "https://barberlytics.com" })).resolves.toBe("dismissed");
  });
});

describe("sin conexión", () => {
  test("dice de cuándo es lo que se ve y cuánto espera, y lo anuncia una vez", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const lastSync = new Date(2026, 0, 1, 9, 40);
    const view = await renderVaho(<OfflineBanner online={false} pending={2} lastSync={lastSync} />);
    expect(screen.getByLabelText("Sin conexión. Ves lo de las 9:40. 2 cambios esperan.")).toBeTruthy();
    await view.rerender(<OfflineBanner online={false} pending={3} lastSync={lastSync} />);
    expect(announce).toHaveBeenCalledTimes(1);
  });

  test("mientras no se sabe no pinta nada; al volver lo confirma y se va", async () => {
    jest.useFakeTimers();
    const view = await renderVaho(<OfflineBanner online={null} />);
    expect(screen.queryByText(/conexión/)).toBeNull();
    await view.rerender(<OfflineBanner online={false} />);
    await view.rerender(<OfflineBanner online pending={1} />);
    expect(screen.getByText("Enviando 1 cambio…")).toBeTruthy();
    await view.rerender(<OfflineBanner online />);
    expect(screen.getByText("De nuevo en línea.")).toBeTruthy();
    await act(() => jest.advanceTimersByTime(2000));
    expect(screen.queryByText("De nuevo en línea.")).toBeNull();
    jest.useRealTimers();
  });

  test("la cola guarda en orden, sobrevive a cerrar la app y se detiene en el primer fallo", async () => {
    network(false);
    const before = createOfflineQueue<string>("notas", jest.fn());
    await expect(before.submit("uno")).resolves.toBe("queued");
    await before.submit("dos");

    network(true);
    const send = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("500")).mockResolvedValue(undefined);
    const after = createOfflineQueue<string>("notas", send);
    await after.flush();
    expect(send.mock.calls.map(([item]) => item.value)).toEqual(["uno", "dos"]);
    await after.flush();
    expect(send.mock.calls.map(([item]) => item.value)).toEqual(["uno", "dos", "dos"]);
    expect(send.mock.calls[1][0].id).toBe(send.mock.calls[2][0].id);
    await after.flush();
    expect(send).toHaveBeenCalledTimes(3);
  });

  test("sin a dónde enviar, en línea también espera; si no se puede escribir, no cuenta como guardado", async () => {
    network(true);
    const queue = createOfflineQueue<string>("sin-destino", null);
    await expect(queue.submit("uno")).resolves.toBe("queued");
    await queue.flush();
    expect(JSON.parse((await AsyncStorage.getItem("vaho.queue.sin-destino"))!)).toEqual([expect.objectContaining({ value: "uno" })]);

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("disk full"));
    await expect(queue.submit("dos")).rejects.toThrow("disk full");
    await queue.submit("tres");
    expect(JSON.parse((await AsyncStorage.getItem("vaho.queue.sin-destino"))!).map((item: { value: string }) => item.value)).toEqual(["uno", "tres"]);
  });

  test("en línea se envía ya, y si el servidor lo rechaza se sabe", async () => {
    const queue = createOfflineQueue<string>("otra", jest.fn().mockRejectedValue(new Error("no")));
    await expect(queue.submit("uno")).rejects.toThrow("no");
  });
});

describe("avisos", () => {
  test("«Ahora no» no gasta el permiso del sistema", async () => {
    const done = jest.fn();
    await renderVaho(<NotificationPrompt topic="llegadas" onDone={done} />);
    await fireEvent.press(screen.getByText("Ahora no"));
    expect(done).toHaveBeenCalledWith(false);
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Activar avisos"));
    expect(done).toHaveBeenLastCalledWith(true);
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledTimes(Platform.OS === "android" ? 4 : 0);
  });

  test("se ofrecen una vez por tema y nunca si ya están negados", async () => {
    const first = offerNotifications("agenda");
    await act(async () => undefined);
    await new Promise<void>((resolve) => setImmediate(() => resolve()));
    expect(router.push).toHaveBeenCalledTimes(1);
    answerNotifications("agenda", false);
    await expect(first).resolves.toBe(false);
    await expect(offerNotifications("agenda")).resolves.toBe(false);
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce(permission(false, false));
    await expect(offerNotifications("pagos")).resolves.toBe(false);
    expect(router.push).toHaveBeenCalledTimes(1);
  });

  test("negados, la fila lleva a los ajustes del teléfono", async () => {
    await renderVaho(<NotificationAccessRow access="denied" />);
    expect(screen.getByLabelText("Abrir ajustes: avisos")).toBeTruthy();
  });
});

describe("entrar con la cara o la huella", () => {
  const Inside = () => <Text>Agenda de hoy</Text>;
  let appState: (state: string) => void = () => undefined;
  beforeEach(() => {
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
      appState = listener as never;
      return { remove: jest.fn() } as never;
    });
  });

  test("sin activarla se entra directo", async () => {
    await renderVaho(<BiometricGate onUseCode={jest.fn()}><Inside /></BiometricGate>);
    expect(await screen.findByText("Agenda de hoy")).toBeTruthy();
    expect(Auth.authenticateAsync).not.toHaveBeenCalled();
  });

  test("si falla no se ve nada de dentro y el código abre", async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue("1");
    jest.mocked(Auth.authenticateAsync).mockResolvedValueOnce({ success: false, error: "authentication_failed" } as never);
    await renderVaho(<BiometricGate onUseCode={(unlock) => unlock()}><Inside /></BiometricGate>);
    expect(await screen.findByText("No te reconocimos")).toBeTruthy();
    expect(screen.queryByText("Agenda de hoy")).toBeNull();
    await fireEvent.press(screen.getByText("Usar código"));
    expect(screen.getByText("Agenda de hoy")).toBeTruthy();
  });

  test("vuelve a cerrar solo tras el rato fuera", async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue("1");
    const now = jest.spyOn(Date, "now").mockReturnValue(0);
    await renderVaho(<BiometricGate lockAfter={15} onUseCode={jest.fn()}><Inside /></BiometricGate>);
    expect(await screen.findByText("Agenda de hoy")).toBeTruthy();
    const goAway = async (minutes: number) => {
      await act(async () => appState("background"));
      now.mockReturnValue(Date.now() + minutes * 60_000);
      await act(async () => appState("active"));
    };
    await goAway(14);
    expect(Auth.authenticateAsync).toHaveBeenCalledTimes(1);
    jest.mocked(Auth.authenticateAsync).mockResolvedValueOnce({ success: false, error: "user_cancel" } as never);
    await goAway(15);
    expect(screen.queryByText("Agenda de hoy")).toBeNull();
    now.mockRestore();
  });

  test("si el almacén no contesta, se cierra en vez de abrirse", async () => {
    jest.mocked(SecureStore.getItemAsync).mockRejectedValue(new Error("llavero"));
    jest.mocked(Auth.authenticateAsync).mockResolvedValueOnce({ success: false, error: "user_cancel" } as never);
    await renderVaho(<BiometricGate onUseCode={jest.fn()}><Inside /></BiometricGate>);
    expect(await screen.findByText("Tu sesión está cerrada")).toBeTruthy();
  });

  test("en el teléfono de la sucursal va apagada", async () => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue("1");
    await renderVaho(<BiometricGate sharedDevice onUseCode={jest.fn()}><Inside /></BiometricGate>);
    expect(screen.getByText("Agenda de hoy")).toBeTruthy();
  });
});

describe("atajos del icono", () => {
  const Actions = ({ role }: { role: "owner" | null }) => (useQuickActions(role), null);

  test("cuatro como máximo, y los del rol", () => {
    expect(quickActionsFor("owner").length).toBeLessThanOrEqual(4);
    expect(quickActionsFor("barbero-renta").map((action) => action.id)).not.toContain("cobrar");
    const charge = (role: "owner" | "recepcion") => quickActionsFor(role).find((action) => action.id === "cobrar")?.href;
    expect(charge("recepcion")).toBe("/caja?accion=cobrar");
    expect(charge("owner")).toBe("/mas/caja?accion=cobrar");
  });

  test("se quitan al salir y uno desconocido no lleva a ninguna parte", async () => {
    const view = await renderVaho(<Actions role="owner" />);
    const [[listener]] = jest.mocked(QuickActions.addListener).mock.calls;
    listener({ id: "viejo", title: "Viejo" });
    expect(router.push).not.toHaveBeenCalled();
    listener({ id: "agenda", title: "Agenda" });
    expect(router.push).toHaveBeenCalledWith("/agenda");
    await view.rerender(<Actions role={null} />);
    expect(QuickActions.setItems).toHaveBeenLastCalledWith([]);
  });
});
