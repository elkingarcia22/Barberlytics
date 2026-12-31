import { router } from "expo-router";
import { useWindowDimensions, View } from "react-native";

import { Avatar } from "~/vaho/data-display";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";

import { ROLE_LABEL, useSession } from "./SessionProvider";

/** Con menos ancho, el sitio de la flecha es para leer la sucursal y el rol. */
const CHEVRON_FROM = 390;

/**
 * El chip de la cuenta en la cabecera de las pestañas: la cara y, al lado, en qué sucursal estás y con qué rol, que
 * deciden lo que se ve. Es el mismo de la web. Abre la hoja de la cuenta, donde se cambian las dos cosas.
 */
export function AccountButton() {
  const { user, branch, access } = useSession();
  const { width } = useWindowDimensions();
  const role = ROLE_LABEL[access.role];
  return (
    <VahoPressable
      testID="account-chip"
      accessibilityRole="button"
      accessibilityLabel={branch ? `Tu cuenta, ${user.name}. Sucursal: ${branch.name}. Rol: ${role}` : `Tu cuenta, ${user.name}. Rol: ${role}`}
      onPress={() => router.push("/cuenta")}
      className="h-11 shrink flex-row items-center gap-2 rounded-full border border-border bg-surface pl-1.5 pr-2.5"
      pressedClassName="active:bg-muted"
    >
      <Avatar name={user.name} src={user.avatarUrl} size="sm" />
      <View className="shrink items-start gap-0.5">
        {branch ? (
          <Text size="xs" weight="semibold" truncate maxScale={MAX_SCALE.chrome}>
            {branch.name}
          </Text>
        ) : null}
        <View className="max-w-full rounded-full bg-primary/10 px-1.5">
          <Text size="xs" weight="semibold" tone="primary" truncate maxScale={MAX_SCALE.chrome} style={{ fontSize: 11, lineHeight: 15 }}>
            {role}
          </Text>
        </View>
      </View>
      {width >= CHEVRON_FROM ? <ThemaIcon name="chevronDown" size="xs" tone="muted" /> : null}
    </VahoPressable>
  );
}
