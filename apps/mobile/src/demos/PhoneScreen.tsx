import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Menu, type MenuItem } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { PhoneFrame } from "./PhoneFrame";

const noop = () => undefined;

interface PhoneScreenProps {
  title: string;
  /** El botón de abajo: el siguiente paso, uno solo. */
  action?: string;
  /** Lo demás, en el «⋯». */
  menu?: readonly MenuItem[];
  children: React.ReactNode;
}

/** Un teléfono con la pantalla de un detalle, para las muestras de la doc: «Atrás», el nombre y su siguiente paso. */
export function PhoneScreen({ title, action, menu = [], children }: PhoneScreenProps) {
  return (
    <PhoneFrame dimmed={false}>
      <View className="grow pt-8">
        <View className="min-h-12 flex-row items-center gap-1 px-2">
          <Button variant="ghost" size="icon" aria-label="Atrás" onPress={noop}>
            <ThemaIcon name="chevronLeft" size="md" />
          </Button>
          <Text size="lg" weight="semibold" accessibilityRole="header" className="flex-1">
            {title}
          </Text>
          {menu.length > 0 ? <Menu items={menu} onSelect={noop} title={title} /> : null}
        </View>
        <View className="grow gap-4 px-4 py-3">{children}</View>
        {action ? (
          <View className="border-t border-border/60 px-4 pb-6 pt-3">
            <Button fullWidth onPress={noop}>
              {action}
            </Button>
          </View>
        ) : null}
      </View>
    </PhoneFrame>
  );
}
