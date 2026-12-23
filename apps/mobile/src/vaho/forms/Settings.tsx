import * as React from "react";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Switch } from "~/vaho/selection/Switch";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Settings: una lista agrupada como la de Ajustes del teléfono (ola G). Un solo molde: sin `variant` ni
 * `layout`. La fila entera acciona su control.
 */
export interface SettingsBlockProps {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  /** La nota de debajo del grupo. */
  footer?: string;
  children?: React.ReactNode;
}

export function SettingsBlock({ title, hint, action, footer, children }: SettingsBlockProps) {
  return (
    <View className="gap-1.5">
      <View className="flex-row items-end justify-between gap-3 px-card">
        <View className="flex-1">
          <Text variant="eyebrow" accessibilityRole="header">
            {title}
          </Text>
          {hint ? (
            <Text size="sm" tone="muted">
              {hint}
            </Text>
          ) : null}
        </View>
        {action}
      </View>
      <View className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        {React.Children.toArray(children).map((row, index) => (
          <View key={React.isValidElement(row) && row.key ? row.key : index}>
            {index > 0 ? <View className="ml-card h-px bg-border/60" /> : null}
            {row}
          </View>
        ))}
      </View>
      {footer ? (
        <Text size="sm" tone="muted" className="px-card">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const ROW = "min-h-12 gap-3 px-card py-2.5";

function RowName({ label, hint, icon }: { label: string; hint?: string; icon?: IconName }) {
  return (
    <View className="flex-1 flex-row items-center gap-3">
      {icon ? <ThemaIcon name={icon} size="sm" tone="muted" /> : null}
      <View className="flex-1 gap-0.5">
        <Text>{label}</Text>
        {hint ? (
          <Text size="sm" tone="muted">
            {hint}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export interface SettingsRowProps {
  label: string;
  hint?: string;
  icon?: IconName;
  /** Lo que está puesto: «45 días». */
  value?: string;
  /** Abre la pantalla donde se cambia: sale la flecha. */
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  /** Un control corto a la derecha. Uno ancho va en su pantalla. */
  children?: React.ReactNode;
}

export function SettingsRow({ label, hint, icon, value, onPress, disabled = false, testID, children }: SettingsRowProps) {
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  const box = cn(ROW, !stacked && "flex-row items-center", disabled && "opacity-50");
  const body = (
    <>
      <RowName label={label} hint={hint} icon={icon} />
      {value || onPress ? (
        <View className="flex-row items-center gap-1.5">
          {value ? (
            <Text tone="muted" tabular>
              {value}
            </Text>
          ) : null}
          {onPress ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
        </View>
      ) : null}
      {children}
    </>
  );
  if (!onPress) {
    return (
      <View testID={testID} accessible={!children} accessibilityLabel={children ? undefined : [label, value, hint].filter(Boolean).join(", ")} className={box}>
        {body}
      </View>
    );
  }
  return (
    <VahoPressable testID={testID} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={[label, value].filter(Boolean).join(", ")} accessibilityHint={hint} className={box} pressedClassName="active:bg-muted">
      {body}
    </VahoPressable>
  );
}

export interface SettingsSwitchProps extends Pick<SettingsRowProps, "label" | "hint" | "icon" | "testID"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Por qué no se puede cambiar: sale en lugar de la ayuda. */
  disabledReason?: string;
  /** Se está guardando. */
  pending?: boolean;
}

export function SettingsSwitch({ label, hint, icon, checked, onCheckedChange, disabled = false, disabledReason, pending = false, testID }: SettingsSwitchProps) {
  const shownHint = disabled ? (disabledReason ?? hint) : hint;
  return (
    <VahoPressable
      testID={testID}
      onPress={pending ? undefined : () => onCheckedChange(!checked)}
      // Mientras guarda no se atenúa la fila: el giro ya dice que está ocupada.
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={shownHint}
      aria-checked={checked}
      accessibilityState={{ checked, disabled: disabled || pending, busy: pending }}
      className={cn(ROW, "flex-row items-center")}
      pressedClassName="active:bg-muted"
    >
      <RowName label={label} hint={shownHint} icon={icon} />
      {/* La fila es el control: el interruptor solo enseña cómo está. */}
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden aria-hidden>
        <Switch checked={checked} onCheckedChange={onCheckedChange} pending={pending} />
      </View>
    </VahoPressable>
  );
}
