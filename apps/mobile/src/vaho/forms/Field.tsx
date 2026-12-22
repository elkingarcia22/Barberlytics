import * as React from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { useFieldRegistry } from "./FormFocusScope";

/**
 * Field: etiqueta arriba, el control, y la ayuda o el error debajo (ola C). Igual que en la web. El
 * control lee el contexto: su nombre para el lector, el error como pista y si está deshabilitado.
 * La etiqueta visible no se lee: el nombre lo lleva el control, así no suena dos veces.
 */
export interface FieldContextValue {
  label?: string;
  /** Lo que el lector dice después del nombre: el error si hay, si no la ayuda. */
  hint?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  /** El control dice cómo enfocarlo; tocar la etiqueta o «ir al primer error» lo usan. */
  setFocus: (focus: (() => void) | null) => void;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

export function useField(): FieldContextValue | null {
  return React.useContext(FieldContext);
}

export interface FieldProps {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /** «row»: la etiqueta a la izquierda y el control a la derecha (Switch, Checkbox). */
  layout?: "stacked" | "row";
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, description, error, required = false, disabled = false, layout = "stacked", className, children }: FieldProps) {
  const focusRef = React.useRef<(() => void) | null>(null);
  const errorRef = React.useRef(error);
  errorRef.current = error;
  const registry = useFieldRegistry();
  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (!registry) return;
    return registry.add({ focus: () => focusRef.current?.(), getError: () => errorRef.current, label });
  }, [registry, label]);

  // Un error que aparece mientras se escribe se anuncia una vez; el del envío lo anuncia el scope.
  const previousError = React.useRef(error);
  React.useEffect(() => {
    if (error && error !== previousError.current && !registry) AccessibilityInfo.announceForAccessibility(error);
    previousError.current = error;
  }, [error, registry]);

  const value = React.useMemo<FieldContextValue>(
    () => ({
      label: required && label ? `${label}, obligatorio` : label,
      hint: error ?? description,
      invalid: Boolean(error),
      required,
      disabled,
      setFocus: (focus) => {
        focusRef.current = focus;
      },
    }),
    [label, description, error, required, disabled],
  );

  const labelNode = label ? (
    <Pressable onPress={() => focusRef.current?.()} disabled={disabled} accessible={false} importantForAccessibility="no-hide-descendants">
      <Text variant="label" tone={disabled ? "muted" : "default"} accessibilityElementsHidden>
        {label}
        {required ? <Text tone="negative"> *</Text> : null}
      </Text>
    </Pressable>
  ) : null;

  const below = error ? (
    // Animated.View no lee clases de NativeWind: van en la vista de dentro.
    <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(160)} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View className="flex-row items-start gap-1.5">
        <View className="pt-0.5">
          <ThemaIcon name="error" size="sm" tone="negative" />
        </View>
        <Text size="sm" tone="negative" className="flex-1">
          {error}
        </Text>
      </View>
    </Animated.View>
  ) : description ? (
    <Text size="sm" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
      {description}
    </Text>
  ) : null;

  return (
    <FieldContext.Provider value={value}>
      {layout === "row" ? (
        <View className={cn("gap-1.5", disabled && "opacity-60", className)}>
          <View className="min-h-11 flex-row items-center gap-3">
            <View className="flex-1">{labelNode}</View>
            {children}
          </View>
          {below}
        </View>
      ) : (
        <View className={cn("gap-1.5", disabled && "opacity-60", className)}>
          {labelNode}
          {children}
          {below}
        </View>
      )}
    </FieldContext.Provider>
  );
}

export interface LabelProps {
  children: string;
  nativeID?: string;
  onPress?: () => void;
  disabled?: boolean;
}

/** Label suelto, para un control fuera de Field: el control apunta a él con `aria-labelledby`. */
export function Label({ children, nativeID, onPress, disabled }: LabelProps) {
  return (
    <Pressable onPress={onPress} disabled={disabled || !onPress} accessible={false}>
      <Text variant="label" tone={disabled ? "muted" : "default"} nativeID={nativeID}>
        {children}
      </Text>
    </Pressable>
  );
}
