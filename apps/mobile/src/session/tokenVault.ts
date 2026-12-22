import AsyncStorage from "@react-native-async-storage/async-storage";
import type * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { authUserSchema, type AuthUser } from "@/features/auth/types";
import { tolerant } from "~/vaho/device/tolerant";

/**
 * Dónde vive la sesión: en el llavero del teléfono (Keychain, Keystore), nunca en AsyncStorage, que es un archivo
 * sin cifrar. No sale en las copias de seguridad ni pasa a otro teléfono. Se guarda también quién es, para abrir
 * la app sin conexión. En la web, que no tiene llavero, dura lo que la pestaña.
 */
export interface StoredSession {
  token: string;
  user: AuthUser;
}

const TOKEN_KEY = "vaho.sesion.token";
const USER_KEY = "vaho.sesion.persona";
/** iOS conserva el llavero al borrar la app: sin esta marca, quien la reinstala entraría como el dueño anterior. */
const INSTALLED_KEY = "vaho.instalada";

const loadStore = tolerant<typeof SecureStore>(() => require("expo-secure-store"));

interface Store {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
}

function vault(): Store | null {
  if (Platform.OS === "web") {
    const tab = typeof sessionStorage === "undefined" ? null : sessionStorage;
    return tab && { get: async (key) => tab.getItem(key), set: async (key, value) => tab.setItem(key, value), remove: async (key) => tab.removeItem(key) };
  }
  const store = loadStore();
  if (!store) return null;
  const options = { keychainAccessible: store.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
  return { get: (key) => store.getItemAsync(key, options), set: (key, value) => store.setItemAsync(key, value, options), remove: (key) => store.deleteItemAsync(key, options) };
}

/** La sesión guardada, o `null`. Si el llavero falla o lo guardado no se entiende, se entra de nuevo. */
export async function readSession(): Promise<StoredSession | null> {
  const store = vault();
  if (!store) return null;
  try {
    if (Platform.OS !== "web" && !(await AsyncStorage.getItem(INSTALLED_KEY))) {
      await clearSession();
      await AsyncStorage.setItem(INSTALLED_KEY, "1");
      return null;
    }
    const [token, person] = await Promise.all([store.get(TOKEN_KEY), store.get(USER_KEY)]);
    if (!token || !person) return null;
    const user = authUserSchema.safeParse(JSON.parse(person));
    return user.success ? { token, user: user.data } : null;
  } catch {
    return null;
  }
}

/** Falla si el llavero no deja escribir: la sesión sigue abierta, pero no se recuerda. */
export async function saveSession({ token, user }: StoredSession): Promise<void> {
  const store = vault();
  if (!store) return;
  // La foto llega con `/auth/me`; el llavero es para lo pequeño.
  await Promise.all([store.set(TOKEN_KEY, token), store.set(USER_KEY, JSON.stringify({ ...user, avatarUrl: null }))]);
}

export async function clearSession(): Promise<void> {
  const store = vault();
  await Promise.all([store?.remove(TOKEN_KEY), store?.remove(USER_KEY)]);
}
