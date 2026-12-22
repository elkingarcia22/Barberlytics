import type * as LocalAuthentication from "expo-local-authentication";
import type * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { confirm } from "~/vaho/overlays/confirm";

import { tolerant } from "./tolerant";

const loadAuth = tolerant<typeof LocalAuthentication>(() => require("expo-local-authentication"));
const loadStore = tolerant<typeof SecureStore>(() => require("expo-secure-store"));
/** El navegador no tiene ni biometría del teléfono ni almacén seguro. */
const auth = () => (Platform.OS === "web" ? null : loadAuth());
const store = () => (Platform.OS === "web" ? null : loadStore());

const ENABLED_KEY = "vaho.biometria";
const OFFERED_KEY = "vaho.biometria.ofrecida";
const OWNER_KEY = "vaho.biometria.persona";

/** Cómo llama el teléfono a su desbloqueo: «Face ID», «Touch ID», «huella», «desbloqueo facial». */
export type BiometricName = "Face ID" | "Touch ID" | "tu huella" | "desbloqueo facial";

/** El nombre, o `null` si el teléfono no tiene o la persona no ha registrado su cara ni su huella. */
export async function biometricName(): Promise<BiometricName | null> {
  const module = auth();
  if (!module) return null;
  try {
    if (!(await module.hasHardwareAsync()) || !(await module.isEnrolledAsync())) return null;
    const types = await module.supportedAuthenticationTypesAsync();
    const face = types.includes(module.AuthenticationType.FACIAL_RECOGNITION);
    if (Platform.OS === "ios") return face ? "Face ID" : "Touch ID";
    // Un Android con las dos deja elegir al sistema; la huella es la que casi todos usan.
    return types.includes(module.AuthenticationType.FINGERPRINT) || !face ? "tu huella" : "desbloqueo facial";
  } catch {
    return null;
  }
}

export type UnlockResult = "unlocked" | "cancelled" | "failed";

const CANCELLED = new Set(["user_cancel", "system_cancel", "app_cancel", "user_fallback"]);

export async function authenticate(message = "Entra a Barberlytics"): Promise<UnlockResult> {
  const module = auth();
  if (!module) return "failed";
  try {
    const result = await module.authenticateAsync({ promptMessage: message, cancelLabel: "Cancelar", fallbackLabel: "Usar el código del teléfono" });
    if (result.success) return "unlocked";
    return CANCELLED.has(result.error) ? "cancelled" : "failed";
  } catch {
    return "failed";
  }
}

/** Falla si el almacén no responde: quien pregunta decide cerrar, no abrir. */
export async function isBiometricOn(): Promise<boolean> {
  return (await store()?.getItemAsync(ENABLED_KEY)) === "1";
}

export async function setBiometric(on: boolean): Promise<void> {
  if (on) await store()?.setItemAsync(ENABLED_KEY, "1");
  else await store()?.deleteItemAsync(ENABLED_KEY);
}

/** Al entrar con el código: si la última en entrar fue otra persona, lo que ella eligió no vale para esta. */
export async function claimBiometrics(personId: string): Promise<void> {
  const vault = store();
  if (!vault || (await vault.getItemAsync(OWNER_KEY)) === personId) return;
  await Promise.all([vault.deleteItemAsync(ENABLED_KEY), vault.deleteItemAsync(OFFERED_KEY)]);
  await vault.setItemAsync(OWNER_KEY, personId);
}

/** Tras el primer inicio de sesión, una vez. Se activa solo si la persona lo prueba y funciona. */
export async function offerBiometrics(): Promise<boolean> {
  const name = await biometricName();
  const vault = store();
  if (!name || !vault) return false;
  try {
    if (await vault.getItemAsync(OFFERED_KEY)) return isBiometricOn();
    await vault.setItemAsync(OFFERED_KEY, "1");
    const accepted = await confirm({ title: `¿Entrar con ${name}?`, message: "La próxima vez no tendrás que escribir el código.", confirmLabel: "Activar", cancelLabel: "Ahora no" });
    if (!accepted || (await authenticate()) !== "unlocked") return false;
    await setBiometric(true);
    return true;
  } catch {
    return false;
  }
}
