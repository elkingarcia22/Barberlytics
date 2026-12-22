import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import type { SystemCalendarProps } from "./pickerTypes";

/** Android: el diálogo de Material, abierto mientras la pieza esté montada. */
export function SystemCalendar({ value, min, max, onPick, onClose }: SystemCalendarProps) {
  const { theme } = useVahoTheme();
  return (
    <DateTimePicker
      mode="date"
      value={value}
      minimumDate={min}
      maximumDate={max}
      accentColor={theme.colors.primary}
      themeVariant={theme.mode}
      positiveButton={{ label: "Listo" }}
      negativeButton={{ label: "Cancelar" }}
      onValueChange={(_, date) => {
        onPick(date);
        onClose();
      }}
      onDismiss={onClose}
    />
  );
}
