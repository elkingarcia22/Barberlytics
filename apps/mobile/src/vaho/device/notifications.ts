import type * as NotificationsPackage from "expo-notifications";
import { router, type Href } from "expo-router";
import * as React from "react";
import { Linking, Platform } from "react-native";

import type { IconName } from "@/icons/iconTypes";

import { tolerant } from "./tolerant";

/**
 * Los avisos del teléfono. El permiso se pide cuando sirve, nunca al abrir la app. Hoy solo hay avisos
 * locales (los que dispara la propia app): los que manda el servidor esperan a que haya uno.
 */
const load = tolerant<typeof NotificationsPackage>(() => require("expo-notifications"));
/** En la web los avisos no se ofrecen en esta fase. */
const notifications = () => (Platform.OS === "web" ? null : load());

export type NotificationTopic = "agenda" | "llegadas" | "pagos" | "equipo";
export type NotificationAccess = "granted" | "provisional" | "denied" | "undetermined" | "unavailable";

interface TopicInfo {
  /** El nombre del canal en los ajustes de Android. */
  channel: string;
  icon: IconName;
  title: string;
  description: string;
  /** Qué llega, con ejemplos: es lo que decide a la persona. */
  examples: readonly string[];
  /** Lo que pasa ahora mismo suena y sale encima; lo demás espera en el centro de avisos. */
  urgent: boolean;
}

export const NOTIFICATION_TOPICS: Readonly<Record<NotificationTopic, TopicInfo>> = {
  agenda: { channel: "Agenda", icon: "calendar", title: "Entérate cuando cambie tu agenda", description: "Te avisamos aunque tengas la app cerrada.", examples: ["Te agendan una cita", "Un cliente cancela o cambia la hora"], urgent: true },
  llegadas: { channel: "Llegadas", icon: "bolt", title: "Entérate cuando llegue tu cliente", description: "El aviso sale cuando se registra en la entrada.", examples: ["Tu cliente ya llegó", "Alguien espera sin cita"], urgent: true },
  pagos: { channel: "Pagos", icon: "wallet", title: "Entérate de tus pagos", description: "Llegan sin sonar, para verlos cuando puedas.", examples: ["Tu pago de la semana está listo", "Un reembolso cambió tu cuenta"], urgent: false },
  equipo: { channel: "Equipo", icon: "users", title: "Entérate de lo del equipo", description: "Llegan sin sonar, para verlos cuando puedas.", examples: ["Aprobaron tu ausencia", "Cambió tu horario"], urgent: false },
};

const TOPIC_IDS = Object.keys(NOTIFICATION_TOPICS) as NotificationTopic[];

function accessOf(pkg: typeof NotificationsPackage, permission: NotificationsPackage.NotificationPermissionsStatus): NotificationAccess {
  if (Platform.OS === "ios" && permission.ios?.status === pkg.IosAuthorizationStatus.PROVISIONAL) return "provisional";
  if (permission.granted) return "granted";
  return permission.canAskAgain ? "undetermined" : "denied";
}

export async function notificationAccess(): Promise<NotificationAccess> {
  const pkg = notifications();
  if (!pkg) return "unavailable";
  try {
    return accessOf(pkg, await pkg.getPermissionsAsync());
  } catch {
    return "unavailable";
  }
}

/** Un canal por tema: en Android la persona apaga solo el que le sobra. Sin canal, no sale el permiso. */
async function createChannels(pkg: typeof NotificationsPackage): Promise<void> {
  if (Platform.OS !== "android") return;
  await Promise.all(
    TOPIC_IDS.map((id) =>
      pkg.setNotificationChannelAsync(id, { name: NOTIFICATION_TOPICS[id].channel, importance: NOTIFICATION_TOPICS[id].urgent ? pkg.AndroidImportance.HIGH : pkg.AndroidImportance.LOW }),
    ),
  );
}

/** Abre el permiso del sistema. En iOS, `provisional` los activa sin preguntar y llegan en silencio. */
export async function requestNotifications({ provisional = false }: { provisional?: boolean } = {}): Promise<"granted" | "provisional" | "denied"> {
  const pkg = notifications();
  if (!pkg) return "denied";
  try {
    await createChannels(pkg);
    const permission = await pkg.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true, allowProvisional: provisional } });
    const access = accessOf(pkg, permission);
    return access === "granted" || access === "provisional" ? access : "denied";
  } catch {
    return "denied";
  }
}

export interface LocalNotice {
  topic: NotificationTopic;
  title: string;
  body?: string;
  /** La pantalla que abre: una ruta de la app. */
  href?: string;
  /** Con el mismo `id`, el aviso nuevo reemplaza al anterior. */
  id?: string;
  /** Android: no se puede deslizar mientras dure (la cita en curso). */
  sticky?: boolean;
}

/** Muestra un aviso ya. Sin permiso no hace nada: aquí nunca se pregunta. */
export async function notify({ topic, title, body, href, id, sticky = false }: LocalNotice): Promise<string | null> {
  const pkg = notifications();
  const access = await notificationAccess();
  if (!pkg || (access !== "granted" && access !== "provisional")) return null;
  try {
    return await pkg.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, data: href ? { href } : {}, sticky, autoDismiss: !sticky, interruptionLevel: NOTIFICATION_TOPICS[topic].urgent ? "active" : "passive" },
      trigger: Platform.OS === "android" ? { channelId: topic } : null,
    });
  } catch {
    return null;
  }
}

export async function dismissNotice(id: string): Promise<void> {
  await notifications()?.dismissNotificationAsync(id).catch(() => undefined);
}

export function openNotificationSettings(): void {
  // En la web no hay ajustes de la app que abrir.
  if (Platform.OS !== "web") void Linking.openSettings();
}

/** Solo rutas de la app: un aviso no puede sacar a la persona a otra dirección. */
const isAppPath = (href: unknown): href is Href & string => typeof href === "string" && /^\/(?!\/)/.test(href);

/** Una vez, en la raíz: cómo se ven los avisos con la app abierta y a dónde llevan al tocarlos. */
export function useNotificationLinks(): void {
  React.useEffect(() => {
    const pkg = notifications();
    if (!pkg) return;
    pkg.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
    const open = (response: NotificationsPackage.NotificationResponse | null) => {
      const href = response?.notification.request.content.data?.href;
      if (!isAppPath(href)) return;
      router.push(href);
      pkg.clearLastNotificationResponse();
    };
    open(pkg.getLastNotificationResponse());
    const subscription = pkg.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, []);
}
