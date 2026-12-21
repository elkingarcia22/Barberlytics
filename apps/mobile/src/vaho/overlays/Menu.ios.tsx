import { Button, Divider, Host, Image, Menu as NativeMenu } from "@expo/ui/swift-ui";
import { accessibilityLabel as a11yLabel, frame, tint } from "@expo/ui/swift-ui/modifiers";
import * as React from "react";

import { TOUCH_TARGET } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";

import { DEFAULT_MENU_LABEL, type MenuItem, type MenuProps } from "./menuTypes";

/**
 * iOS: el menú del sistema (UIMenu por SwiftUI), anclado al «⋯». Vibra y se cierra solo; lo
 * destructivo va en rojo y lo elegido lleva la marca del sistema. Un submenú es un `Menu` dentro.
 */
function Items({ items, onSelect }: { items: readonly MenuItem[]; onSelect: (id: string) => void }) {
  return (
    <>
      {items.map((item, index) => {
        const separator = item.destructive && index > 0 && !items[index - 1]?.destructive ? <Divider key={`${item.id}-sep`} /> : null;
        if (item.children?.length) {
          return (
            <NativeMenu key={item.id} label={item.label}>
              <Items items={item.children} onSelect={onSelect} />
            </NativeMenu>
          );
        }
        return (
          <React.Fragment key={item.id}>
            {separator}
            <Button
              label={item.label}
              systemImage={item.checked ? "checkmark" : undefined}
              role={item.destructive ? "destructive" : "default"}
              onPress={item.disabled ? undefined : () => onSelect(item.id)}
            />
          </React.Fragment>
        );
      })}
    </>
  );
}

export function Menu({ items, onSelect, accessibilityLabel = DEFAULT_MENU_LABEL }: MenuProps) {
  const { theme } = useVahoTheme();
  return (
    <Host style={{ width: TOUCH_TARGET, height: TOUCH_TARGET }}>
      <NativeMenu label={<Image systemName="ellipsis.circle" />} modifiers={[tint(theme.colors.textPrimary), frame({ width: TOUCH_TARGET, height: TOUCH_TARGET }), a11yLabel(accessibilityLabel)]}>
        <Items items={items} onSelect={onSelect} />
      </NativeMenu>
    </Host>
  );
}
