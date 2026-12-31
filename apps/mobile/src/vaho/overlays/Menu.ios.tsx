import { Host, Image, Menu as NativeMenu } from "@expo/ui/swift-ui";
import { accessibilityLabel as a11yLabel, frame, tint } from "@expo/ui/swift-ui/modifiers";
import * as React from "react";

import { TOUCH_TARGET } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";

import { DEFAULT_MENU_LABEL, type MenuProps } from "./menuTypes";
import { NativeMenuItems } from "./NativeMenuItems";

/** iOS: el menú del sistema (UIMenu por SwiftUI), anclado al «⋯». Vibra y se cierra solo. */
export function Menu({ items, onSelect, "aria-label": accessibilityLabel = DEFAULT_MENU_LABEL }: MenuProps) {
  const { theme } = useVahoTheme();
  return (
    <Host style={{ width: TOUCH_TARGET, height: TOUCH_TARGET }}>
      <NativeMenu label={<Image systemName="ellipsis.circle" />} modifiers={[tint(theme.colors.textPrimary), frame({ width: TOUCH_TARGET, height: TOUCH_TARGET }), a11yLabel(accessibilityLabel)]}>
        <NativeMenuItems items={items} onSelect={onSelect} />
      </NativeMenu>
    </Host>
  );
}
