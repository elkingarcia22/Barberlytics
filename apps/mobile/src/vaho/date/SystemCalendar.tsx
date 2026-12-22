import * as React from "react";
import { View } from "react-native";

import { MonthGrid } from "./MonthGrid";
import type { SystemCalendarProps } from "./pickerTypes";

/** Web (Expo web y la doc): el mes de Vaho, a la vista. Elegir un día lo cierra, como en iOS. */
export function SystemCalendar({ value, min, max, onPick, onClose }: SystemCalendarProps) {
  return (
    <View className="items-center">
      <MonthGrid
        value={value}
        initial={value}
        min={min}
        max={max}
        onPick={(date) => {
          onPick(date);
          onClose();
        }}
      />
    </View>
  );
}
