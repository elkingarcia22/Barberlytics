import * as React from "react";
import { Platform, Switch as RNSwitch, View } from "react-native";

import { readOnlyHint, spokenHint, useField } from "~/vaho/forms/Field";
import { Spinner } from "~/vaho/primitives/Spinner";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Switch: el interruptor del sistema (UISwitch en iOS, el de Material en Android) en verde de
 * éxito cuando está encendido, igual que en la web (ola C). Es el `Switch` de React Native, no el de Expo UI: es el mismo control nativo y no
 * pide un `Host` por fila, que en ajustes con 20 interruptores cuesta. `pending` lo bloquea mientras
 * guarda en el servidor.
 */
export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  /** Con texto, la fila entera: tocar el texto cambia el interruptor. */
  label?: string;
  description?: string;
  pending?: boolean;
  "aria-label"?: string;
  className?: string;
}

export function Switch({ checked, onCheckedChange, disabled: disabledProp, readOnly: readOnlyProp, label, description, pending = false, "aria-label": accessibilityLabel, className }: SwitchProps) {
  const { theme } = useVahoTheme();
  // El pulgar sobresale de la pista: se tiene que ver sobre la tarjeta, no solo sobre el verde.
  // En oscuro, `surface` es el color de la tarjeta.
  const onThumb = theme.mode === "dark" ? theme.colors.textPrimary : theme.colors.surface;
  const offThumb = theme.mode === "dark" ? theme.colors.textSecondary : theme.colors.surface;
  const field = useField();
  const disabled = (disabledProp ?? field?.disabled ?? false) || pending;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  // El interruptor del sistema no tiene «solo lectura»: se bloquea, y la pista dice por qué.
  const locked = disabled || readOnly;
  const name = accessibilityLabel ?? label ?? field?.label;

  const control = (
    <View className="flex-row items-center gap-2">
      {pending ? <Spinner size="small" /> : null}
      <RNSwitch
        ref={field?.targetRef as React.Ref<React.ComponentRef<typeof RNSwitch>>}
        value={checked}
        onValueChange={onCheckedChange}
        disabled={locked}
        trackColor={{ false: theme.colors.borderStrong, true: theme.colors.success }}
        thumbColor={Platform.OS !== "ios" ? (checked ? onThumb : offThumb) : undefined}
        ios_backgroundColor={theme.colors.borderStrong}
        // react-native-web pinta el pulgar encendido con su propia prop.
        {...(Platform.OS === "web" ? { activeThumbColor: onThumb } : null)}
        accessibilityLabel={name}
        accessibilityHint={readOnlyHint(readOnly, spokenHint(field, description))}
        accessibilityState={{ busy: pending, disabled: locked }}
      />
    </View>
  );

  if (!label) return control;
  return (
    <View className={cn("min-h-11 flex-row items-center gap-3 py-1.5", className)}>
      <View className="flex-1 gap-0.5" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Text tone={disabled && !pending ? "muted" : "default"} onPress={locked ? undefined : () => onCheckedChange(!checked)}>
          {label}
        </Text>
        {description ? <Text size="sm" tone="muted">{description}</Text> : null}
      </View>
      {control}
    </View>
  );
}
