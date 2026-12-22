import * as React from "react";
import { AppState, View } from "react-native";

import { ListItem } from "~/vaho/lists/ListItem";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

import { NOTIFICATION_TOPICS, notificationAccess, openNotificationSettings, requestNotifications, type NotificationAccess, type NotificationTopic } from "./notifications";

/**
 * NotificationPrompt (ola I, solo móvil): lo que se ve antes del permiso de avisos del sistema, que solo
 * sale una vez. Dice qué llega y por qué. Un solo botón abre el permiso; «Ahora no» no lo gasta.
 */
export interface NotificationPromptProps {
  topic: NotificationTopic;
  onDone: (granted: boolean) => void;
}

export function NotificationPrompt({ topic, onDone }: NotificationPromptProps) {
  const info = NOTIFICATION_TOPICS[topic];
  const [asking, setAsking] = React.useState(false);
  const ask = async () => {
    setAsking(true);
    const access = await requestNotifications();
    setAsking(false);
    onDone(access !== "denied");
  };
  return (
    <View className="gap-6 p-page">
      <View className="items-center gap-3 pt-4">
        <GlassIcon name={info.icon} tone="brand" size={64} />
        <Heading level={2} className="text-center">
          {info.title}
        </Heading>
        <Text tone="secondary" className="text-center">
          {info.description}
        </Text>
      </View>
      <View role="list" className="gap-3 rounded-2xl border border-border/60 bg-card p-4">
        {info.examples.map((example) => (
          <View key={example} role="listitem" className="flex-row items-center gap-3">
            <ThemaIcon name="notification" size="sm" tone="muted" />
            <Text className="flex-1">{example}</Text>
          </View>
        ))}
      </View>
      <View className="gap-2">
        <Button fullWidth onPress={ask} loading={asking}>
          Activar avisos
        </Button>
        <Button fullWidth variant="ghost" onPress={() => onDone(false)} disabled={asking}>
          Ahora no
        </Button>
      </View>
    </View>
  );
}

const ROW: Record<Exclude<NotificationAccess, "unavailable">, { text: string; action: string }> = {
  granted: { text: "Activados", action: "Cambiar" },
  provisional: { text: "Llegan sin sonar", action: "Cambiar" },
  denied: { text: "Apagados en los ajustes del teléfono", action: "Abrir ajustes" },
  undetermined: { text: "Sin activar", action: "Activar" },
};

/** La fila de Configuración: cómo están los avisos y dónde se cambian. Negados, solo quedan los ajustes. */
export function NotificationAccessRow({ access: accessProp }: { access?: NotificationAccess }) {
  const [measured, setMeasured] = React.useState<NotificationAccess>("unavailable");
  React.useEffect(() => {
    const read = () => void notificationAccess().then(setMeasured);
    read();
    // Al volver de los ajustes del teléfono, la fila ya dice lo nuevo.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") read();
    });
    return () => subscription.remove();
  }, []);
  const access = accessProp ?? measured;
  if (access === "unavailable") return null;
  const press = async () => {
    if (access !== "undetermined") return openNotificationSettings();
    setMeasured(await requestNotifications());
  };
  return (
    <ListItem
      title="Avisos"
      description={ROW[access].text}
      descriptionLines={2}
      actions={
        <Button size="sm" variant="outline" onPress={press} accessibilityLabel={`${ROW[access].action}: avisos`}>
          {ROW[access].action}
        </Button>
      }
    />
  );
}
