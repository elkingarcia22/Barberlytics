import { Button, Divider, Menu as NativeMenu } from "@expo/ui/swift-ui";
import * as React from "react";

import type { MenuItem } from "./menuTypes";

/**
 * Solo iOS (la importan los archivos `.ios`): las opciones de un menú del sistema. Lo destructivo va
 * en rojo y separado; lo elegido, con la marca del sistema; un submenú es un `Menu` dentro.
 */
export function NativeMenuItems({ items, onSelect }: { items: readonly MenuItem[]; onSelect: (id: string) => void }) {
  return (
    <>
      {items.map((item, index) => {
        const separator = item.destructive && index > 0 && !items[index - 1]?.destructive ? <Divider key={`${item.id}-sep`} /> : null;
        if (item.children?.length) {
          return (
            <NativeMenu key={item.id} label={item.label}>
              <NativeMenuItems items={item.children} onSelect={onSelect} />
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
