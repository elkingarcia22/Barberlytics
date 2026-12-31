import { Button, Host, Menu as NativeMenu, Rectangle } from "@expo/ui/swift-ui";
import { accessibilityLabel as a11yLabel, accessibilityValue, disabled as disabledModifier, foregroundStyle, frame } from "@expo/ui/swift-ui/modifiers";
import * as React from "react";
import { View } from "react-native";

import { useField } from "~/vaho/forms/Field";
import { DEFAULT_SELECT_PLACEHOLDER, useSelectModel, type SelectProps } from "./Select.shared";
import { SelectTrigger } from "./SelectTrigger";

/**
 * iOS: con pocas opciones, el menú del sistema (UIMenu) anclado al campo. El campo lo dibuja Vaho y
 * encima va un `Menu` de SwiftUI transparente del mismo tamaño: se ve como la web y abre lo nativo.
 * Con muchas, la pantalla de selección, igual que en Android.
 */
export function Select<T extends string = string>(props: SelectProps<T>) {
  const field = useField();
  const { selected, choose, openScreen, asMenu } = useSelectModel(props);
  const disabled = props.disabled ?? field?.disabled ?? false;
  const readOnly = props.readOnly ?? field?.readOnly ?? false;
  const placeholder = props.placeholder ?? DEFAULT_SELECT_PLACEHOLDER;

  if (!asMenu || disabled || readOnly) {
    return (
      <SelectTrigger valueLabel={selected?.label} placeholder={placeholder} onPress={openScreen} disabled={disabled} readOnly={readOnly} invalid={props["aria-invalid"]} aria-label={props["aria-label"]} className={props.className} />
    );
  }
  const name = props["aria-label"] ?? field?.label ?? placeholder;
  return (
    <View>
      <SelectTrigger passive valueLabel={selected?.label} placeholder={placeholder} invalid={props["aria-invalid"]} className={props.className} />
      <Host style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
        <NativeMenu
          label={<Rectangle modifiers={[foregroundStyle("rgba(0,0,0,0.001)"), frame({ maxWidth: Infinity, maxHeight: Infinity })]} />}
          modifiers={[a11yLabel(name), accessibilityValue(selected?.label ?? "Sin elegir")]}
        >
          {props.options.map((o) => (
            <Button key={o.value} label={o.label} systemImage={o.value === props.value ? "checkmark" : undefined} modifiers={o.disabled ? [disabledModifier(true)] : undefined} onPress={() => choose(o.value)} />
          ))}
        </NativeMenu>
      </Host>
    </View>
  );
}
