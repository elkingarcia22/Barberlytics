import { Link } from "expo-router";
import { ScrollView, View } from "react-native";

import { NATIVE_IMPLEMENTATIONS } from "@/docs/mobile/nativeImplementations";
import { DEMOS } from "~/demos";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

/** La app de piezas: lo que ya existe en nativo. La doc la incrusta con `VITE_NATIVE_DEMO_URL`. */
export default function PiecesScreen() {
  const ids = [...new Set([...Object.keys(DEMOS), ...Object.keys(NATIVE_IMPLEMENTATIONS)])].sort();
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-stack p-page" contentInsetAdjustmentBehavior="automatic">
      {ids.map((id) => (
        <Link key={id} href={`/piezas/${id}` as never} asChild>
          <VahoPressable className="gap-1 rounded-2xl bg-card p-card" pressedClassName="active:bg-muted">
            <View className="flex-row items-center justify-between">
              <Text weight="semibold">{DEMOS[id]?.title ?? id}</Text>
              {DEMOS[id] ? <Text variant="caption">Demo</Text> : null}
            </View>
            {NATIVE_IMPLEMENTATIONS[id]?.notes ? <Text variant="muted">{NATIVE_IMPLEMENTATIONS[id]?.notes}</Text> : null}
          </VahoPressable>
        </Link>
      ))}
    </ScrollView>
  );
}
