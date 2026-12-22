import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * TimeSlotGroups (ola E): las horas por franja, cada una una pastilla de 44 pt (48 dp en Android). Quien
 * llama arma las franjas; una franja sin horas no se dibuja.
 */
export interface TimeSlotOption {
  /** Lo que vuelve en `onPick`: «09:30». */
  time: string;
  label: string;
  /** Lo que dice el lector: «10:30 a. m. con Emilio». */
  ariaLabel?: string;
  selected?: boolean;
  disabled?: boolean;
  /** Por qué no se puede («Ya está ocupada»): lo dice el lector. */
  reason?: string;
  /** Las caras de quienes pueden. */
  trailing?: React.ReactNode;
}

export interface TimeSlotGroup {
  id: string;
  label: string;
  options: readonly TimeSlotOption[];
}

export interface TimeSlotGroupsProps {
  groups: readonly TimeSlotGroup[];
  onPick: (time: string) => void;
}

export function TimeSlotGroups({ groups, onPick }: TimeSlotGroupsProps) {
  return (
    <View className="gap-5">
      {groups
        .filter((group) => group.options.length > 0)
        .map((group) => (
          <View key={group.id} className="gap-2.5">
            <Text variant="eyebrow" accessibilityRole="header">
              {group.label}
            </Text>
            <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={group.label}>
              {group.options.map((option) => (
                <Slot key={option.time} option={option} onPick={onPick} />
              ))}
            </View>
          </View>
        ))}
    </View>
  );
}

function Slot({ option, onPick }: { option: TimeSlotOption; onPick: (time: string) => void }) {
  const { selected = false, disabled = false } = option;
  return (
    <VahoPressable
      onPress={() => {
        if (selected) return;
        haptic("selection");
        onPick(option.time);
      }}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={option.ariaLabel ?? option.label}
      accessibilityHint={disabled ? option.reason : undefined}
      pressedClassName="active:bg-primary/10"
      style={{ minHeight: TOUCH_TARGET }}
      className={cn("min-w-[88px] flex-row items-center justify-center gap-1.5 rounded-full border px-3", selected ? "border-primary bg-primary/10" : "border-border bg-surface")}
    >
      {selected ? <ThemaIcon name="check" size="xs" tone="primary" /> : null}
      <Text key={selected ? "on" : "off"} size="sm" weight="medium" tabular tone={selected ? "primary" : "default"} className={disabled ? "line-through" : undefined}>
        {option.label}
      </Text>
      {option.trailing}
    </VahoPressable>
  );
}
