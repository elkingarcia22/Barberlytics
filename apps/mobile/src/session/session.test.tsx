import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";
import { Pressable, Text } from "react-native";

import { api } from "~/data/api";
import { useCalendarCatalog } from "~/data/calendar";
import { claimBiometrics } from "~/vaho/device/biometrics";
import { renderVaho } from "~/test/render";

import { SessionProvider, useSession } from "./SessionProvider";

const USER = { id: "u-1", name: "Carolina Vargas", phone: "+573001234567", email: "caro@example.com", role: "admin", teamRole: "owner" };
const vault = new Map<string, string>();
const calls: { path: string; headers: Record<string, string> }[] = [];
let answer: (path: string) => { status: number; body?: unknown } | "offline";

function Probe() {
  const { status, user, access, tabs, expired, viewableRoles, signOut, setRole } = useSession();
  return (
    <>
      <Text>{`${status} ${status === "authenticated" ? user.name : "-"} ${access.role}${expired ? " vencida" : ""}`}</Text>
      <Text>{`roles ${viewableRoles.length}`}</Text>
      <Text>{`pestañas ${tabs.map((tab) => tab.id).join(" ")}`}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="salir" onPress={() => signOut()} />
      <Pressable accessibilityRole="button" accessibilityLabel="como recepción" onPress={() => setRole("recepcion")} />
    </>
  );
}
/** Lo que hace una pantalla de la sucursal: cargando, por qué falla, o listo. */
function BranchScreen() {
  const { branch } = useSession();
  const { error, isPending, refetch } = useCalendarCatalog();
  return (
    <>
      <Text>{`agenda ${branch?.name ?? "-"} ${error ? error.message : isPending ? "cargando" : "lista"}`}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="reintentar" onPress={() => void refetch()} />
    </>
  );
}
const openBranchScreen = () => renderVaho(<SessionProvider><BranchScreen /></SessionProvider>);
const BRANCH = { id: "ma", name: "Centro", city: "Bogotá", status: "active" };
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
  // Clipper todavía es de ejemplo: en una sesión de verdad no se enseña.
  expect(screen.getByText("pestañas inicio agenda clientes mas")).toBeOnTheScreen();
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

test("si las sucursales no llegan, lo que depende de ellas falla y se dice; al reintentar, se piden y sigue", async () => {
  await keepSession();
  let isDown = true;
  answer = (path) => {
    if (path.endsWith("/auth/me")) return { status: 200, body: USER };
    if (path.endsWith("/branches")) return isDown ? { status: 403, body: { code: "forbidden", message: "Ahora no." } } : { status: 200, body: { items: [BRANCH] } };
    if (path.includes("/calendar/catalog")) return { status: 403, body: { code: "forbidden", message: "Llegó a la agenda." } };
    return { status: 204 };
  };
  await openBranchScreen();
  expect(await screen.findByText("agenda - Ahora no.")).toBeOnTheScreen();
  expect(calls.some(({ path }) => path.includes("/calendar/catalog"))).toBe(false);
  isDown = false;
  await fireEvent.press(screen.getByLabelText("reintentar"));
  expect(await screen.findByText("agenda Centro Llegó a la agenda.")).toBeOnTheScreen();
  expect(calls.find(({ path }) => path.includes("/calendar/catalog"))?.path).toContain("branchId=ma");
});

test("un negocio sin sucursales activas lo dice, no se queda cargando", async () => {
  await keepSession();
  const me = answer;
  answer = (path) => (path.endsWith("/branches") ? { status: 200, body: { items: [{ ...BRANCH, status: "inactive" }] } } : me(path));
  await openBranchScreen();
  expect(await screen.findByText(/^agenda - Tu negocio no tiene ninguna sucursal activa/)).toBeOnTheScreen();
});
