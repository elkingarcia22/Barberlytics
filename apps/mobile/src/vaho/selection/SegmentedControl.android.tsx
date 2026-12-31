import { Host, SegmentedButton, SingleChoiceSegmentedButtonRow, Text } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";

import { haptic } from "~/vaho/haptics/haptics";
import { useVahoTheme } from "~/vaho/theme";

import { segmentText, type SegmentedControlProps } from "./segmentedTypes";

/** Android: los botones segmentados de Material 3 (Compose), con los colores del tema. */
export function SegmentedControl({ options, value, onValueChange, disabled = false }: SegmentedControlProps) {
  const { theme } = useVahoTheme();
  const colors = {
    activeContainerColor: theme.colors.primary,
    activeContentColor: theme.colors.primaryForeground,
    activeBorderColor: theme.colors.primary,
    inactiveContainerColor: theme.colors.surface,
    inactiveContentColor: theme.colors.textPrimary,
    inactiveBorderColor: theme.colors.border,
  };
  return (
    <Host matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
        {options.map((option) => (
          <SegmentedButton
            key={option.value}
            selected={option.value === value}
            enabled={!disabled && !option.disabled}
            colors={colors}
            onClick={() => {
              if (option.value === value) return;
              haptic("selection");
              onValueChange(option.value);
            }}
          >
            <SegmentedButton.Label>
              <Text>{segmentText(option)}</Text>
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </Host>
  );
}
