import { ScrollView, Text, View } from "react-native";

import { NATIVE_IMPLEMENTATIONS } from "@/docs/mobile/nativeImplementations";

/** La app de piezas: lo que ya existe en nativo. La doc la incrusta con `VITE_NATIVE_DEMO_URL`. */
export default function PiecesScreen() {
  const ids = Object.keys(NATIVE_IMPLEMENTATIONS);
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-stack p-page" contentInsetAdjustmentBehavior="automatic">
      {ids.map((id) => (
        <View key={id} className="gap-1 rounded-2xl bg-card p-card">
          <Text className="font-body-semibold text-[17px] text-text-primary">{id}</Text>
          <Text className="font-body text-[15px] text-text-secondary">{NATIVE_IMPLEMENTATIONS[id]?.notes}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
