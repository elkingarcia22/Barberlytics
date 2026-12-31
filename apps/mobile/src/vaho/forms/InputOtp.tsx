import * as React from "react";
import { AccessibilityInfo, Platform, Pressable, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { haptic } from "~/vaho/haptics/haptics";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { useField } from "./Field";

/**
 * InputOtp: el código del SMS (ola C). Por dentro es un solo TextInput invisible que recibe todo y
 * las celdas solo dibujan: el sistema rellena un campo, no seis. iOS ofrece el código sobre el
 * teclado (`one-time-code`), Android lo sugiere (`sms-otp`). Envía solo al completarse.
 */
type TextInputRef = React.ComponentRef<typeof TextInput>;

export interface InputOtpProps {
  length?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  mask?: boolean;
  groups?: number[];
  type?: "numeric" | "alphanumeric";
  disabled?: boolean;
  autoFocus?: boolean;
  /** Cambia cada vez que el código falla: tiembla, vibra, se vacía y se anuncia. */
  errorKey?: number;
  "aria-label"?: string;
}

export function InputOtp({
  length = 6,
  value: valueProp,
  onValueChange,
  onComplete,
  mask = false,
  groups: groupsProp,
  type = "numeric",
  disabled = false,
  autoFocus = true,
  errorKey,
  "aria-label": ariaLabel = "Código de verificación",
}: InputOtpProps) {
  const { theme } = useVahoTheme();
  const groups = groupsProp ?? (length === 6 ? [3, 3] : [length]);
  const reduceMotion = useReducedMotion();
  const inputRef = React.useRef<TextInputRef>(null);
  const field = useField();
  React.useEffect(() => {
    field?.setFocus(() => inputRef.current?.focus());
    return () => field?.setFocus(null);
  }, [field]);
  const [own, setOwn] = React.useState("");
  const value = valueProp ?? own;
  const [focused, setFocused] = React.useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const set = (next: string) => {
    if (valueProp === undefined) setOwn(next);
    onValueChange?.(next);
  };

  // Se vacía al llegar el error, no un render después.
  const [seenError, setSeenError] = React.useState(errorKey);
  if (seenError !== errorKey) {
    setSeenError(errorKey);
    setOwn("");
  }
  const onWrongCode = React.useEffectEvent(() => {
    haptic("error");
    AccessibilityInfo.announceForAccessibility("Código incorrecto");
    if (!reduceMotion) shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 }), withTiming(-5, { duration: 50 }), withTiming(0, { duration: 50 })));
    onValueChange?.("");
    inputRef.current?.focus();
  });
  React.useEffect(() => {
    if (errorKey) onWrongCode();
  }, [errorKey]);

  const cells = Array.from({ length }, (_, i) => value[i] ?? "");
  const active = Math.min(value.length, length - 1);
  const groupEnds = groups.reduce<number[]>((acc, g) => [...acc, (acc[acc.length - 1] ?? 0) + g], []);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} disabled={disabled} accessible={false}>
      <Animated.View style={shakeStyle}>
        <View className="flex-row items-center justify-center gap-1.5" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {cells.map((char, i) => (
            <React.Fragment key={i}>
              {/* 44 de ancho si caben; en una tarjeta estrecha se reparten el sitio en vez de salirse. */}
              <View
                className={cn(
                  "h-14 w-11 min-w-0 shrink items-center justify-center rounded-xl border bg-surface",
                  focused && i === active ? "border-2 border-ring" : char ? "border-border-strong" : "border-input",
                  disabled && "opacity-50",
                )}
              >
                <Text size="xl" weight="semibold" tabular>
                  {char ? (mask ? "•" : char) : ""}
                </Text>
              </View>
              {groupEnds.includes(i + 1) && i + 1 < length ? <View className="h-0.5 w-2 shrink-0 rounded-full bg-border-strong" /> : null}
            </React.Fragment>
          ))}
        </View>
      </Animated.View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => {
          const clean = (type === "numeric" ? text.replace(/\D/g, "") : text.replace(/[^0-9a-z]/gi, "").toUpperCase()).slice(0, length);
          // Una tecla de más no cambia el código: no se vuelve a enviar.
          if (clean === value) return;
          set(clean);
          if (clean.length === length) onComplete?.(clean);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        // Sin `maxLength`: el teléfono recortaría «246 810» antes de quitar el espacio.
        autoFocus={autoFocus}
        editable={!disabled}
        inputMode={type === "numeric" ? "numeric" : "text"}
        autoComplete={Platform.select({ ios: "one-time-code", android: "sms-otp", default: "one-time-code" })}
        textContentType="oneTimeCode"
        autoCapitalize="characters"
        autoCorrect={false}
        caretHidden
        selectionColor="transparent"
        cursorColor={theme.colors.primary}
        accessibilityLabel={ariaLabel}
        accessibilityValue={{ text: `${length} ${type === "numeric" ? "dígitos" : "caracteres"}, ${value.length} escritos` }}
        // Invisible pero enfocable: el sistema le ofrece el código.
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011 }}
      />
    </Pressable>
  );
}
