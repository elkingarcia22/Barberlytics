import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

import { notificationAccess, type NotificationTopic } from "./notifications";

/**
 * Ofrecer los avisos en el momento en que sirven: el barbero abre su agenda por segunda vez, recepción
 * activa la entrada. Sale una vez por tema; si el sistema ya los negó, no sale más.
 */
const answers = new Map<NotificationTopic, (granted: boolean) => void>();
const keyOf = (topic: NotificationTopic) => `vaho.avisos.${topic}`;

export async function offerNotifications(topic: NotificationTopic): Promise<boolean> {
  const access = await notificationAccess();
  if (access !== "undetermined") return access === "granted" || access === "provisional";
  const seen = await AsyncStorage.getItem(keyOf(topic)).catch(() => null);
  if (seen || answers.has(topic)) return false;
  await AsyncStorage.setItem(keyOf(topic), "1").catch(() => undefined);
  return new Promise((resolve) => {
    answers.set(topic, resolve);
    router.push({ pathname: "/avisos/[topic]", params: { topic } });
  });
}

/** Lo llama la hoja al cerrarse, también si se cierra deslizando. */
export function answerNotifications(topic: NotificationTopic, granted: boolean): void {
  answers.get(topic)?.(granted);
  answers.delete(topic);
}
