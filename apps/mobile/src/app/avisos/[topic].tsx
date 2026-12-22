import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";

import { answerNotifications, NOTIFICATION_TOPICS, NotificationPrompt, type NotificationTopic } from "~/vaho/device";

const isTopic = (value: string | undefined): value is NotificationTopic => value !== undefined && value in NOTIFICATION_TOPICS;

/** La pantalla previa al permiso de avisos. Cerrarla deslizando vale como «Ahora no». */
export default function NotificationsRoute() {
  const { topic: param } = useLocalSearchParams<{ topic: string }>();
  const topic = isTopic(param) ? param : "agenda";
  React.useEffect(() => () => answerNotifications(topic, false), [topic]);
  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
      <NotificationPrompt
        topic={topic}
        onDone={(granted) => {
          answerNotifications(topic, granted);
          router.back();
        }}
      />
    </ScrollView>
  );
}
