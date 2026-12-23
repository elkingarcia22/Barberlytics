import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";
import { Pressable, Text } from "react-native";

import { api } from "~/data/api";
import { claimBiometrics } from "~/vaho/device/biometrics";
import { renderVaho } from "~/test/render";

import { SessionProvider, useSession } from "./SessionProvider";

const USER = { id: "u-1", name: "Carolina Vargas", phone: "+573001234567", email: "caro@example.com", role: "admin", teamRole: "owner" };
const vault = new Map<string, string>();
const calls: { path: string; headers: Record<string, string> }[] = [];
let answer: (path: string) => { status: number; body?: unknown } | "offline";

function Probe() {
  const { status, user, access, expired, viewableRoles, signOut, setRole } = useSession();
  return (
    <>
      <Text>{`${status} ${status === "authenticated" ? user.name : "-"} ${access.role}${expired ? " vencida" : ""}`}</Text>
      <Text>{`roles ${viewableRoles.length}`}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="salir" onPress={() => signOut()} />
      <Pressable accessibilityRole="button" accessibilityLabel="como recepción" onPress={() => setRole("recepcion")} />
    </>
  );
}
const open = () => renderVaho(<SessionProvider><Probe /></SessionProvider>);
const keepSession = async () => {
  await AsyncStorage.setItem("vaho.instalada", "1");
  vault.set("vaho.sesion.token", "t-1");
  vault.set("vaho.sesion.persona", JSON.stringify(USER));
};

beforeEach(async () => {
  await AsyncStorage.clear();
  vault.clear();
  calls.length = 0;
  answer = (path) => (path.endsWith("/auth/me") ? { status: 200, body: USER } : path.endsWith("/branches") ? { status: 200, body: { items: [] } } : { status: 204 });
  jest.mocked(SecureStore.getItemAsync).mockImplementation(async (key) => vault.get(key) ?? null);
  jest.mocked(SecureStore.setItemAsync).mockImplementation(async (key, value) => void vault.set(key, value));
  jest.mocked(SecureStore.deleteItemAsync).mockImplementation(async (key) => void vault.delete(key));
  globalThis.fetch = jest.fn(async (url: string, init: { headers: HeadersInit }) => {
    calls.push({ path: url, headers: Object.fromEntries(new Headers(init.headers).entries()) });
    const result = answer(url);
    if (result === "offline") throw new TypeError("Network request failed");
    return new Response(result.body === undefined ? null : JSON.stringify(result.body), { status: result.status, headers: { "Content-Type": "application/json" } });
  }) as never;
});

test("con la sesión guardada se entra sin pedir nada, también sin conexión", async () => {
  await keepSession();
  answer = () => "offline";
  await open();
  expect(await screen.findByText("authenticated Carolina Vargas owner")).toBeOnTheScreen();
});

test("si el servidor ya no la reconoce, se cierra, se dice y se borra", async () => {
  await keepSession();
  answer = () => ({ status: 401, body: { code: "unauthorized", message: "Tu sesión expiró." } });
  await open();
  expect(await screen.findByText("anonymous - owner vencida")).toBeOnTheScreen();
  await waitFor(() => expect(vault.size).toBe(0));
});

test("una app recién instalada no entra con lo que quedó en el llavero", async () => {
  await keepSession();
  await AsyncStorage.clear();
  await open();
  expect(await screen.findByText(/^anonymous/)).toBeOnTheScreen();
  expect(vault.size).toBe(0);
});

test("salir avisa al servidor con el token y no deja nada en el teléfono", async () => {
  await keepSession();
  await AsyncStorage.setItem("vaho-chat-u-1", "{}");
  await open();
  await screen.findByText(/^authenticated/);
  await fireEvent.press(screen.getByLabelText("salir"));
  expect(await screen.findByText(/^anonymous/)).toBeOnTheScreen();
  await waitFor(() => expect(vault.size).toBe(0));
  expect(await AsyncStorage.getItem("vaho-chat-u-1")).toBeNull();
  expect(calls.find((call) => call.path.endsWith("/auth/logout"))?.headers.authorization).toBe("Bearer t-1");
  await act(() => api.get("/algo"));
  expect(calls.at(-1)?.headers.authorization).toBeUndefined();
});

test("«Ver como» viaja en cada petición, y quien no puede mirar otros roles no los tiene", async () => {
  await keepSession();
  const { unmount } = await open();
  await screen.findByText(/^authenticated/);
  await fireEvent.press(screen.getByLabelText("como recepción"));
  await screen.findByText(/recepcion$/);
  await act(() => api.get("/algo"));
  expect(calls.at(-1)?.headers["x-view-as"]).toBe("recepcion");
  await unmount();

  vault.set("vaho.sesion.persona", JSON.stringify({ ...USER, teamRole: "barbero-comision" }));
  answer = () => "offline";
  await open();
  expect(await screen.findByText("roles 1")).toBeOnTheScreen();
});

test("la cara o la huella son de quien las activó: otra persona empieza sin ellas", async () => {
  vault.set("vaho.biometria", "1").set("vaho.biometria.ofrecida", "1").set("vaho.biometria.persona", "u-1");
  await claimBiometrics("u-1");
  expect(vault.get("vaho.biometria")).toBe("1");
  await claimBiometrics("u-2");
  expect(vault.has("vaho.biometria")).toBe(false);
  expect(vault.has("vaho.biometria.ofrecida")).toBe(false);
});
