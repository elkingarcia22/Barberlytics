import { Platform, ScrollView, Text, View } from "react-native";

interface PhaseScreenProps {
  title: string;
  body: string;
}

const PLATFORM_LABEL: Record<string, string> = { ios: "iOS", android: "Android", web: "web" };

/** Pantalla de relleno mientras llegan las de verdad: dice qué es y en qué sistema corre. */
export function PhaseScreen({ title, body }: PhaseScreenProps) {
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="p-page pt-16" contentInsetAdjustmentBehavior="automatic">
      <View className="gap-stack rounded-2xl border border-border bg-card p-card">
        <Text className="font-body-semibold text-[13px] text-primary">Vaho móvil</Text>
        <Text accessibilityRole="header" className="font-body-bold text-[28px] text-text-primary">
          {title}
        </Text>
        <Text className="font-body text-[17px] leading-6 text-text-secondary">{body}</Text>
        <Text className="font-body text-[13px] text-text-muted">Corriendo en {PLATFORM_LABEL[Platform.OS] ?? Platform.OS}</Text>
      </View>
    </ScrollView>
  );
}
