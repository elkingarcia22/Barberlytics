import { router } from "expo-router";
import { ScrollView } from "react-native";

import { ProcessCenter } from "~/vaho/app-shell";

/** La hoja de «Procesos», desde la cabecera. */
export default function ProcessesRoute() {
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="p-page" contentInsetAdjustmentBehavior="automatic">
      <ProcessCenter onBeforeAction={() => router.back()} />
    </ScrollView>
  );
}
