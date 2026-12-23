import { router } from "expo-router";

import { Avatar } from "~/vaho/data-display";
import { VahoPressable } from "~/vaho/primitives";

import { useSession } from "./SessionProvider";

/** El avatar de la cabecera en las pestañas: abre la hoja de la cuenta, con la sucursal, los procesos y los comentarios. */
export function AccountButton() {
  const { user, branch } = useSession();
  return (
    <VahoPressable
      accessibilityRole="button"
      accessibilityLabel={["Tu cuenta", user.name, branch?.name].filter(Boolean).join(", ")}
      onPress={() => router.push("/cuenta")}
      className="size-11 items-center justify-center rounded-full"
      pressedClassName="active:bg-muted"
    >
      <Avatar name={user.name} src={user.avatarUrl} size="sm" />
    </VahoPressable>
  );
}
