import * as React from "react";
import { Platform, Pressable, TextInput, View, type TextInputProps } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { hitSlopFor, TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { useField } from "./Field";
import { useFormFocus, type EnterKeyHint } from "./FormFocusScope";

/**
 * Input: la caja de texto de la web con medidas de teléfono (ola C). Mide el blanco táctil (44 pt /
 * 48 dp) y la letra es la del cuerpo (17), que el sistema agranda. El teclado sale del dato
 * (`inputMode`) y el retorno lo pone el formulario: «Siguiente» hasta el último campo.
 */
/** La instancia de TextInput (en RN 0.88 el componente y su instancia tienen tipos distintos). */
export type TextInputRef = React.ComponentRef<typeof TextInput>;

export type InputMode = "text" | "email" | "tel" | "numeric" | "decimal" | "search" | "url";

export interface InputProps
  extends Omit<TextInputProps, "editable" | "secureTextEntry" | "inputMode" | "enterKeyHint" | "placeholderTextColor" | "style"> {
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean;
  inputMode?: InputMode;
  enterKeyHint?: EnterKeyHint;
  /** El botón de borrar al final mientras hay algo escrito. */
  clearable?: boolean;
  /** Contraseña: oculta lo escrito y suma el botón de ver. */
  secure?: boolean;
  /** Un icono al principio (la lupa de un buscador). */
  leading?: React.ReactNode;
  /** Texto fijo antes de lo escrito: «$», «+57». */
  prefix?: string;
  /** Texto fijo al final: «min», «%». */
  suffix?: string;
  /** Un botón propio al final (buscar, pegar). Mide 44 al tocarlo. */
  trailing?: React.ReactNode;
  className?: string;
}

/** Lo que el teclado del sistema necesita para cada dato; la persona escribe menos. */
const MODE_DEFAULTS: Record<InputMode, Pick<TextInputProps, "autoCapitalize" | "autoCorrect" | "autoComplete">> = {
  text: { autoCapitalize: "sentences" },
  email: { autoCapitalize: "none", autoCorrect: false, autoComplete: "email" },
  tel: { autoCapitalize: "none", autoCorrect: false, autoComplete: "tel" },
  numeric: { autoCapitalize: "none", autoCorrect: false },
  decimal: { autoCapitalize: "none", autoCorrect: false },
  search: { autoCapitalize: "none" },
  url: { autoCapitalize: "none", autoCorrect: false, autoComplete: "url" },
};

/** «Duración, en min»: la unidad se dice con el nombre porque el texto fijo no se lee. */
function spokenName(label: string | undefined, prefix: string | undefined, suffix: string | undefined): string | undefined {
  const unit = suffix ?? prefix;
  return label && unit ? `${label}, en ${unit}` : label;
}

export const Input = React.forwardRef<TextInputRef, InputProps>(function Input(
  {
    disabled: disabledProp,
    readOnly = false,
    "aria-invalid": invalidProp,
    inputMode = "text",
    enterKeyHint,
    clearable = false,
    secure = false,
    leading,
    prefix,
    suffix,
    trailing,
    className,
    value,
    defaultValue,
    onChangeText,
    onFocus,
    onBlur,
    onSubmitEditing,
    accessibilityLabel,
    accessibilityHint,
    ...props
  },
  forwardedRef,
) {
  const { theme } = useVahoTheme();
  const field = useField();
  const inputRef = React.useRef<TextInputRef>(null);
  React.useImperativeHandle(forwardedRef, () => inputRef.current as TextInputRef);

  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const [focused, setFocused] = React.useState(false);
  const [hidden, setHidden] = React.useState(true);
  // Sin `value`, el botón de borrar necesita saber si hay texto.
  const [uncontrolledText, setUncontrolledText] = React.useState(defaultValue ?? "");
  const text = value ?? uncontrolledText;

  React.useEffect(() => {
    field?.setFocus(() => inputRef.current?.focus());
    return () => field?.setFocus(null);
  }, [field]);

  const focusOrder = useFormFocus(
    { focus: () => inputRef.current?.focus(), getError: () => (invalid ? field?.hint : undefined), label: field?.label },
    !disabled && !readOnly,
  );

  const handleChange = (next: string) => {
    if (value === undefined) setUncontrolledText(next);
    onChangeText?.(next);
  };
  const clear = () => {
    handleChange("");
    inputRef.current?.clear();
    inputRef.current?.focus();
  };

  const showClear = clearable && focused && text.length > 0 && !disabled && !readOnly;
  const borderColor = invalid ? "border-destructive" : focused ? "border-ring" : "border-input";

  return (
    <View
      style={{ minHeight: TOUCH_TARGET }}
      className={cn(
        "flex-row items-center gap-2 rounded-xl border bg-surface px-3",
        borderColor,
        focused && "border-2 px-[11px]",
        (disabled || readOnly) && "bg-muted",
        className,
      )}
    >
      {leading || prefix ? (
        // Tocar el icono o el «$» también enfoca; el lector ya tiene el campo con su nombre.
        <Pressable accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden tabIndex={-1} disabled={disabled || readOnly} onPress={() => inputRef.current?.focus()} className="shrink-0 flex-row items-center gap-2 self-stretch">
          {leading}
          {prefix ? <Text tone="muted">{prefix}</Text> : null}
        </Pressable>
      ) : null}
      <TextInput
        ref={inputRef}
        {...MODE_DEFAULTS[inputMode]}
        {...props}
        value={value}
        defaultValue={defaultValue}
        onChangeText={handleChange}
        editable={!disabled && !readOnly}
        inputMode={inputMode}
        secureTextEntry={secure && hidden}
        enterKeyHint={enterKeyHint ?? focusOrder.enterKeyHint}
        submitBehavior={focusOrder.blurOnSubmit === undefined ? undefined : focusOrder.blurOnSubmit ? "blurAndSubmit" : "submit"}
        onSubmitEditing={(event) => {
          onSubmitEditing?.(event);
          focusOrder.onSubmitEditing?.();
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={theme.colors.textMuted}
        selectionColor={theme.colors.primary}
        cursorColor={theme.colors.primary}
        accessibilityLabel={accessibilityLabel ?? spokenName(field?.label, prefix, suffix)}
        accessibilityHint={accessibilityHint ?? field?.hint}
        accessibilityState={{ disabled }}
        aria-invalid={invalid}
        aria-required={field?.required}
        // El alto lo da la caja; la línea, la letra. En Android el relleno de serie descentra el texto. En la
        // web el campo tiene un ancho natural (20 letras): `minWidth: 0` le deja ceder sitio al ✕.
        style={{ flex: 1, minWidth: 0, outlineWidth: 0, paddingVertical: Platform.OS === "android" ? 0 : 10, minHeight: TOUCH_TARGET - 2 }}
        className="font-body outline-none text-[17px] text-text-primary"
      />
      {suffix ? (
        <Text tone="muted" aria-hidden importantForAccessibility="no">
          {suffix}
        </Text>
      ) : null}
      {showClear ? (
        <VahoPressable onPress={clear} visualSize={{ height: 24 }} hitSlop={hitSlopFor(24)} accessibilityRole="button" accessibilityLabel="Borrar">
          <ThemaIcon name="close" size="sm" tone="muted" />
        </VahoPressable>
      ) : null}
      {secure ? (
        <VahoPressable
          onPress={() => setHidden((h) => !h)}
          visualSize={{ height: 24 }}
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Mostrar contraseña" : "Ocultar contraseña"}
        >
          <ThemaIcon name={hidden ? "eyeOn" : "eyeOff"} size="sm" tone="muted" />
        </VahoPressable>
      ) : null}
      {trailing}
    </View>
  );
});

