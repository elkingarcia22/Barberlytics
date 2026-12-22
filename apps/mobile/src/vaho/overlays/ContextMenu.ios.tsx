import { ContextMenu as NativeContextMenu, Host, RNHostView } from "@expo/ui/swift-ui";
import * as React from "react";

import type { ContextMenuProps } from "./menuTypes";
import { NativeMenuItems } from "./NativeMenuItems";

/**
 * iOS: el menú contextual del sistema (`contextMenu` de SwiftUI). La animación, el háptico y el
 * desenfoque los pone el sistema; VoiceOver lo ofrece como acción de la fila. Probar en el teléfono que
 * el toque normal sigue llegando a la fila de dentro.
 */
export function ContextMenu({ items, onSelect, preview, children }: ContextMenuProps) {
  if (items.length === 0) return children;
  return (
    <Host matchContents={{ vertical: true }} style={{ alignSelf: "stretch" }}>
      <NativeContextMenu>
        <NativeContextMenu.Items>
          <NativeMenuItems items={items} onSelect={onSelect} />
        </NativeContextMenu.Items>
        <NativeContextMenu.Trigger>
          <RNHostView matchContents={{ vertical: true }}>{children}</RNHostView>
        </NativeContextMenu.Trigger>
        {preview ? (
          <NativeContextMenu.Preview>
            <RNHostView matchContents>{preview}</RNHostView>
          </NativeContextMenu.Preview>
        ) : null}
      </NativeContextMenu>
    </Host>
  );
}
