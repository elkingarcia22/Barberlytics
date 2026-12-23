import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Device from "expo-device";
import { Platform } from "react-native";

const KEY = "vaho.dispositivo";
const SYSTEM: Partial<Record<typeof Platform.OS, string>> = { ios: "iOS", android: "Android", web: "Navegador" };

/**
 * Con qué teléfono se entra: el servidor avisa a la cuenta cuando es uno nuevo. El id no es una huella del
 * aparato ni un secreto; al reinstalar la app cambia, y avisar de más está bien.
 */
export async function deviceInfo(): Promise<{ id: string; label: string } | null> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    const id = saved ?? `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    if (!saved) await AsyncStorage.setItem(KEY, id);
    return { id, label: [Device.modelName, SYSTEM[Platform.OS]].filter(Boolean).join(" · ") };
  } catch {
    return null;
  }
}
