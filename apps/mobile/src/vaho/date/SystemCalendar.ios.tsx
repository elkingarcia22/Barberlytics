import { DatePicker, Host } from "@expo/ui/swift-ui";
import { datePickerStyle, environment, tint } from "@expo/ui/swift-ui/modifiers";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { systemRange } from "./dateLimits";
import { DATE_LOCALE } from "./dateText";
import type { SystemCalendarProps } from "./pickerTypes";

/** iOS: el mes del sistema, a la vista. Elegir un día lo cierra. */
export function SystemCalendar({ value, min, max, onPick, onClose }: SystemCalendarProps) {
  const { theme } = useVahoTheme();
  return (
    <Host matchContents={{ vertical: true }}>
      <DatePicker
        selection={value}
        displayedComponents={["date"]}
        range={systemRange(min, max)}
        onDateChange={(date) => {
          onPick(date);
          onClose();
        }}
        modifiers={[datePickerStyle("graphical"), tint(theme.colors.primary), environment("locale", DATE_LOCALE.replace("-", "_"))]}
      />
    </Host>
  );
}
