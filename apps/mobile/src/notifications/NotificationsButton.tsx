import { router } from "expo-router";
import { View } from "react-native";

import { useUnreadNotifications } from "~/data/notifications";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";

/** La campana de la cabecera, junto al chip de la cuenta: con un punto si hay algo sin leer. */
export function NotificationsButton() {
  const unread = useUnreadNotifications();
  return (
    <Button variant="ghost" size="icon" aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : "Notificaciones"} onPress={() => router.push("/avisos")}>
      <View>
        <ThemaIcon name="notification" />
        {unread > 0 ? <View className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background bg-primary" /> : null}
      </View>
    </Button>
  );
}
