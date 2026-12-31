import { Host, Picker, Text } from "@expo/ui/swift-ui";
import { disabled as disabledModifier, pickerStyle, tag, tint } from "@expo/ui/swift-ui/modifiers";

import { haptic } from "~/vaho/haptics/haptics";
import { useVahoTheme } from "~/vaho/theme";

import { segmentText, type SegmentedControlProps } from "./segmentedTypes";

/** iOS: el segmentado de UIKit (SwiftUI `Picker` en estilo segmentado), con el color del tema. */
export function SegmentedControl({ options, value, onValueChange, disabled = false }: SegmentedControlProps) {
  const { theme } = useVahoTheme();
  return (
    <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <Picker
        selection={value}
        onSelectionChange={(next: string) => {
          if (next === value) return;
          haptic("selection");
          onValueChange(next);
        }}
        modifiers={[pickerStyle("segmented"), tint(theme.colors.primary), disabledModifier(disabled)]}
      >
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value), disabledModifier(Boolean(option.disabled))]}>
            {segmentText(option)}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
