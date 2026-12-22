import * as React from "react";
import { Keyboard, View } from "react-native";

import { Input, type TextInputRef } from "~/vaho/forms/Input";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";

/** Al perder el foco, «Cancelar» espera un momento: tocarlo quita el foco antes de que llegue el toque. */
const HIDE_CANCEL_DELAY_MS = 200;

/**
 * SearchField: buscar dentro de una hoja o de una ficha, donde no hay cabecera de pila (ola D). En una
 * pantalla con cabecera, usa `useScreenSearch`: la barra del sistema. Busca mientras se escribe; la
 * tecla de envío dice «Buscar» y «Cancelar» aparece al lado mientras el campo tiene el foco.
 */
export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  /** Qué se busca: «Buscar por nombre o celular». Es también su nombre para el lector. */
  placeholder: string;
  /** Al pulsar «Buscar» en el teclado (para buscar en el servidor solo al terminar). */
  onSubmit?: (text: string) => void;
  /** Sin él, «Cancelar» vacía el campo y cierra el teclado. */
  onCancel?: () => void;
  autoFocus?: boolean;
  className?: string;
}

export function SearchField({ value, onChangeText, placeholder, onSubmit, onCancel, autoFocus, className }: SearchFieldProps) {
  const ref = React.useRef<TextInputRef>(null);
  const [focused, setFocused] = React.useState(Boolean(autoFocus));
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(hideTimer.current), []);
  const cancel = () => {
    if (onCancel) onCancel();
    else onChangeText("");
    ref.current?.blur();
    Keyboard.dismiss();
  };
  return (
    <View className={`flex-row items-center gap-2 ${className ?? ""}`}>
      <View className="flex-1">
        <Input
          ref={ref}
          inputMode="search"
          enterKeyHint="search"
          clearable
          autoFocus={autoFocus}
          autoCorrect={false}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          accessibilityLabel={placeholder}
          leading={<ThemaIcon name="search" size="sm" tone="muted" />}
          onFocus={() => {
            clearTimeout(hideTimer.current);
            setFocused(true);
          }}
          onBlur={() => {
            hideTimer.current = setTimeout(() => setFocused(false), HIDE_CANCEL_DELAY_MS);
          }}
          onSubmitEditing={() => onSubmit?.(value)}
        />
      </View>
      {focused ? (
        <Button variant="ghost" size="sm" onPress={cancel}>
          Cancelar
        </Button>
      ) : null}
    </View>
  );
}
