import { View } from "react-native";

import { scheduleColorHex } from "@/components/scheduling/scheduleColors";
import type { ScheduleEventGroup } from "@/components/scheduling/scheduleTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useVahoTheme } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";

/** La marca de una cita enlazada, igual que en su tarjeta de la rejilla: el color dice con cuáles va. */
export function LinkMark({ group }: { group: ScheduleEventGroup }) {
  const { theme } = useVahoTheme();
  return (
    <View className="flex-row items-center gap-0.5">
      <ThemaIcon name="link" size="xs" color={scheduleColorHex(group.color ?? 1, theme.schedule.chroma)} />
      <Text size="xs" tabular tone="secondary" maxScale={MAX_SCALE.chrome}>
        {`${group.index}/${group.size}`}
      </Text>
    </View>
  );
}
