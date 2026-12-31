import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { answerNotifications, NOTIFICATION_TOPICS, NotificationPrompt, type NotificationTopic } from "~/vaho/device";
import { goBack } from "~/vaho/navigation/goBack";

const isTopic = (value: string | undefined): value is NotificationTopic => value !== undefined && value in NOTIFICATION_TOPICS;

/** La pantalla previa al permiso de avisos. Cerrarla deslizando vale como «Ahora no». */
export default function NotificationsRoute() {
  const { topic: param } = useLocalSearchParams<{ topic: string }>();
  const { bottom } = useSafeAreaInsets();
  const topic = isTopic(param) ? param : "agenda";
  React.useEffect(() => () => answerNotifications(topic, false), [topic]);
  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: Platform.OS === "android" ? bottom : 0 }}>
      <NotificationPrompt
        topic={topic}
        onDone={(granted) => {
          answerNotifications(topic, granted);
          goBack();
        }}
      />
    </ScrollView>
  );
}
