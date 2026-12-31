import { DatePicker, Host } from "@expo/ui/swift-ui";
import { accessibilityHint, datePickerStyle, disabled as disabledModifier, environment, labelsHidden, tint } from "@expo/ui/swift-ui/modifiers";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { systemRange } from "./dateLimits";
import { DATE_LOCALE } from "./dateText";
import { PickButton } from "./PickButton";
import type { SystemPickerProps } from "./pickerTypes";

/** iOS: el selector compacto del sistema. No sabe estar vacío: sin valor sale «Elegir», que pone el de partida. */
export function SystemPicker(props: SystemPickerProps) {
  const { theme } = useVahoTheme();
  const { value, initial, min, max, onPick, label, hint, disabled } = props;
  if (!value) return <PickButton {...props} onPress={() => onPick(initial)} />;
  return (
    <Host matchContents>
      <DatePicker
        title={label}
        selection={value}
        displayedComponents={["date"]}
        range={systemRange(min, max)}
        onDateChange={onPick}
        modifiers={[datePickerStyle("compact"), labelsHidden(), tint(theme.colors.primary), environment("locale", DATE_LOCALE.replace("-", "_")), disabledModifier(disabled), ...(hint ? [accessibilityHint(hint)] : [])]}
      />
    </Host>
  );
}
