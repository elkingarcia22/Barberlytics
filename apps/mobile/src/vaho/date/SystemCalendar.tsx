import * as React from "react";
import { View } from "react-native";

import { shortDate } from "./dateText";
import type { SystemCalendarProps } from "./pickerTypes";
import { SystemPicker } from "./SystemPicker";

/** Web (Expo web y la doc): el campo de fecha del navegador. */
export function SystemCalendar({ value, min, max, onPick, onClose }: SystemCalendarProps) {
  return (
    <View className="items-center">
      <SystemPicker
        value={value}
        initial={value}
        min={min}
        max={max}
        label="Ir a una fecha"
        valueText={shortDate(value)}
        invalid={false}
        disabled={false}
        onPick={(date) => {
          onPick(date);
          onClose();
        }}
      />
    </View>
  );
}
