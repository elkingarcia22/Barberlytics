import * as React from "react";
import { AccessibilityInfo, TextInput, View, type TextInputProps } from "react-native";

import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { useFontScale } from "~/vaho/typography/scale";
import { cn } from "~/vaho/utils";
import { useField } from "./Field";

/**
 * Textarea: la nota de la cita o del cliente (ola C). Crece con el texto de `minRows` a `maxRows` y
 * después desplaza por dentro. El retorno es salto de línea; por eso no entra en el orden de
 * «Siguiente». Con `maxLength`, el contador aparece cuando faltan 20 y solo entonces se anuncia.
 */
/** La instancia de TextInput (en RN 0.88 el componente y su instancia tienen tipos distintos). */
type TextInputRef = React.ComponentRef<typeof TextInput>;

export interface TextareaProps extends Omit<TextInputProps, "editable" | "multiline" | "placeholderTextColor" | "style"> {
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean;
  minRows?: number;
  maxRows?: number;
  className?: string;
}

const LINE_HEIGHT = 22;
const PADDING_Y = 10;
const COUNTER_FROM = 20;

export const Textarea = React.forwardRef<TextInputRef, TextareaProps>(function Textarea(
  {
    disabled: disabledProp,
    readOnly: readOnlyProp,
    "aria-invalid": invalidProp,
    minRows = 3,
    maxRows = 8,
    maxLength,
    className,
    value,
    defaultValue,
    onChangeText,
    accessibilityLabel,
    accessibilityHint,
    ...props
  },
  forwardedRef,
) {
  const { theme } = useVahoTheme();
  const field = useField();
  const fontScale = useFontScale();
  const inputRef = React.useRef<TextInputRef>(null);
  React.useImperativeHandle(forwardedRef, () => inputRef.current as TextInputRef);

  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const [focused, setFocused] = React.useState(false);
  const [length, setLength] = React.useState((value ?? defaultValue ?? "").length);
  const [contentHeight, setContentHeight] = React.useState(0);
  const currentLength = value?.length ?? length;

  React.useEffect(() => {
    field?.setFocus(() => inputRef.current?.focus());
    return () => field?.setFocus(null);
  }, [field]);

  const line = LINE_HEIGHT * fontScale;
  const minHeight = line * minRows + PADDING_Y * 2;
  const maxHeight = line * maxRows + PADDING_Y * 2;
  const height = Math.min(maxHeight, Math.max(minHeight, contentHeight + PADDING_Y * 2));

  const remaining = maxLength === undefined ? undefined : maxLength - currentLength;
  const showCounter = remaining !== undefined && remaining <= COUNTER_FROM;
  const announcedAt = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!showCounter || remaining === undefined) {
      announcedAt.current = null;
      return;
    }
    // Una vez al entrar en la zona y otra al llegar al límite; nunca en cada letra.
    const milestone = remaining <= 0 ? 0 : COUNTER_FROM;
    if (announcedAt.current === milestone) return;
    announcedAt.current = milestone;
    AccessibilityInfo.announceForAccessibility(remaining <= 0 ? "Llegaste al límite de caracteres" : `Quedan ${remaining} caracteres`);
  }, [showCounter, remaining]);

  return (
    <View className="gap-1">
      <View
        className={cn(
          "rounded-xl border bg-surface px-3",
          invalid ? cn("border-destructive", focused && "border-2 px-[11px]") : focused ? "border-2 border-ring px-[11px]" : "border-input",
          (disabled || readOnly) && "bg-muted",
          className,
        )}
      >
        <TextInput
          ref={inputRef}
          {...props}
          multiline
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onChangeText={(next) => {
            setLength(next.length);
            onChangeText?.(next);
          }}
          onContentSizeChange={(event) => setContentHeight(event.nativeEvent.contentSize.height)}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          editable={!disabled && !readOnly}
          scrollEnabled={height >= maxHeight}
          textAlignVertical="top"
          placeholderTextColor={theme.colors.textMuted}
          selectionColor={theme.colors.primary}
          cursorColor={theme.colors.primary}
          accessibilityLabel={accessibilityLabel ?? field?.label}
          accessibilityHint={accessibilityHint ?? field?.hint}
          aria-invalid={invalid}
          aria-required={field?.required}
          style={{ height, outlineWidth: 0, paddingTop: PADDING_Y, paddingBottom: PADDING_Y }}
          className="font-body outline-none text-[17px] leading-[22px] text-text-primary"
        />
      </View>
      {showCounter ? (
        <Text size="xs" tone={remaining <= 0 ? "negative" : "muted"} tabular className="self-end" importantForAccessibility="no">
          {currentLength}/{maxLength}
        </Text>
      ) : null}
    </View>
  );
});
